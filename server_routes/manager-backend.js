const express = require('express');
const pool = require('../db');

const router = express.Router();

/* -------------------- helpers -------------------- */

const nowDate = () => new Date().toISOString().slice(0, 10);
const nowDateTime = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

function normalizePhone(phone) {
  return String(phone || '').replace(/\D/g, '');
}

/* -------------------- dashboard -------------------- */

router.get('/summary', async (_req, res) => {
  try {
    const [[eventsCount]] = await pool.query(`SELECT COUNT(*) AS count FROM events`);
    const [[employeesCount]] = await pool.query(`SELECT COUNT(*) AS count FROM employee`);
    const [[parentsCount]] = await pool.query(`SELECT COUNT(*) AS count FROM parent`);
    const [[childrenCount]] = await pool.query(`SELECT COUNT(*) AS count FROM child`);
    const [[routesCount]] = await pool.query(`SELECT COUNT(*) AS count FROM route`);

    res.status(200).json({
      events: eventsCount.count,
      employees: employeesCount.count,
      parents: parentsCount.count,
      children: childrenCount.count,
      routes: routesCount.count,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/* -------------------- events -------------------- */

router.get('/events', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.event_id,
        e.event_info,
        e.event_date,
        e.manager_id,
        emp.first_name AS manager_first,
        emp.last_name AS manager_last
      FROM events e
      LEFT JOIN employee emp ON e.manager_id = emp.employee_id
      ORDER BY e.event_date ASC
    `);

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/events', async (req, res) => {
  const { event_info, event_date, manager_id } = req.body;

  if (!event_info || !event_date) {
    return res.status(400).json({ message: 'event_info and event_date are required' });
  }

  try {
    const [result] = await pool.query(`
      INSERT INTO events (event_info, event_date, manager_id)
      VALUES (?, ?, ?)
    `, [event_info, event_date, manager_id || null]);

    res.status(201).json({ message: 'Event created', event_id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.put('/events/:event_id', async (req, res) => {
  const { event_id } = req.params;
  const { event_info, event_date, manager_id } = req.body;

  if (!event_info || !event_date) {
    return res.status(400).json({ message: 'event_info and event_date are required' });
  }

  try {
    const [result] = await pool.query(`
      UPDATE events
      SET event_info = ?, event_date = ?, manager_id = ?
      WHERE event_id = ?
    `, [event_info, event_date, manager_id || null, event_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.status(200).json({ message: 'Event updated' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.delete('/events/:event_id', async (req, res) => {
  const { event_id } = req.params;

  try {
    const [result] = await pool.query(`
      DELETE FROM events WHERE event_id = ?
    `, [event_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.status(200).json({ message: 'Event deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

/* -------------------- employees -------------------- */

router.get('/employees', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        e.*,
        CASE WHEN m.employee_id IS NULL THEN 0 ELSE 1 END AS is_manager
      FROM employee e
      LEFT JOIN manager m ON e.employee_id = m.employee_id
      ORDER BY e.employee_id ASC
    `);

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/employees', async (req, res) => {
  const { first_name, last_name, email, phone_number, is_manager } = req.body;

  if (!first_name || !last_name || !email || !phone_number) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(`
      INSERT INTO employee (first_name, last_name, email, phone_number)
      VALUES (?, ?, ?, ?)
    `, [first_name, last_name, email, normalizePhone(phone_number)]);

    if (is_manager) {
      await conn.query(`
        INSERT INTO manager (employee_id)
        VALUES (?)
      `, [result.insertId]);
    }

    await conn.commit();
    res.status(201).json({ message: 'Employee created', employee_id: result.insertId });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  } finally {
    conn.release();
  }
});

router.put('/employees/:employee_id', async (req, res) => {
  const { employee_id } = req.params;
  const { first_name, last_name, email, phone_number, is_manager } = req.body;

  if (!first_name || !last_name || !email || !phone_number) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(`
      UPDATE employee
      SET first_name = ?, last_name = ?, email = ?, phone_number = ?
      WHERE employee_id = ?
    `, [first_name, last_name, email, normalizePhone(phone_number), employee_id]);

    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Employee not found' });
    }

    const [managerRows] = await conn.query(`
      SELECT employee_id FROM manager WHERE employee_id = ?
    `, [employee_id]);

    if (is_manager && managerRows.length === 0) {
      await conn.query(`INSERT INTO manager (employee_id) VALUES (?)`, [employee_id]);
    }

    if (!is_manager && managerRows.length > 0) {
      await conn.query(`DELETE FROM manager WHERE employee_id = ?`, [employee_id]);
    }

    await conn.commit();
    res.status(200).json({ message: 'Employee updated' });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  } finally {
    conn.release();
  }
});

router.delete('/employees/:employee_id', async (req, res) => {
  const { employee_id } = req.params;

  try {
    const [result] = await pool.query(`
      DELETE FROM employee WHERE employee_id = ?
    `, [employee_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.status(200).json({ message: 'Employee deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

/* -------------------- parents -------------------- */

router.get('/parents', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT *
      FROM parent
      ORDER BY parent_id ASC
    `);

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/parents', async (req, res) => {
  const { first_name, last_name, email, phone_number, home_address } = req.body;

  if (!first_name || !last_name || !email || !phone_number || !home_address) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [result] = await pool.query(`
      INSERT INTO parent (first_name, last_name, email, phone_number, home_address)
      VALUES (?, ?, ?, ?, ?)
    `, [first_name, last_name, email, normalizePhone(phone_number), home_address]);

    res.status(201).json({ message: 'Parent created', parent_id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.put('/parents/:parent_id', async (req, res) => {
  const { parent_id } = req.params;
  const { first_name, last_name, email, phone_number, home_address } = req.body;

  if (!first_name || !last_name || !email || !phone_number || !home_address) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [result] = await pool.query(`
      UPDATE parent
      SET first_name = ?, last_name = ?, email = ?, phone_number = ?, home_address = ?
      WHERE parent_id = ?
    `, [first_name, last_name, email, normalizePhone(phone_number), home_address, parent_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Parent not found' });
    }

    res.status(200).json({ message: 'Parent updated' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.delete('/parents/:parent_id', async (req, res) => {
  const { parent_id } = req.params;

  try {
    const [result] = await pool.query(`
      DELETE FROM parent WHERE parent_id = ?
    `, [parent_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Parent not found' });
    }

    res.status(200).json({ message: 'Parent deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

/* -------------------- children + assignments -------------------- */

router.get('/children', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        c.child_id,
        c.first_name,
        c.last_name,
        c.birthdate,
        GROUP_CONCAT(DISTINCT p.parent_id ORDER BY p.parent_id SEPARATOR ',') AS parent_ids,
        GROUP_CONCAT(DISTINCT CONCAT(p.first_name, ' ', p.last_name) ORDER BY p.parent_id SEPARATOR ' | ') AS parent_names
      FROM child c
      LEFT JOIN manages_info mi ON c.child_id = mi.child_id
      LEFT JOIN parent p ON mi.parent_id = p.parent_id
      GROUP BY c.child_id, c.first_name, c.last_name, c.birthdate
      ORDER BY c.child_id ASC
    `);

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/children', async (req, res) => {
  const { first_name, last_name, birthdate } = req.body;

  if (!first_name || !last_name || !birthdate) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [result] = await pool.query(`
      INSERT INTO child (first_name, last_name, birthdate)
      VALUES (?, ?, ?)
    `, [first_name, last_name, birthdate]);

    res.status(201).json({ message: 'Child created', child_id: result.insertId });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.put('/children/:child_id', async (req, res) => {
  const { child_id } = req.params;
  const { first_name, last_name, birthdate } = req.body;

  if (!first_name || !last_name || !birthdate) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    const [result] = await pool.query(`
      UPDATE child
      SET first_name = ?, last_name = ?, birthdate = ?
      WHERE child_id = ?
    `, [first_name, last_name, birthdate, child_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Child not found' });
    }

    res.status(200).json({ message: 'Child updated' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.delete('/children/:child_id', async (req, res) => {
  const { child_id } = req.params;

  try {
    const [result] = await pool.query(`
      DELETE FROM child WHERE child_id = ?
    `, [child_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Child not found' });
    }

    res.status(200).json({ message: 'Child deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.post('/child-parent-link', async (req, res) => {
  const { child_id, parent_id } = req.body;

  if (!child_id || !parent_id) {
    return res.status(400).json({ message: 'child_id and parent_id are required' });
  }

  try {
    const [existing] = await pool.query(`
      SELECT 1
      FROM manages_info
      WHERE child_id = ? AND parent_id = ?
      LIMIT 1
    `, [child_id, parent_id]);

    if (existing.length > 0) {
      return res.status(409).json({ message: 'Child is already assigned to this parent' });
    }

    await pool.query(`
      INSERT INTO manages_info (child_id, parent_id, edit_date, edit_timestamp)
      VALUES (?, ?, ?, ?)
    `, [child_id, parent_id, nowDate(), nowDateTime()]);

    res.status(201).json({ message: 'Assignment created' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

router.delete('/child-parent-link', async (req, res) => {
  const { child_id, parent_id } = req.body;

  if (!child_id || !parent_id) {
    return res.status(400).json({ message: 'child_id and parent_id are required' });
  }

  try {
    const [result] = await pool.query(`
      DELETE FROM manages_info
      WHERE child_id = ? AND parent_id = ?
    `, [child_id, parent_id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.status(200).json({ message: 'Assignment removed' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});

/* -------------------- routes -------------------- */

router.get('/routes', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        r.license_plate,
        r.employee_id,
        e.first_name,
        e.last_name,
        r.start_address,
        r.end_address,
        GROUP_CONCAT(DISTINCT pu.child_id ORDER BY pu.child_id SEPARATOR ',') AS child_ids
      FROM route r
      JOIN employee e ON r.employee_id = e.employee_id
      LEFT JOIN picks_up pu ON r.license_plate = pu.license_plate
      GROUP BY r.license_plate, r.employee_id, e.first_name, e.last_name, r.start_address, r.end_address
      ORDER BY r.license_plate ASC, r.employee_id ASC
    `);

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/routes', async (req, res) => {
  const { license_plate, employee_id, start_address, end_address, child_ids } = req.body;

  if (!license_plate || !employee_id || !start_address || !end_address) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const ids = Array.isArray(child_ids) ? child_ids : [];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(`
      INSERT INTO vehicle (license_plate)
      VALUES (?)
      ON DUPLICATE KEY UPDATE license_plate = VALUES(license_plate)
    `, [license_plate]);

    await conn.query(`
      INSERT INTO assigns_route (license_plate, employee_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE employee_id = VALUES(employee_id)
    `, [license_plate, employee_id]);

    await conn.query(`
      INSERT INTO route (license_plate, employee_id, start_address, end_address)
      VALUES (?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        start_address = VALUES(start_address),
        end_address = VALUES(end_address)
    `, [license_plate, employee_id, start_address, end_address]);

    await conn.query(`
      DELETE FROM picks_up WHERE license_plate = ?
    `, [license_plate]);

    for (const child_id of ids) {
      await conn.query(`
        INSERT INTO picks_up (child_id, license_plate)
        VALUES (?, ?)
      `, [child_id, license_plate]);
    }

    await conn.commit();
    res.status(201).json({ message: 'Route saved' });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  } finally {
    conn.release();
  }
});

router.put('/routes', async (req, res) => {
  const { license_plate, employee_id, start_address, end_address, child_ids } = req.body;

  if (!license_plate || !employee_id || !start_address || !end_address) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const ids = Array.isArray(child_ids) ? child_ids : [];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(`
      UPDATE route
      SET start_address = ?, end_address = ?
      WHERE license_plate = ? AND employee_id = ?
    `, [start_address, end_address, license_plate, employee_id]);

    await conn.query(`
      DELETE FROM picks_up WHERE license_plate = ?
    `, [license_plate]);

    for (const child_id of ids) {
      await conn.query(`
        INSERT INTO picks_up (child_id, license_plate)
        VALUES (?, ?)
      `, [child_id, license_plate]);
    }

    await conn.commit();
    res.status(200).json({ message: 'Route updated' });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  } finally {
    conn.release();
  }
});

router.delete('/routes', async (req, res) => {
  const { license_plate, employee_id } = req.body;

  if (!license_plate || !employee_id) {
    return res.status(400).json({ message: 'license_plate and employee_id are required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(`DELETE FROM picks_up WHERE license_plate = ?`, [license_plate]);
    await conn.query(`DELETE FROM route WHERE license_plate = ? AND employee_id = ?`, [license_plate, employee_id]);
    await conn.query(`DELETE FROM assigns_route WHERE license_plate = ? AND employee_id = ?`, [license_plate, employee_id]);

    await conn.commit();
    res.status(200).json({ message: 'Route deleted' });
  } catch (e) {
    await conn.rollback();
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  } finally {
    conn.release();
  }
});

router.post('/parents-with-all-children', async (req, res) => {
  const { child_ids } = req.body;

  if (!Array.isArray(child_ids) || child_ids.length === 0) {
    return res.status(400).json({ message: 'child_ids must be a non-empty array' });
  }

  const normalizedIds = [...new Set(child_ids.map(Number).filter((x) => !Number.isNaN(x)))];

  if (normalizedIds.length === 0) {
    return res.status(400).json({ message: 'child_ids must contain valid numbers' });
  }

  try {
    const placeholders = normalizedIds.map(() => '?').join(',');

    const [rows] = await pool.query(
      `
      SELECT 
        p.parent_id,
        p.first_name,
        p.last_name,
        p.email,
        p.phone_number,
        p.home_address
      FROM parent p
      JOIN manages_info mi ON p.parent_id = mi.parent_id
      WHERE mi.child_id IN (${placeholders})
      GROUP BY 
        p.parent_id,
        p.first_name,
        p.last_name,
        p.email,
        p.phone_number,
        p.home_address
      HAVING COUNT(DISTINCT mi.child_id) = ?
      ORDER BY p.parent_id ASC
      `,
      [...normalizedIds, normalizedIds.length]
    );

    res.status(200).json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error', error: e.message });
  }
});


module.exports = router;
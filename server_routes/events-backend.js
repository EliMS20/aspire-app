const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/get_events', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                e.event_id, 
                e.event_info, 
                e.event_date, -- Contains the specific date and start time
                emp.first_name AS manager_first, 
                emp.last_name AS manager_last
            FROM events e
            LEFT JOIN employee emp ON e.manager_id = emp.employee_id
            WHERE e.event_date >= NOW() -- Filters out events that have already started
            ORDER BY e.event_date ASC;
        `);

        res.status(200).json(rows);
    } catch (e) {
        console.error("Error fetching events:", e);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

// new stuff
// CREATE EVENT
router.post('/create_event', async (req, res) => {
  const { event_info, event_date, manager_id } = req.body;

  if (!event_info || !event_date) {
    return res.status(400).json({ message: "Missing fields" });
  }

  try {
    await pool.query(`
      INSERT INTO events (event_info, event_date, manager_id)
      VALUES (?, ?, ?)
    `, [event_info, event_date, manager_id || null]);

    res.status(201).json({ message: "Event created" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE EVENT
router.delete('/delete_event', async (req, res) => {
  const { event_id } = req.body;

  if (!event_id) {
    return res.status(400).json({ message: "event_id required" });
  }

  try {
    await pool.query(`DELETE FROM events WHERE event_id = ?`, [event_id]);
    res.status(200).json({ message: "Event deleted" });
  } catch (e) {
    res.status(500).json({ message: "Server error" });
  }
});
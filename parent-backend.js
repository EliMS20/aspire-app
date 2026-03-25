//parent-backend
const express = require('express');
const pool = require('./db');

const router = express.Router();

router.post('/get_parent_children', async (req, res) => {
    const { parent_id } = req.body;

    // Validate input
    if (!parent_id) {
        return res.status(400).json({ message: "parent_id is required" });
    }

    try {
        // email is found and user is a parent
        const [children] = await pool.query(`
        SELECT child.*
        FROM manages_info
        JOIN child ON manages_info.child_id = child.child_id
        WHERE manages_info.parent_id = ?
        `, [parent_id]);
        res.status(200).json(children);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_absences', async (req, res) => {
    const { child_ids } = req.body;
    
    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "Child IDs array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT *
            FROM attendance_record
            WHERE child_id IN (?)
            ORDER BY dates_absent DESC;`, [child_ids]);

        res.status(200).json(rows);
    }
    catch (e) {
        res.status(500).json({ message: 'server error' });
    }
});


router.post('/get_allergies', async (req, res) => {

    const { child_ids } = req.body;
        
    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "Child IDs array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT *
            FROM allergies
            WHERE child_id IN (?);`, [child_ids]);

        res.status(200).json(rows);
    }

    catch (e){
        res.status(500).json({message: 'Server error'});
    }


});


router.post('/get_med_notes', async (req, res) => {

    const { child_ids } = req.body;
        
    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "Child IDs array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT *
            FROM medical_notes
            WHERE child_id IN (?);`, [child_ids]);

        res.status(200).json(rows);
    }

    catch (e){
        res.status(500).json({message: 'Server error'});
    }


});


/**
 * Update a specific medical note for a child
 * Expects { child_id, old_note, new_note } in body
 */
router.put('/update_med_note', async (req, res) => {
  const { child_id, old_note, new_note } = req.body;

  if (!child_id || !old_note || !new_note) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const [result] = await pool.query(
      `UPDATE medical_notes
       SET medical_note = ?
       WHERE child_id = ? AND medical_note = ?;`,
      [new_note, child_id, old_note]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Note not found" });
    }

    res.status(200).json({ message: "Medical note updated successfully" });
  } catch (e) {
    // handle duplicate key error gracefully
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: "A note with this text already exists for this child" });
    }
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

router.put('/update_allergy', async (req, res) => {
  const { child_id, old_allergy, new_allergy } = req.body;

  if (!child_id || !old_allergy || !new_allergy) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const [result] = await pool.query(
      `UPDATE allergies
       SET allergy = ?
       WHERE child_id = ? AND allergy = ?;`,
      [new_allergy, child_id, old_allergy]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Allergy not found" });
    }

    res.status(200).json({ message: "Allergy updated successfully" });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: "This allergy already exists for the child" });
    }
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * Add a new medical note for a child
 * Expects { child_id, new_note } in body
 */
router.post('/add_note', async (req, res) => {
    const { child_id, new_note } = req.body;

    if (!child_id || !new_note) {
        return res.status(400).json({ message: 'child_id and new_note are required' });
    }

    try {
        const [result] = await pool.query(`
            INSERT INTO medical_notes (child_id, medical_note)
            VALUES (?, ?);
        `, [child_id, new_note]);

        res.status(201).json({ message: 'Medical note added successfully' });
    } catch (e) {
        // Handle duplicate note gracefully
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'This medical note already exists for the child' });
        }
        console.error(e);
        res.status(500).json({ message: 'Server error'});
    }
});


/**
 * Add a new allergy for a child
 * Expects { child_id, allergy } in body
 */
router.post('/add_allergy', async (req, res) => {
    const { child_id, allergy } = req.body;

    if (!child_id || !allergy) {
        return res.status(400).json({ message: 'child_id and allergy are required' });
    }

    try {
        const [result] = await pool.query(`
            INSERT INTO allergies (child_id, allergy)
            VALUES (?, ?);
        `, [child_id, allergy]);

        res.status(201).json({ message: 'Allergy added successfully' });
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'This allergy already exists for the child' });
        }
        console.error(e);
        res.status(500).json({ message: 'Server error', error: e.message });
    }
});

/**
 * Delete a specific medical note
 * Expects { child_id, medical_note } in body
 */
router.delete('/delete_med_note', async (req, res) => {
    const { child_id, medical_note } = req.body;

    if (!child_id || !medical_note) {
        return res.status(400).json({ message: 'child_id and medical_note are required' });
    }

    try {
        const [result] = await pool.query(`
            DELETE FROM medical_notes
            WHERE child_id = ? AND medical_note = ?;
        `, [child_id, medical_note]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'No matching medical note found for this child' });
        }

        res.status(200).json({ message: 'Medical note deleted successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error', error: e.message });
    }
});

/**
 * Delete a specific allergy
 * Expects { child_id, allergy } in body
 */
router.delete('/delete_allergy', async (req, res) => {
    const { child_id, allergy } = req.body;

    if (!child_id || !allergy) {
        return res.status(400).json({ message: 'child_id and allergy are required' });
    }

    try {
        const [result] = await pool.query(`
            DELETE FROM allergies
            WHERE child_id = ? AND allergy = ?;
        `, [child_id, allergy]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'No matching allergy found for this child' });
        }

        res.status(200).json({ message: 'Allergy deleted successfully' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Server error', error: e.message });
    }
});


// In your existing router file, e.g., parent-backend.js
router.post('/get_emergency_contacts', async (req, res) => {
    const { parent_id } = req.body;

    // Validate input
    if (!parent_id) {
        return res.status(400).json({ message: "parent_id is required" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT first_name, last_name, contact_phone, relationship
            FROM emergency_contacts
            WHERE parent_id = ?;
        `, [parent_id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: "No emergency contacts found for this parent" });
        }

        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

/**
 * Upload a single-date absence
 * Uses the standard pool.query pattern
 */
router.post('/upload_absence', async (req, res) => {
    const { child_id, date_absent, reason } = req.body;

    if (!child_id || !date_absent) {
        return res.status(400).json({ message: 'child_id and date_absent are required' });
    }

    try {
        // insert into attendance_record
        await pool.query(`
            INSERT INTO attendance_record (child_id, dates_absent, reason)
            VALUES (?, ?, ?);
        `, [child_id, date_absent, reason || null]);

        // insert into belongs_to
        await pool.query(`
            INSERT INTO belongs_to (child_id, dates_absent)
            VALUES (?, ?);
        `, [child_id, date_absent]);

        res.status(201).json({ message: 'Absence recorded successfully' });

    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'An absence record already exists for this child on this date' });
        }
        
        console.error(e);
        res.status(500).json({ message: 'Server error'});
    }
});

module.exports = router;
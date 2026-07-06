//parent-backend
const express = require('express');
const pool = require('../db');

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

router.post('/get_emergency_contacts', async (req, res) => {
    const { parent_id } = req.body;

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

/**
 * Upload a single-date absence
 * Uses the standard pool.query pattern
 */
router.post('/upload_absence', async (req, res) => {
    const { child_id, date_absent, reason } = req.body;

    if (!child_id || !date_absent) {
        return res.status(400).json({ message: 'child_id and date_absent are required' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const date_absent_obj = new Date(date_absent + 'T00:00:00')

    if (date_absent_obj <= today){
        return res.status(400).json(
            {message: `user attempted to upload a date before or after today's date (${today})`})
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

router.post('/get_children_monthly_absences', async (req, res) => {
    const { child_ids } = req.body;
    const currentYear = new Date().getFullYear();

    if (!child_ids || !Array.isArray(child_ids)) {
        return res.status(400).json({ message: "Invalid child_ids" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT 
                child_id,
                MONTH(dates_absent) AS month_number,
                COUNT(*) AS count
            FROM attendance_record
            WHERE child_id IN (?) AND YEAR(dates_absent) = ?
            GROUP BY child_id, MONTH(dates_absent)
            ORDER BY month_number ASC;
        `, [child_ids, currentYear]);
        
        console.log(rows);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/remove_child', async (req, res) => {
    const { child_id } = req.body;
    
    try {
        await pool.query('DELETE FROM child WHERE child_id = ?', [child_id]);
        res.status(200).json({ message: "Child removed" });
    } catch (e) {
        res.status(500).json({ message: "Error" });
    }
});

router.post('/add_emergency_contact', async (req, res) => {
    const { parent_id, first_name, last_name, contact_phone, relationship } = req.body;

    if (!parent_id || !first_name || !last_name || !contact_phone) {
        return res.status(400).json({ message: "All fields except relationship are required." });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO emergency_contacts (parent_id, first_name, last_name, contact_phone, relationship) 
             VALUES (?, ?, ?, ?, ?)`,
            [parent_id, first_name, last_name, contact_phone, relationship]
        );

        res.status(201).json({ 
            message: "Emergency contact created successfully.",
            parent_id: parent_id 
        });

    } catch (e) {        
        if (e.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "This contact already exists for this parent." });
        }

        res.status(500).json({ message: "Server error while adding contact." });
    }
});

router.post('/delete_emergency_contact', async (req, res) => {
    const { parent_id, first_name, last_name, contact_phone } = req.body;

    if (!parent_id || !first_name || !last_name || !contact_phone) {
        return res.status(400).json({ message: "Missing identifying information for the contact." });
    }

    try {
        const [result] = await pool.query(
            `DELETE FROM emergency_contacts 
             WHERE parent_id = ? 
             AND first_name = ? 
             AND last_name = ? 
             AND contact_phone = ?`,
            [parent_id, first_name, last_name, contact_phone]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Contact not found." });
        }

        res.status(200).json({ message: "Emergency contact deleted successfully." });

    } catch (e) {
        res.status(500).json({ message: "Server error while deleting contact." });
    }
});

module.exports = router;
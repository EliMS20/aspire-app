//employee-backend
const express = require('express');
const pool = require('../db');

const router = express.Router();

router.post('/get_assigned_children', async (req, res) => {
    const { employee_id } = req.body;

    if (!employee_id) {
        return res.status(400).json({ message: "employee_id is required" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT child.*
            FROM takes_care_of
            JOIN child ON takes_care_of.child_id = child.child_id
            WHERE takes_care_of.employee_id = ?
        `, [employee_id]);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_children_allergies', async (req, res) => {
    const { child_ids } = req.body;

    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "child_ids array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT * FROM allergies WHERE child_id IN (?)
        `, [child_ids]);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_children_med_notes', async (req, res) => {
    const { child_ids } = req.body;

    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "child_ids array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT * FROM medical_notes WHERE child_id IN (?)
        `, [child_ids]);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_attendance_today', async (req, res) => {
    const { child_ids } = req.body;

    if (!child_ids || !Array.isArray(child_ids) || child_ids.length === 0) {
        return res.status(400).json({ message: "child_ids array is missing or empty" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT *
            FROM attendance_record
            WHERE child_id IN (?) AND dates_absent = CURDATE()
        `, [child_ids]);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_employee_route', async (req, res) => {
    const { employee_id } = req.body;

    if (!employee_id) {
        return res.status(400).json({ message: "employee_id is required" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT r.*, ar.license_plate
            FROM route r
            JOIN assigns_route ar ON r.license_plate = ar.license_plate
              AND r.employee_id = ar.employee_id
            WHERE r.employee_id = ?
        `, [employee_id]);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_employee_profile', async (req, res) => {
    const { employee_id } = req.body;

    if (!employee_id) {
        return res.status(400).json({ message: "employee_id is required" });
    }

    try {
        const [rows] = await pool.query(`
            SELECT * FROM employee WHERE employee_id = ?
        `, [employee_id]);
        res.status(200).json(rows[0] || null);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/check_in_child', async (req, res) => {
    const { child_id, employee_id } = req.body;

    if (!child_id || !employee_id) {
        return res.status(400).json({ message: "child_id and employee_id are required" });
    }

    try {
        const [result] = await pool.query(`
            DELETE FROM attendance_record
            WHERE child_id = ? AND dates_absent = CURDATE()
        `, [child_id]);
        res.status(200).json({ message: "Child checked in", rows_affected: result.affectedRows });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_all_children', async (_req, res) => {
    try {
        const [rows] = await pool.query(`SELECT * FROM child ORDER BY first_name`);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/get_all_attendance_today', async (_req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT * FROM attendance_record WHERE dates_absent = CURDATE()
        `);
        res.status(200).json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/mark_absent', async (req, res) => {
    const { child_id } = req.body;
    if (!child_id) return res.status(400).json({ message: "child_id is required" });
    try {
        await pool.query(`
            INSERT IGNORE INTO attendance_record (child_id, dates_absent, reason)
            VALUES (?, CURDATE(), 'Marked absent by manager')
        `, [child_id]);
        await pool.query(`
            INSERT IGNORE INTO belongs_to (child_id, dates_absent)
            VALUES (?, CURDATE())
        `, [child_id]);
        res.status(200).json({ message: "Child marked absent" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/mark_present', async (req, res) => {
    const { child_id } = req.body;
    if (!child_id) return res.status(400).json({ message: "child_id is required" });
    try {
        // belongs_to cascades on delete, so only need to delete from attendance_record
        await pool.query(`
            DELETE FROM attendance_record
            WHERE child_id = ? AND dates_absent = CURDATE()
        `, [child_id]);
        res.status(200).json({ message: "Child marked present" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/notify_parent', async (req, res) => {
    const { parent_id, employee_id } = req.body;

    if (!parent_id || !employee_id) {
        return res.status(400).json({ message: "parent_id and employee_id are required" });
    }

    try {
        await pool.query(`
            INSERT INTO notifies_attendance (parent_id, employee_id, notify_date, notify_time)
            VALUES (?, ?, CURDATE(), CURTIME())
        `, [parent_id, employee_id]);
        res.status(200).json({ message: "Parent notified successfully" });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;

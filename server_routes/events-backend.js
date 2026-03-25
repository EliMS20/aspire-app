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
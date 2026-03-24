//parent-backend
const express = require('express');
const pool = require('./db');

const router = express.Router();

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
        console.log(rows);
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
        console.log(rows);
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
        console.log(rows);
    }

    catch (e){
        res.status(500).json({message: 'Server error'});
    }


});

module.exports = router;
const express = require('express');
const pool = require('../db');

const router = express.Router();

// login button pressed

router.post('/check_user_type', async (req, res) =>{
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is missing' });
    try {
        const tables = ['parent', 'manager', 'employee'];
        for (let table of tables){
            let rows;
            if (table === tables[1]){
                [rows] = await 
                    pool.query(`SELECT m.employee_id FROM manager m 
                            JOIN employee e ON m.employee_id = e.employee_id
                            WHERE email = ?`, [email]);
            }
            else{
                [rows] = await 
                    pool.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
            }
            if (rows.length > 0){
                if (table === tables[0]){
                    // is a parent
                    return res.json({role: tables[0], user: rows[0]});
                }
                else if (table === tables[1]) {
                    // is a manager
                    console.log(tables[2]);
                    const [rows] = await 
                        pool.query(`SELECT * FROM ${tables[2]} WHERE email = ?`, [email]);
                    return res.json({role: tables[1], user: rows[0]});
                }
                else {
                    // is a regular employee
                    return res.json({role: tables[2], user: rows[0]});
                }
            }
        }
        res.status(404).json({message: 'Email not found'});
    }
    catch(e){
        console.error(e);
        res.status(500).json({message: 'Server error'});
    }
});

router.post('/handle_signup', async (req, res) => {
    const {email, first, last, phone, address, type} = req.body;
    const isMissingRequired = [email, first, last, phone, type].some(field => !field || field.trim() === "")
    if (isMissingRequired || (type ==="parent" && (!address || address.trim() === ""))){
        return res.status(400).json({error: "Missing required fields to register"})
    }


    try {
        if (type === "parent"){
            const queryText = `
            INSERT INTO ${type} (first_name, last_name, email, phone_number, home_address) 
            VALUES (?, ?, ?, ?, ?)
            `;
            await pool.query(queryText, [first, last, email, phone, address])
            return res.status(200).json({ success: true });
        }
        const queryText = `
        INSERT INTO ${type} (first_name, last_name, email, phone_number) 
        VALUES (?, ?, ?, ?)
        `;

        await pool.query(queryText, [first, last, email, phone])
        return res.status(200).json({ success: true });

    } catch (e){
        console.error(e);
        res.status(500).json({message: 'Server error'})
    }

});

module.exports = router;
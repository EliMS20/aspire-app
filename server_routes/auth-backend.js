const express = require('express');
const pool = require('../db');

const router = express.Router();

// login button pressed

router.post('/handle_login', async (req, res) =>{
    const { email, type } = req.body;
    if ((!email || email.trim() === "") && (!type || type.trim() === "")) {
        return res.status(400).json({ message: 'Email or account type is missing' });
    }

    let cleanedType = type.trim().toLowerCase()
    const cleanedEmail = email.trim().toLowerCase()

    try {
        let rows = null;
        if (cleanedType === "manager"){
            [rows] = await pool.query(`
                SELECT * FROM manager
                JOIN employee ON manager.employee_id=employee.employee_id
                WHERE email = ?
                `, [email])
        }
        else{   
            [rows] = await 
                pool.query(`SELECT * FROM ${cleanedType} WHERE email = ?`, [email]);
        }
        
        if (!rows || rows.length > 0){
                return res.json({user: rows[0]});
        }

        return res.status(404).json({message: `${cleanedType} account with email ${cleanedEmail} could not be found`});
    }
    catch(e){
        console.error(e);
        return res.status(500).json({message: 'Server error'});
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
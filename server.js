//server
const express = require('express');
const pool = require('./db');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// import modular routes here
const parentRoutes = require('./parent-backend');

app.get('/', async (req, res) => {
  res.send('Hello World!')
});

// sample query 
app.get('/test_query', async (req,res) =>{
    try {

        // change table name
        const [rows] = await pool.query('SELECT * from parent');
        res.status(200).json(rows);
        console.log(rows);
    }
    catch (e){
        console.error(e);
        res.status(500).json({message: 'server error'});
    }
});


// login button pressed
app.post('/check_user_type', async (req, res) =>{
    console.log("received post request");
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is missing' });
    try {
        const tables = ['parent', 'manager', 'employee'];
        for (let table of tables){
            const [rows] = await 
                pool.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
            if (rows.length > 0){
                if (table === tables[0]){
                    // is a parent
                    return res.json({role: tables[0], user: rows[0]});
                }
                else if (table === tables[1]) {
                    // is a manager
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


// use modular routes here
app.use('/parents', parentRoutes);


app.listen(port, '0.0.0.0', () => {
  console.log(`Example app listening on port ${port}`)
});


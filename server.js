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
                if (table === 'parent'){
                    // email is found and user is a parent
                    const parent_id = rows[0].parent_id;
                    console.log(rows);
                    const [children] = await pool.query(`
                    SELECT child.*
                    FROM manages_info
                    JOIN child ON manages_info.child_id = child.child_id
                    WHERE manages_info.parent_id = ?
                    `, [parent_id]);
                    console.log(children);    
                    return res.json({role: table, user: rows[0], children: children});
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


import express from 'express';
import pool from './db.js';

const app = express();
const port = process.env.PORT || 3000;

app.get('/', async (req, res) => {
  res.send('Hello World!')
});

// sample query 
app.get('/test_query', async (req,res) =>{
    try {

        // change table name
        const [rows] = await pool.query('SELECT * from test_table');
        res.status(200).json(rows);
        console.log(rows);

        /*
            responds with a json file, e.g.
            [
                { id: 1, name: 'John'},
            ]
        */
    }
    catch (e){
        console.error(e);
        res.status(500).json({message: 'server error'});
    }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Example app listening on port ${port}`)
});


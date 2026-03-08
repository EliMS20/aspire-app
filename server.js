import express from 'express';
import pool from './db.js';

const app = express();
const port = process.env.PORT || 3000;

app.get('/', async (req, res) => {
  res.send('Hello World!')
});

// sample query 
app.get('/test', async (req,res) =>{
    try {
        const [rows] = await pool.query('SELECT * from tableName');
        res.status(200).json(rows);
        console.log(rows);

        /*
            responds with a json file, e.g.
            [
                { id: 1, name: 'Alice', age: 25 },
                { id: 2, name: 'Bob', age: 30 }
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


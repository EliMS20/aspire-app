//server
const express = require('express');
const pool = require('./db');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// import modular routes here
const parentRoutes = require('./server_routes/parent-backend');
const eventsRoutes = require('./server_routes/events-backend');
const authRoutes = require('./server_routes/auth-backend');
const medicalInfoRoute = require('./server_routes/medical-backend');
const employeeRoutes = require('./server_routes/employee-backend');

// use modular routes here
app.use('/parents', parentRoutes);
app.use('/events', eventsRoutes);
app.use('/auth', authRoutes);
app.use('/medical', medicalInfoRoute);
app.use('/employees', employeeRoutes);


app.listen(port, '0.0.0.0', () => {
  console.log(`Listening on port ${port}`)
});


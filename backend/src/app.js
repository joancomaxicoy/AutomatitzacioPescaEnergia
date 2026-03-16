const express = require('express');
const cors = require('cors');  // <-- IMPORTANT: Importar cors
const sociRoutes = require('./routes/sociRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const deviceTypesRoutes = require('./routes/deviceTypesRoutes');
const deviceScheduleRoutes = require('./routes/deviceScheduleRoutes');

const app = express();

// CONFIGURACIÓ CORS - Permet peticions del frontend (port 3001)
app.use(cors({
    origin: 'http://localhost:3001',  // El teu frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rutes
app.use('/api/device-schedule', deviceScheduleRoutes);
app.use('/api/socis', sociRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/device-types', deviceTypesRoutes);

//Rutes de test
app.get('/api/test', (req, res) => {
    res.json({ success: true, message: 'API funcionant' });
});

app.get('/', (req, res) => {
    res.json({ message: 'Backend energia funcionant' });
});

module.exports = app;
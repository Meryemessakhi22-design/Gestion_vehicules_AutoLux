require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

const app = express();
connectDB();



app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/vehicules', require('./routes/vehicules'));
app.use('/api/reservations', require('./routes/reservations'));

app.get('/api/health', (req, res) => res.json({ message: '🚀 Serveur OK' }));

app.use('/api/admin', require('./routes/admin'));

app.use('/api/stats', require('./routes/stats'));

app.use('/api/export', require('./routes/export'));

app.listen(process.env.PORT, () =>
  console.log(`Serveur démarré sur le port ${process.env.PORT}`)
);
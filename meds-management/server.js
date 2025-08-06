require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI);

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
    console.log('Connected to MongoDB');
});

// Test route
app.get('/test', (req, res) => {
    res.send('<h1>Meds Management System - Server is Running!</h1><p><a href="/medications">View Medications</a></p>');
});

// Import routes
const medicationRoutes = require('./routes/medications');
app.use('/medications', medicationRoutes);

// Home route
app.get('/', (req, res) => {
    res.redirect('/medications');
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Test route available at http://localhost:${PORT}/test`);
});
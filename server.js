// server.js - Main Express Server
// This is the heart of your backend. It connects everything together.

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// MIDDLEWARE - These process every request before it hits routes
// ============================================================
app.use(cors());                          // Allow browser to talk to server
app.use(express.json());                  // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// Serve your HTML/CSS/JS files from the project root
app.use(express.static(path.join(__dirname)));

// ============================================================
// API ROUTES
// ============================================================
app.use('/api/hospitals', require('./routes/hospitals'));
app.use('/api/beds', require('./routes/beds'));
app.use('/api/queue', require('./routes/queue'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/stats', require('./routes/stats'));

// Health check route - open http://localhost:3000/api/health to verify server is running
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        message: '🏥 Hospital Management Server is running!',
        time: new Date().toISOString()
    });
});

// Serve index.html for any other routes (SPA fallback)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================================
// START SERVER
// ============================================================
app.listen(PORT, () => {
    console.log('');
    console.log('🏥 ============================================');
    console.log(`🏥  Hospital Management Server Started!`);
    console.log('🏥 ============================================');
    console.log(`🌐  Website:   http://localhost:${PORT}`);
    console.log(`🔌  API:       http://localhost:${PORT}/api/health`);
    console.log('🏥 ============================================');
    console.log('');
});

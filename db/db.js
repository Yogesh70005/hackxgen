// db/db.js - PostgreSQL Connection Pool
// This file creates a connection to your PostgreSQL database
// and exports it so every route can use it.

const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

// Test connection on startup
pool.connect((err, client, release) => {
    if (err) {
        console.error('❌ Database connection error:', err.message);
        console.error('   Check your .env file - make sure DB_PASSWORD matches your PostgreSQL password');
    } else {
        console.log('✅ Connected to PostgreSQL database successfully!');
        release();
    }
});

module.exports = pool;

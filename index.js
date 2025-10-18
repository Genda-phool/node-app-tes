require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
// The application will run on port 80 inside the EC2 instance.
const port = 80; 

// Database connection details will be injected via the .env file
const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
};

// Health check and main endpoint
app.get('/', async (req, res) => {
    let connection;
    try {
        // Attempt to connect to the database
        connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.execute('SELECT "Database connection successful!" AS message');
        console.log("Successfully connected to the database.");
        res.status(200).json({ 
            status: 'OK', 
            message: 'Welcome! Your application is running and connected to the database.',
            database_message: rows[0].message,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Database connection failed:', error);
        res.status(500).json({ 
            status: 'Error', 
            message: 'Failed to connect to the database. Check EC2 instance logs for details.',
            error: error.message
        });
    } finally {
        if (connection) {
            await connection.end();
        }
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});

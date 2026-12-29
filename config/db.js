// MySQL connection pool using the promise-based mysql2 API.
// Keep this export shape in sync with server.js and routes/students.js.
const mysql = require('mysql2/promise');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_management',
  port: Number(process.env.DB_PORT || 3306),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

async function checkDatabase() {
  const connection = await pool.getConnection();
  try {
    await connection.query('SELECT 1');
    return true;
  } finally {
    connection.release();
  }
}

// Creates the attendance, fees and marks tables if they are missing.
async function ensureTables() {
  const sql = fs.readFileSync(path.join(__dirname, '../sql/features.sql'), 'utf8');
  for (const statement of sql.split(';')) await pool.query(statement);
}

module.exports = { pool, checkDatabase, ensureTables };

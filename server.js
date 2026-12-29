require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { checkDatabase, ensureTables } = require('./config/db');
const studentRoutes = require('./routes/students');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Student Management API is running.' });
});

app.use('/api/students', studentRoutes);
app.use('/api/board', require('./routes/board'));
app.use('/api/records', require('./routes/records'));

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

app.use((err, req, res, next) => {
  console.error('Request error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error. Check the server console.'
  });
});

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await checkDatabase();
    await ensureTables();
    console.log('✅ MySQL Database Connected Successfully!');

    app.listen(PORT, () => {
      console.log(`🎓 Student Management is running at http://localhost:${PORT}`);
      console.log(`🔗 API health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('❌ MySQL connection failed:', error.message);
    console.error('Check that XAMPP MySQL is running and your .env settings are correct.');
    process.exit(1);
  }
}

startServer();

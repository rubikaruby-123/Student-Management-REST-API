const express = require('express');
const { pool } = require('../config/db');
const router = express.Router();

const fields = ['full_name', 'email', 'phone', 'course', 'year_of_study', 'department', 'status'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateStudent(body) {
  const errors = [];
  if (!body.full_name || !String(body.full_name).trim()) errors.push('Full name is required.');
  if (!body.email || !emailPattern.test(String(body.email).trim())) errors.push('A valid email is required.');
  if (!body.course || !String(body.course).trim()) errors.push('Course is required.');
  if (!body.department || !String(body.department).trim()) errors.push('Department is required.');
  const year = Number(body.year_of_study);
  if (!Number.isInteger(year) || year < 1 || year > 6) errors.push('Year of study must be between 1 and 6.');
  if (body.status && !['Active', 'Inactive'].includes(body.status)) errors.push('Status must be Active or Inactive.');
  return errors;
}

function payload(body) {
  return {
    full_name: String(body.full_name).trim(),
    email: String(body.email).trim().toLowerCase(),
    phone: body.phone ? String(body.phone).trim() : null,
    course: String(body.course).trim(),
    year_of_study: Number(body.year_of_study),
    department: String(body.department).trim(),
    status: body.status || 'Active'
  };
}

// GET /api/students?search=&status=
router.get('/', async (req, res, next) => {
  try {
    const search = `%${String(req.query.search || '').trim()}%`;
    const status = req.query.status;
    let sql = `SELECT * FROM students WHERE (full_name LIKE ? OR email LIKE ? OR department LIKE ? OR course LIKE ?)`;
    const params = [search, search, search, search];
    if (status && ['Active', 'Inactive'].includes(status)) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await pool.execute(sql, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) { next(error); }
});

// GET /api/students/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
});

// POST /api/students
router.post('/', async (req, res, next) => {
  try {
    const errors = validateStudent(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed.', errors });
    const student = payload(req.body);
    const [result] = await pool.execute(
      'INSERT INTO students (full_name,email,phone,course,year_of_study,department,status) VALUES (?,?,?,?,?,?,?)',
      fields.map((field) => student[field])
    );
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Student registered successfully.', data: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'This email is already registered.' });
    next(error);
  }
});

// PUT /api/students/:id
router.put('/:id', async (req, res, next) => {
  try {
    const errors = validateStudent(req.body);
    if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed.', errors });
    const student = payload(req.body);
    const [result] = await pool.execute(
      'UPDATE students SET full_name=?,email=?,phone=?,course=?,year_of_study=?,department=?,status=? WHERE id=?',
      [...fields.map((field) => student[field]), req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found.' });
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Student details updated successfully.', data: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'This email is already registered.' });
    next(error);
  }
});

// DELETE /api/students/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.json({ success: true, message: 'Student record deleted successfully.' });
  } catch (error) { next(error); }
});

module.exports = router;

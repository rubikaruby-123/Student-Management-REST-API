const express = require('express');
const { pool } = require('../config/db');
const router = express.Router();

const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const inRange = (v, min, max) => v !== '' && v != null && Number(v) >= min && Number(v) <= max;

const types = {
  attendance: {
    cols: ['day', 'state'],
    select: "DATE_FORMAT(r.day,'%Y-%m-%d') AS day, r.state",
    valid: (b) => isDate(b.day) && ['Present', 'Absent', 'Late'].includes(b.state),
    onDuplicate: ' ON DUPLICATE KEY UPDATE state = VALUES(state)'
  },
  fees: {
    cols: ['amount', 'paid_on'],
    select: "r.amount, DATE_FORMAT(r.paid_on,'%Y-%m-%d') AS paid_on",
    valid: (b) => inRange(b.amount, 1, 10000000) && isDate(b.paid_on)
  },
  marks: {
    cols: ['subject', 'score'],
    select: 'r.subject, r.score',
    valid: (b) => String(b.subject || '').trim().length > 0 && String(b.subject).length <= 100 && inRange(b.score, 0, 100)
  }
};

const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/stats', wrap(async (req, res) => {
  const q = async (sql) => (await pool.query(sql))[0];
  const [departments, fees, attendance, marks] = await Promise.all([
    q('SELECT department AS label, COUNT(*) AS value FROM students GROUP BY department ORDER BY value DESC'),
    q("SELECT DATE_FORMAT(paid_on,'%Y-%m') AS label, SUM(amount) AS value FROM fees GROUP BY label ORDER BY label"),
    q("SELECT ROUND(100 * AVG(state <> 'Absent'), 1) AS value FROM attendance"),
    q('SELECT ROUND(AVG(score), 1) AS value FROM marks')
  ]);
  res.json({ success: true, data: { departments, fees, attendanceRate: attendance[0].value, averageScore: marks[0].value } });
}));

router.get('/export/students.csv', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT id,full_name,email,phone,course,year_of_study,department,status FROM students ORDER BY id');
  // Prefix formula characters so spreadsheet apps treat the value as text.
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const head = 'id,full_name,email,phone,course,year_of_study,department,status';
  res.attachment('students.csv').send([head, ...rows.map((r) => Object.values(r).map(cell).join(','))].join('\r\n'));
}));

router.param('type', (req, res, next, type) => {
  if (!Object.hasOwn(types, type)) return res.status(404).json({ success: false, message: 'Route not found.' });
  req.config = types[type];
  next();
});

router.get('/:type', wrap(async (req, res) => {
  const [data] = await pool.query(`SELECT r.id, r.student_id, s.full_name, ${req.config.select}
    FROM ${req.params.type} r JOIN students s ON s.id = r.student_id ORDER BY r.id DESC LIMIT 100`);
  res.json({ success: true, data });
}));

router.post('/:type', wrap(async (req, res) => {
  const { cols, valid, onDuplicate = '' } = req.config;
  const body = req.body || {};
  const [found] = await pool.execute('SELECT id FROM students WHERE id = ?', [Number(body.student_id) || 0]);
  if (!found.length || !valid(body)) return res.status(400).json({ success: false, message: 'Choose a student and enter valid values.' });
  await pool.execute(`INSERT INTO ${req.params.type} (student_id,${cols}) VALUES (?,?,?)${onDuplicate}`,
    [found[0].id, ...cols.map((c) => String(body[c]).trim())]);
  res.status(201).json({ success: true, message: 'Record saved.' });
}));

router.delete('/:type/:id', wrap(async (req, res) => {
  const [result] = await pool.execute(`DELETE FROM ${req.params.type} WHERE id = ?`, [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Record not found.' });
  res.json({ success: true, message: 'Record deleted.' });
}));

module.exports = router;

const router = require('express').Router();
const { pool } = require('../config/db');
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/', wrap(async (req, res) => {
  const [data] = await pool.query("SELECT id, kind, title, DATE_FORMAT(day,'%Y-%m-%d') AS day, detail FROM board ORDER BY board.day, id");
  res.json({ success: true, data });
}));

router.post('/', wrap(async (req, res) => {
  const { kind, day } = req.body || {};
  const title = String(req.body?.title || '').trim();
  const detail = String(req.body?.detail || '').trim();
  const validDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
  if (!['notice', 'exam', 'class'].includes(kind) || !title || title.length > 120 || detail.length > 200 || !validDay) {
    return res.status(400).json({ success: false, message: 'Enter a type, title and date.' });
  }
  await pool.execute('INSERT INTO board (kind,title,day,detail) VALUES (?,?,?,?)', [kind, title, day, detail]);
  res.status(201).json({ success: true, message: 'Added to planner.' });
}));

router.delete('/:id', wrap(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM board WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Item not found.' });
  res.json({ success: true, message: 'Removed from planner.' });
}));

module.exports = router;

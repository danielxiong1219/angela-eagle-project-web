const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 获取指南列表
router.get('/', (req, res) => {
  const { category } = req.query;
  let query = 'SELECT id, title, category, created_at FROM care_guides WHERE 1=1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }

  query += ' ORDER BY created_at DESC';

  const db = new sqlite3.Database(dbPath);
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取指南列表失败' });
    res.json({ guides: rows });
  });
  db.close();
});

// 获取指南详情
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.get(
    'SELECT * FROM care_guides WHERE id = ?',
    [id],
    (err, guide) => {
      if (err || !guide) return res.status(404).json({ message: '指南不存在' });
      res.json({ guide });
    }
  );
  db.close();
});

module.exports = router;
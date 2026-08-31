const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 获取所有媒体
router.get('/', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(
    'SELECT * FROM media ORDER BY created_at DESC',
    (err, rows) => {
      if (err) return res.status(500).json({ message: '获取媒体列表失败' });
      res.json({ media: rows });
    }
  );
  db.close();
});

module.exports = router;
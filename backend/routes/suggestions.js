const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 获取建议列表（需要登录）
router.get('/', authenticateToken, (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(
    'SELECT * FROM suggestions WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: '获取建议列表失败' });
      res.json({ suggestions: rows });
    }
  );
  db.close();
});

// 提交建议
router.post('/', authenticateToken, [
  body('title').notEmpty(),
  body('content').notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { title, content } = req.body;
  const db = new sqlite3.Database(dbPath);
  db.run(
    'INSERT INTO suggestions (user_id, title, content) VALUES (?, ?, ?)',
    [req.user.id, title, content],
    function (err) {
      if (err) return res.status(500).json({ message: '提交失败' });
      res.json({ id: this.lastID, message: '建议提交成功，感谢您的反馈!' });
    }
  );
  db.close();
});

module.exports = router;
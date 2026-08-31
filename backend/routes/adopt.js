const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 创建领养申请表
const createTable = () => {
  const db = new sqlite3.Database(dbPath);
  db.run(`
    CREATE TABLE IF NOT EXISTS adopt_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      post_title TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      has_experience TEXT NOT NULL,
      remarks TEXT,
      status TEXT DEFAULT 'pending',
      admin_reply TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
  db.close();
};

createTable();

// 提交领养申请
router.post('/apply', authenticateToken, [
  body('post_id').isInt(),
  body('post_title').notEmpty(),
  body('name').notEmpty(),
  body('phone').matches(/^1[3-9]\d{9}$/),
  body('email').isEmail(),
  body('address').notEmpty(),
  body('has_experience').isIn(['yes', 'past', 'no']),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { post_id, post_title, name, phone, email, address, has_experience, remarks } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'INSERT INTO adopt_applications (user_id, post_id, post_title, name, phone, email, address, has_experience, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [req.user.userId, post_id, post_title, name, phone, email, address, has_experience, remarks || ''],
    function (err) {
      if (err) return res.status(500).json({ message: '提交申请失败' });
      res.json({ id: this.lastID, message: '领养申请提交成功' });
    }
  );
  db.close();
});

// 获取用户自己的领养申请
router.get('/my', authenticateToken, (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(
    'SELECT * FROM adopt_applications WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: '获取申请列表失败' });
      res.json({ applications: rows });
    }
  );
  db.close();
});

// 管理员获取所有领养申请
router.get('/admin/list', authenticateToken, requireAdmin, (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT a.*, u.username as applicant_username
    FROM adopt_applications a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取申请列表失败' });
    res.json({ applications: rows });
  });
  db.close();
});

// 管理员审核领养申请
router.put('/admin/:id/audit', authenticateToken, requireAdmin, [
  body('status').isIn(['approved', 'rejected', 'pending']),
  body('reply').notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { id } = req.params;
  const { status, reply } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'UPDATE adopt_applications SET status = ?, admin_reply = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, reply, id],
    (err) => {
      if (err) return res.status(500).json({ message: '审核失败' });
      res.json({ success: true, message: '审核完成' });
    }
  );
  db.close();
});

module.exports = router;
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 获取活动列表
router.get('/', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT e.*, COUNT(er.id) as registrationCount
    FROM events e
    LEFT JOIN event_registrations er ON e.id = er.event_id
    GROUP BY e.id
    ORDER BY e.event_date ASC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取活动列表失败' });
    res.json({ events: rows });
  });
  db.close();
});

// 获取活动详情
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.get(
    'SELECT * FROM events WHERE id = ?',
    [id],
    (err, event) => {
      if (err || !event) return res.status(404).json({ message: '活动不存在' });
      res.json({ event });
    }
  );
  db.close();
});

// 报名活动
router.post('/:id/register', authenticateToken, (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userName = req.user.username;

  // 这里实际应该从用户表获取手机，简化处理
  const userPhone = '13800000000';

  const db = new sqlite3.Database(dbPath);
  
  // 检查是否已报名
  db.get(
    'SELECT id FROM event_registrations WHERE event_id = ? AND user_id = ?',
    [id, userId],
    (err, existing) => {
      if (existing) return res.status(400).json({ message: '您已经报名过此活动' });

      db.run(
        'INSERT INTO event_registrations (event_id, user_id, user_name, user_phone) VALUES (?, ?, ?, ?)',
        [id, userId, userName, userPhone],
        (err) => {
          if (err) return res.status(500).json({ message: '报名失败' });
          res.json({ success: true, message: '报名成功!' });
        }
      );
    }
  );
  db.close();
});

// Get user's registered events
router.get('/user/my', authenticateToken, (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT e.*, er.created_at as registered_at
    FROM events e
    JOIN event_registrations er ON e.id = er.event_id
    WHERE er.user_id = ?
    ORDER BY e.event_date DESC
  `, [req.user.userId], (err, rows) => {
    if (err) return res.status(500).json({ message: '获取活动列表失败' });
    res.json({ events: rows });
  });
  db.close();
});

module.exports = router;

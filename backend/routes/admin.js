const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

router.use(authenticateToken);
router.use(requireAdmin);

// ==================== 财务模块 ====================

// 获取财务列表
router.get('/finance', (req, res) => {
  const { startDate, endDate, type } = req.query;
  let query = 'SELECT * FROM finance WHERE 1=1';
  const params = [];

  if (startDate) {
    query += ' AND date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND date <= ?';
    params.push(endDate);
  }
  if (type) {
    query += ' AND type = ?';
    params.push(type);
  }

  query += ' ORDER BY date DESC';

  const db = new sqlite3.Database(dbPath);
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取财务数据失败' });
    res.json({ data: rows, total: rows.length });
  });
  db.close();
});

// 添加财务记录
router.post('/finance', [
  body('type').isIn(['income', 'expense']),
  body('category').notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  body('date').isDate(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { type, category, amount, description, date } = req.body;
  const db = new sqlite3.Database(dbPath);
  db.run(
    'INSERT INTO finance (type, category, amount, description, date) VALUES (?, ?, ?, ?, ?)',
    [type, category, amount, description || '', date],
    function (err) {
      if (err) return res.status(500).json({ message: '添加失败' });
      res.json({ id: this.lastID, message: '添加成功' });
    }
  );
  db.close();
});

// 修改财务记录
router.put('/finance/:id', [
  body('type').isIn(['income', 'expense']),
  body('category').notEmpty(),
  body('amount').isFloat({ min: 0.01 }),
  body('date').isDate(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { id } = req.params;
  const { type, category, amount, description, date } = req.body;
  const db = new sqlite3.Database(dbPath);
  db.run(
    'UPDATE finance SET type = ?, category = ?, amount = ?, description = ?, date = ? WHERE id = ?',
    [type, category, amount, description || '', date, id],
    (err) => {
      if (err) return res.status(500).json({ message: '修改失败' });
      res.json({ success: true, message: '修改成功' });
    }
  );
  db.close();
});

// 删除财务记录
router.delete('/finance/:id', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.run('DELETE FROM finance WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: '删除失败' });
    res.json({ success: true, message: '删除成功' });
  });
  db.close();
});

// 财务统计
router.get('/finance/stats', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.get(`
    SELECT 
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense
    FROM finance
  `, (err, row) => {
    if (err) return res.status(500).json({ message: '统计失败' });
    const totalIncome = row?.totalIncome || 0;
    const totalExpense = row?.totalExpense || 0;
    res.json({
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthlyData: []
    });
  });
  db.close();
});

// ==================== 活动管理模块 ====================

// 获取所有活动
router.get('/events', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT e.*, COUNT(er.id) as registrationCount
    FROM events e
    LEFT JOIN event_registrations er ON e.id = er.event_id
    GROUP BY e.id
    ORDER BY e.event_date DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取活动列表失败' });
    res.json({ events: rows });
  });
  db.close();
});

// 创建活动
router.post('/events', [
  body('title').notEmpty(),
  body('event_date').notEmpty(),
  body('location').notEmpty(),
  body('max_participants').isInt({ min: 0 }),
  body('description').notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { title, event_date, location, max_participants, description } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'INSERT INTO events (title, description, location, event_date, max_participants) VALUES (?, ?, ?, ?, ?)',
    [title, description, location, event_date, max_participants],
    function (err) {
      if (err) return res.status(500).json({ message: '创建活动失败' });
      res.json({ id: this.lastID, message: '活动创建成功' });
    }
  );
  db.close();
});

// 更新活动
router.put('/events/:id', (req, res) => {
  const { id } = req.params;
  const { title, event_date, location, max_participants, description } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'UPDATE events SET title = ?, description = ?, location = ?, event_date = ?, max_participants = ? WHERE id = ?',
    [title, description, location, event_date, max_participants, id],
    (err) => {
      if (err) return res.status(500).json({ message: '更新活动失败' });
      res.json({ success: true, message: '活动更新成功' });
    }
  );
  db.close();
});

// 删除活动
router.delete('/events/:id', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  
  db.serialize(() => {
    db.run('DELETE FROM event_registrations WHERE event_id = ?', [id]);
    db.run('DELETE FROM events WHERE id = ?', [id], (err) => {
      if (err) return res.status(500).json({ message: '删除活动失败' });
      res.json({ success: true, message: '活动已删除' });
    });
  });
  db.close();
});

// 获取活动报名名单
router.get('/events/:id/registrations', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.all(
    'SELECT * FROM event_registrations WHERE event_id = ?',
    [id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: '获取报名名单失败' });
      res.json({ registrations: rows });
    }
  );
  db.close();
});

// ==================== 帖子回收站模块 ====================

// 获取已删除帖子
router.get('/posts/recycled', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT p.*, u.username 
    FROM posts p
    JOIN users u ON p.user_id = u.id
    WHERE p.is_deleted = 1
    ORDER BY p.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取回收站帖子失败' });
    res.json({ posts: rows });
  });
  db.close();
});

// 恢复帖子
router.put('/posts/:id/restore', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.run('UPDATE posts SET is_deleted = 0 WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: '恢复失败' });
    res.json({ success: true, message: '帖子已恢复' });
  });
  db.close();
});

// 永久删除帖子
router.delete('/posts/:id/permanent', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.run('DELETE FROM posts WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: '永久删除失败' });
    res.json({ success: true, message: '帖子已永久删除' });
  });
  db.close();
});

// ==================== 建议模块 ====================

// 获取所有建议
router.get('/suggestions', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT s.*, u.username 
    FROM suggestions s
    JOIN users u ON s.user_id = u.id
    ORDER BY s.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取建议列表失败' });
    res.json({ suggestions: rows });
  });
  db.close();
});

// 回复建议
router.put('/suggestions/:id/reply', [
  body('reply').notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { id } = req.params;
  const { reply } = req.body;
  const now = new Date().toISOString();
  const db = new sqlite3.Database(dbPath);
  db.run(
    'UPDATE suggestions SET reply = ?, replied_at = ? WHERE id = ?',
    [reply, now, id],
    (err) => {
      if (err) return res.status(500).json({ message: '回复失败' });
      res.json({ success: true, message: '回复成功' });
    }
  );
  db.close();
});

// ==================== 用户管理模块 ====================

// 获取所有用户列表
router.get('/users', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT id, username, phone, email, role, status, created_at
    FROM users
    ORDER BY created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取用户列表失败' });
    res.json({ users: rows });
  });
  db.close();
});

// 更新用户信息
router.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { phone, email, role } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'UPDATE users SET phone = ?, email = ?, role = ? WHERE id = ?',
    [phone, email, role, id],
    (err) => {
      if (err) return res.status(500).json({ message: '更新用户信息失败' });
      res.json({ success: true, message: '用户信息已更新' });
    }
  );
  db.close();
});

// 更新用户状态
router.put('/users/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'UPDATE users SET status = ? WHERE id = ?',
    [status, id],
    (err) => {
      if (err) return res.status(500).json({ message: '更新用户状态失败' });
      res.json({ success: true, message: '用户状态已更新' });
    }
  );
  db.close();
});

// 重置用户密码
router.put('/users/:id/password', [
  body('password').isLength({ min: 6 }).withMessage('密码至少6位'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { id } = req.params;
  const { password } = req.body;
  const db = new sqlite3.Database(dbPath);

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) return res.status(500).json({ message: '密码加密失败' });

    db.run(
      'UPDATE users SET password = ? WHERE id = ?',
      [hashedPassword, id],
      (err) => {
        if (err) return res.status(500).json({ message: '重置密码失败' });
        res.json({ success: true, message: '密码已重置' });
      }
    );
    db.close();
  });
});

// ==================== 饲养指南模块 ====================

// 新增指南
router.post('/care-guides', [
  body('title').notEmpty(),
  body('category').isIn(['dog', 'cat', 'general']),
  body('content').notEmpty(),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { title, category, content } = req.body;
  const db = new sqlite3.Database(dbPath);
  db.run(
    'INSERT INTO care_guides (title, category, content) VALUES (?, ?, ?)',
    [title, category, content],
    function (err) {
      if (err) return res.status(500).json({ message: '创建失败' });
      res.json({ id: this.lastID, message: '创建成功' });
    }
  );
  db.close();
});

// 修改指南
router.put('/care-guides/:id', (req, res) => {
  const { id } = req.params;
  const { title, category, content } = req.body;
  const db = new sqlite3.Database(dbPath);
  db.run(
    'UPDATE care_guides SET title = ?, category = ?, content = ? WHERE id = ?',
    [title, category, content, id],
    (err) => {
      if (err) return res.status(500).json({ message: '修改失败' });
      res.json({ success: true, message: '修改成功' });
    }
  );
  db.close();
});

// 删除指南
router.delete('/care-guides/:id', (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  db.run('DELETE FROM care_guides WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).json({ message: '删除失败' });
    res.json({ success: true, message: '删除成功' });
  });
  db.close();
});

module.exports = router;
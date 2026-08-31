const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const router = express.Router();
const dbPath = path.join(__dirname, '..', 'pet-rescue.db');

// 自动创建评论表
const createTable = () => {
  const db = new sqlite3.Database(dbPath);
  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      parent_id INTEGER DEFAULT NULL,
      content TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES posts(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (parent_id) REFERENCES comments(id)
    )
  `);
  db.close();
};

createTable();

// 获取帖子的所有评论
router.get('/post/:postId', (req, res) => {
  const { postId } = req.params;
  const db = new sqlite3.Database(dbPath);
  
  db.all(`
    SELECT c.*, u.username
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.post_id = ? AND c.is_deleted = 0
    ORDER BY c.created_at ASC
  `, [postId], (err, rows) => {
    if (err) return res.status(500).json({ message: '获取评论失败' });
    res.json({ comments: rows });
  });
  db.close();
});

// 发表评论
router.post('/', authenticateToken, [
  body('post_id').isInt(),
  body('content').notEmpty().withMessage('评论内容不能为空'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { post_id, content, parent_id } = req.body;
  const db = new sqlite3.Database(dbPath);
  
  db.run(
    'INSERT INTO comments (post_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
    [post_id, req.user.userId, parent_id || null, content],
    function (err) {
      if (err) return res.status(500).json({ message: '发表评论失败' });
      res.json({ id: this.lastID, message: '评论发表成功' });
    }
  );
  db.close();
});

// 删除评论（管理员或作者可删）
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const db = new sqlite3.Database(dbPath);
  
  db.get('SELECT user_id FROM comments WHERE id = ?', [id], (err, comment) => {
    if (err || !comment) return res.status(404).json({ message: '评论不存在' });
    
    if (comment.user_id !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: '无权限删除此评论' });
    }

    db.run('UPDATE comments SET is_deleted = 1 WHERE id = ?', [id], (err) => {
      if (err) return res.status(500).json({ message: '删除评论失败' });
      res.json({ success: true, message: '评论已删除' });
    });
  });
  db.close();
});

// 管理员获取所有评论列表
router.get('/admin/list', authenticateToken, requireAdmin, (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.all(`
    SELECT c.*, u.username, p.title as post_title
    FROM comments c
    JOIN users u ON c.user_id = u.id
    JOIN posts p ON c.post_id = p.id
    WHERE c.is_deleted = 0
    ORDER BY c.created_at DESC
  `, (err, rows) => {
    if (err) return res.status(500).json({ message: '获取评论列表失败' });
    res.json({ comments: rows });
  });
  db.close();
});

module.exports = router;
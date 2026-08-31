/**
 * migrate-db.js — 数据库迁移/升级脚本
 *
 * 用途: 对已有的 pet-rescue.db 进行升级，添加新字段、新表、管理员账号。
 *       所有操作使用 IF NOT EXISTS / OR IGNORE，可安全重复运行。
 * 运行时机: 首次运行 init-db.js 之后；或升级到新版本后。
 *
 * 新增内容:
 *   - users 表: role 字段
 *   - posts 表: post_type, is_deleted, view_count 字段
 *   - 新表: finance, events, event_registrations, media, care_guides, suggestions
 *   - 默认管理员账号 (admin / admin123)
 *
 * 用法:
 *   node migrate-db.js        # 直接运行
 *   npm run migrate           # 通过 npm script
 */

const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'pet-rescue.db');
const db = new sqlite3.Database(dbPath);

console.log('🔧 开始数据库迁移...');

db.serialize(() => {
  // 1. 升级 users 表
  db.all(`PRAGMA table_info(users)`, (err, columns) => {
    const columnNames = columns.map(c => c.name);
    
    if (!columnNames.includes('role')) {
      db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`);
      console.log('✅ 新增 users.role 字段已添加');
    } else {
      console.log('ℹ️ users.role 字段已存在');
    }
  });

  // 2. 升级 posts 表
  db.all(`PRAGMA table_info(posts)`, (err, columns) => {
    const columnNames = columns.map(c => c.name);
    
    if (!columnNames.includes('post_type')) {
      db.run(`ALTER TABLE posts ADD COLUMN post_type TEXT DEFAULT 'rescue'`);
      console.log('✅ 新增 posts.post_type 字段已添加');
    }
    
    if (!columnNames.includes('is_deleted')) {
      db.run(`ALTER TABLE posts ADD COLUMN is_deleted INTEGER DEFAULT 0`);
      console.log('✅ 新增 posts.is_deleted 字段已添加');
    }
    
    if (!columnNames.includes('view_count')) {
      db.run(`ALTER TABLE posts ADD COLUMN view_count INTEGER DEFAULT 0`);
      console.log('✅ 新增 posts.view_count 字段已添加');
    }
  });

  // 3. 创建新表: finance 财务表
  db.run(`
    CREATE TABLE IF NOT EXISTS finance (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      description TEXT,
      date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ 创建 finance 表失败:', err);
    else console.log('✅ finance 表已创建');
  });

  // 4. 创建新表: events 活动表
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      event_date TEXT NOT NULL,
      max_participants INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ 创建 events 表失败:', err);
    else console.log('✅ events 表已创建');
  });

  // 5. 创建新表: event_registrations 活动报名表
  db.run(`
    CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      user_name TEXT NOT NULL,
      user_phone TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (event_id) REFERENCES events(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE(event_id, user_id)
    )
  `, (err) => {
    if (err) console.error('❌ 创建 event_registrations 表失败:', err);
    else console.log('✅ event_registrations 表已创建');
  });

  // 6. 创建新表: media 媒体表
  db.run(`
    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      url TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ 创建 media 表失败:', err);
    else console.log('✅ media 表已创建');
  });

  // 7. 创建新表: care_guides 饲养指南表
  db.run(`
    CREATE TABLE IF NOT EXISTS care_guides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('❌ 创建 care_guides 表失败:', err);
    else console.log('✅ care_guides 表已创建');
  });

  // 8. 创建新表: suggestions 建议表
  db.run(`
    CREATE TABLE IF NOT EXISTS suggestions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      reply TEXT,
      replied_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `, (err) => {
    if (err) console.error('❌ 创建 suggestions 表失败:', err);
    else console.log('✅ suggestions 表已创建');
  });

  // 9. 创建默认管理员账号
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.run(
    `INSERT OR IGNORE INTO users (username, password, role, phone) VALUES (?, ?, ?, ?)`,
    ['admin', hashedPassword, 'admin', '13800000000'],
    (err) => {
      if (err) {
        console.log('ℹ️ 管理员账号已存在');
      } else {
        console.log('✅ 管理员账号已创建');
      }
    }
  );
});

db.close((err) => {
  if (err) {
    console.error('❌ 数据库迁移失败:', err.message);
  } else {
    console.log('🎉 数据库迁移完成!');
  }
});
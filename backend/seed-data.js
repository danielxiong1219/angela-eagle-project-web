/**
 * seed-data.js — 填充测试/演示数据
 *
 * 用途: 向已有数据库中插入示例数据，方便开发和演示。
 * 前置条件: 必须先运行 init-db.js 和 migrate-db.js。
 * 注意: 此脚本会清空旧测试数据后重新插入，可安全重复运行。
 *
 * 用法:
 *   node seed-data.js         # 直接运行
 *   npm run seed              # 通过 npm script
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'pet-rescue.db');
const db = new sqlite3.Database(dbPath);

console.log('🌱 开始填充测试数据...');

db.serialize(() => {
  // 清空测试数据
  db.run('DELETE FROM finance');
  db.run('DELETE FROM events');
  db.run('DELETE FROM event_registrations');
  db.run('DELETE FROM media');
  db.run('DELETE FROM care_guides');
  db.run('DELETE FROM suggestions');

  // 插入财务记录
  const financeData = [
    { type: 'income', category: '捐款', amount: 5000, description: '匿名爱心人士捐款', date: '2026-04-20' },
    { type: 'expense', category: '医疗', amount: 1200, description: '流浪猫绝育手术费用', date: '2026-04-22' },
    { type: 'expense', category: '粮食', amount: 800, description: '购买猫粮狗粮', date: '2026-04-25' },
  ];

  financeData.forEach(item => {
    db.run(
      'INSERT INTO finance (type, category, amount, description, date) VALUES (?, ?, ?, ?, ?)',
      [item.type, item.category, item.amount, item.description, item.date]
    );
  });
  console.log('✅ 财务数据已插入');

  // 插入活动
  const eventsData = [
    { 
      title: '周末流浪动物救助日', 
      description: '周末上午在公园集合，一起给流浪动物投喂食物、清理环境',
      location: '朝阳公园南门',
      event_date: '2026-05-06 09:00:00',
      max_participants: 30
    },
    { 
      title: '宠物领养日活动', 
      description: '展示待领养宠物，现场可办理领养手续，帮助流浪动物找到家',
      location: '万达广场一楼大厅',
      event_date: '2026-05-13 10:00:00',
      max_participants: 100
    },
  ];

  eventsData.forEach(item => {
    db.run(
      'INSERT INTO events (title, description, location, event_date, max_participants) VALUES (?, ?, ?, ?, ?)',
      [item.title, item.description, item.location, item.event_date, item.max_participants]
    );
  });
  console.log('✅ 活动数据已插入');

  // 插入媒体
  const mediaData = [
    { title: '救助的流浪狗小黄', type: 'image', url: 'https://placehold.co/600x400/f97316/ffffff?text=Dog+Rescue', description: '被救助的流浪狗小黄现在很健康' },
    { title: '猫咪绝育手术', type: 'image', url: 'https://placehold.co/600x400/a855f7/ffffff?text=Cat+Operation', description: '流浪猫完成绝育手术' },
    { title: '志愿者喂食现场', type: 'image', url: 'https://placehold.co/600x400/22c55e/ffffff?text=Volunteers', description: '志愿者们在投喂流浪动物' },
    { title: '领养日活动视频', type: 'video', url: 'https://www.youtube.com/embed/example', description: '往期领养日活动回顾' },
    { title: '流浪猫救助纪录片', type: 'video', url: 'https://www.youtube.com/embed/example2', description: '记录流浪猫救助全过程' },
  ];

  mediaData.forEach(item => {
    db.run(
      'INSERT INTO media (title, type, url, description) VALUES (?, ?, ?, ?)',
      [item.title, item.type, item.url, item.description]
    );
  });
  console.log('✅ 媒体数据已插入');

  // 插入饲养指南
  const guidesData = [
    {
      title: '新手养狗完全指南',
      category: 'dog',
      content: `# 新手养狗完全指南\n\n## 🐕 接狗前准备\n- 狗笼/狗窝\n- 狗粮与食盆水盆\n- 牵引绳\n- 玩具\n\n## 🏥 医疗\n- 定期疫苗接种\n- 体内外驱虫\n- 每年体检\n\n## 🥣 饮食\n- 幼犬少食多餐\n- 避免喂食人类食物\n- 保证充足饮水\n\n## 🚶 运动\n- 每天至少遛狗两次\n- 保证足够的运动量`
    },
    {
      title: '猫咪饲养入门',
      category: 'cat',
      content: `# 猫咪饲养入门\n\n## 🐱 养猫必备\n- 猫砂盆 + 猫砂\n- 猫抓板（非常重要!）\n- 猫粮 + 自动喂食器\n- 猫爬架\n\n## ❤️ 健康\n- 适龄绝育\n- 定期驱虫\n- 每年疫苗\n\n## 🎮 互动\n- 每天陪玩15分钟\n- 猫咪需要你的关注!\n\n## 🚫 禁品\n- 巧克力\n- 洋葱\n- 葡萄`
    },
    {
      title: '通用流浪动物救助指南',
      category: 'general',
      content: `# 通用流浪动物救助指南\n\n## 🔍 发现需要帮助的动物时\n1. 保持冷静，慢慢靠近\n2. 不要强行抓捕，避免受伤\n3. 准备食物和水\n4. 联系当地救助机构\n\n## 🏥 就医流程\n- 先进行全面体检\n- 检查是否有传染病\n- 绝育是控制流浪数量的有效方法\n\n## 🏠 领养建议\n- 领养代替购买\n- 考虑清楚再做决定\n- 不离不弃是最基本的责任`
    },
  ];

  guidesData.forEach(item => {
    db.run(
      'INSERT INTO care_guides (title, category, content) VALUES (?, ?, ?)',
      [item.title, item.category, item.content]
    );
  });
  console.log('✅ 饲养指南数据已插入');

  // 插入建议（动态获取第一个有效用户ID）
  db.get('SELECT id FROM users LIMIT 1', (err, row) => {
    if (err || !row) {
      console.log('⚠️ 没有找到用户，跳过建议数据');
      return;
    }
    const userId = row.id;

    const suggestionsData = [
      {
        title: '建议增加夏季降温物资',
        content: '夏天到了，流浪动物容易中暑，建议多准备一些水盆在各个投喂点。',
        reply: '感谢建议! 我们已经开始采购降温垫和水盆，下周就会布置到位。',
        replied_at: '2026-04-27 10:00:00'
      },
      {
        title: '希望增加领养信息公示板',
        content: '建议在网站首页增加待领养宠物的专门板块，方便更多人看到需要家的小动物。',
        reply: null,
        replied_at: null
      },
    ];

    suggestionsData.forEach(item => {
      db.run(
        'INSERT INTO suggestions (user_id, title, content, reply, replied_at) VALUES (?, ?, ?, ?, ?)',
        [userId, item.title, item.content, item.reply, item.replied_at]
      );
    });
    console.log('✅ 建议数据已插入');

    // 所有数据插入完成后关闭数据库
    db.close((err) => {
      if (err) {
        console.error('❌ 数据填充失败:', err.message);
      } else {
        console.log('🎉 测试数据填充完成!');
      }
    });
  });
});
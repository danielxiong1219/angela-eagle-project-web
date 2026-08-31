# Angela Eagle Project - 流浪动物救助站管理系统

## 项目介绍

这是一个功能完整的流浪动物救助站网站及管理系统，采用前后端分离架构。系统包含公众信息展示、领养申请、志愿者活动、饲养指南、建议反馈以及完整的后台管理功能。

## 技术栈

### 前端
- **React 18** - 前端框架
- **React Router 6** - 路由管理
- **Ant Design 5** - UI 组件库
- **Axios** - HTTP 客户端
- **Chart.js** - 图表可视化
- **React Markdown** - Markdown 渲染
- **Tailwind CSS** - 样式框架

### 后端
- **Node.js + Express** - 服务端框架
- **SQLite3** - 嵌入式数据库
- **JWT** - 用户身份认证
- **Bcrypt.js** - 密码加密
- **Cors** - 跨域支持

## 功能模块

### 前台功能
- 🏠 **首页** - 网站介绍与最新动态
- 🐾 **领养中心** - 流浪动物领养信息展示
- 📅 **活动中心** - 志愿者活动报名
- 📸 **照片视频** - 救助故事媒体展示
- 📚 **饲养指南** - 科学饲养知识库
- 💬 **建议反馈** - 用户意见提交系统
- ℹ️ **关于我们** - 救助站介绍与联系方式
- 👤 **用户系统** - 注册/登录/个人中心

### 后台管理功能 (管理员)
- 💰 **财务管理** - 收支统计与记录管理
- 📅 **活动管理** - 活动创建与报名查看
- 🗑️ **回收站** - 已删除帖子管理与恢复
- 📚 **指南管理** - 饲养指南文章编辑

### 系统特性
- ✅ 完整的用户权限管理 (用户/管理员)
- ✅ JWT 无状态身份认证
- ✅ 响应式设计，支持移动端
- ✅ 国际化中文支持
- ✅ 完整的数据校验与错误处理
- ✅ 软删除机制
- ✅ 自动日志记录
- ✅ 数据可视化图表

## 项目结构

```
angela-eagle-project-web/
├── frontend/               # 前端项目
│   ├── src/
│   │   ├── components/     # React 组件
│   │   ├── contexts/       # Context 状态管理
│   │   ├── pages/          # 页面组件
│   │   ├── services/       # API 服务层
│   │   ├── App.jsx         # 主应用组件
│   │   └── main.jsx        # 应用入口
│   ├── package.json
│   └── vite.config.js
├── backend/                # 后端项目
│   ├── routes/             # API 路由
│   ├── middleware/         # 中间件
│   ├── server.js           # 服务入口
│   ├── migrate-db.js       # 数据库迁移脚本
│   ├── seed-data.js        # 测试数据填充
│   └── package.json
└── README.md
```

## 快速启动

### 1. 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd frontend
npm install
```

### 2. 初始化数据库

```bash
cd backend
node migrate-db.js  # 创建数据库表
node seed-data.js   # 填充测试数据
```

### 3. 启动服务

```bash
# 启动后端服务 (默认端口 3000)
cd backend
npm run start

# 启动前端开发服务器 (默认端口 5173)
cd frontend
npm run dev
```

访问: `http://localhost:5173`

### 默认账号

- **管理员账号**: `admin`
- **密码**: `admin123`

## API 接口文档

### 认证接口
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册

### 公共接口
- `GET /api/posts` - 获取帖子列表
- `GET /api/posts/:id` - 获取帖子详情
- `GET /api/events` - 获取活动列表
- `GET /api/media` - 获取媒体内容
- `GET /api/care-guides` - 获取饲养指南

### 需认证接口
- `POST /api/posts` - 创建帖子
- `POST /api/events/:id/register` - 活动报名
- `POST /api/suggestions` - 提交建议

### 管理员接口
- `GET /api/admin/finance` - 财务数据
- `GET /api/admin/events` - 活动管理
- `GET /api/admin/posts/recycled` - 回收站

## 开发说明

### 环境要求
- Node.js 18+
- NPM 9+

### 开发调试
```bash
# 后端热重载开发
cd backend
npm run dev

# 前端热重载开发
cd frontend
npm run dev
```

## 数据库设计

主要数据表:
- `users` - 用户表
- `posts` - 帖子/领养信息表
- `events` - 活动表
- `event_registrations` - 活动报名表
- `finance` - 财务记录表
- `media` - 媒体资源表
- `care_guides` - 饲养指南表
- `suggestions` - 用户建议表

## 版本历史

### v2.0.0 (当前)
- ✅ 全新升级 React 18 + Vite
- ✅ 完整重构前端架构
- ✅ 新增财务管理模块
- ✅ 新增活动报名系统
- ✅ 新增建议反馈系统
- ✅ 新增饲养指南知识库
- ✅ 新增帖子回收站功能
- ✅ 全新 UI 设计
- ✅ 响应式布局升级
- ✅ 完整的测试数据

### v1.0.0
- 基础救助站网站功能
- 帖子发布与浏览
- 用户登录注册
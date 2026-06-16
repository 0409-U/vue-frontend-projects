# 校园点餐系统 - 管理后台前端

> 基于 **原生 HTML/CSS/JavaScript + Node.js 静态服务器** 构建的单页面管理后台，为校园点餐系统提供商家端管理功能。

## 📋 项目简介

本项目是校园点餐系统（毕业设计）的**管理后台前端**，面向商家/管理员角色，提供菜品管理、分类管理、订单处理、用户管理、评论管理和数据统计等功能。后台基于原生 Web 技术开发，通过 Node.js 内置 HTTP 模块提供静态资源服务，与 SSM 后端 API 进行数据交互。

## 🛠️ 技术栈

| 技术 | 说明 |
|------|------|
| HTML5 / CSS3 / JavaScript | 页面结构与样式、交互逻辑 |
| Node.js (http module) | 内置静态文件服务器 |
| Fetch API | 前后端接口通信 |
| Bootstrap 风格 UI | 响应式页面布局 |

## 📁 项目结构

```
ordering-admin-frontend/
├── public/
│   ├── index.html          # 后台首页/仪表盘
│   ├── login.html          # 管理员登录页
│   ├── user-login.html     # 用户登录页
│   ├── menu.html           # 菜品管理页
│   ├── category.html       # 分类管理页
│   ├── dish.html           # 菜品详情/编辑页
│   ├── order.html          # 订单管理页
│   ├── my-orders.html      # 我的订单页
│   ├── user.html           # 用户管理页
│   ├── comment.html        # 评论管理页
│   ├── report.html         # 数据统计/报表页
│   ├── admin.html          # 管理员管理页
│   ├── style.css           # 全局样式
│   ├── app.js              # 全局脚本
│   └── 1.jpg               # 静态资源
├── server.js               # Node.js 静态服务器入口
├── start.bat               # Windows 一键启动脚本
└── README-启动说明.md      # 启动说明文档
```

## 🚀 快速启动

### 环境要求

- **Node.js** >= 12.0

### 启动步骤

1. **进入项目目录**

   ```bash
   cd ordering-admin-frontend
   ```

2. **安装依赖**（如需）

   本项目仅使用 Node.js 内置模块，无需 `npm install`。

3. **启动服务器**

   ```bash
   node server.js
   ```

   或直接双击 `start.bat` 启动。

4. **访问后台**

   打开浏览器访问 `http://localhost:端口`（具体端口参见 `server.js` 配置），进入管理员登录页面。

## 📌 功能模块

| 模块 | 页面 | 说明 |
|------|------|------|
| 🔐 登录认证 | login.html | 管理员账号密码登录，基于 Cookie/Session 鉴权 |
| 📊 数据概览 | index.html | 后台首页，展示订单/用户/菜品等统计数据 |
| 🍜 菜品管理 | menu.html / dish.html | 菜品的增删改查、上下架、分类筛选 |
| 📂 分类管理 | category.html | 菜品分类的增删改操作 |
| 📦 订单管理 | order.html / my-orders.html | 订单列表、订单详情、状态流转（接单/完成/取消） |
| 👤 用户管理 | user.html | 注册用户查看与管理 |
| 💬 评论管理 | comment.html | 用户评论的查看与删除 |
| 📈 数据报表 | report.html | 销量统计、收入统计等可视化报表 |
| 👨‍💼 管理员管理 | admin.html | 多管理员账号管理 |

## 🔗 关联项目

| 项目 | 说明 |
|------|------|
| [SSM 后端服务](../DCXT/ssm-ordering-system-server) | Spring + SpringMVC + MyBatis 后端 API |
| [微信小程序端](../WXMP/ordering-miniprogram) | 买家端微信小程序 |

## 📄 License

本项目为毕业设计作品，仅供学习参考。

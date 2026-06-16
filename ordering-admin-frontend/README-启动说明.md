# 点餐系统前端管理端

## 适配环境
- Windows
- Node.js 已安装
- Tomcat 9 已安装并能运行
- 后端地址：`http://localhost:8080/ssm-ordering-system-server`
- MySQL 数据库：`ssm_ordering_system`

## 使用步骤
1. 先启动 MySQL。
2. 先启动 Tomcat，并确保后端接口能访问。
3. 双击 `start.bat`。
4. 浏览器打开 `http://localhost:3000`

## 默认登录账号
- 用户名：`admin`
- 密码：`123456`

## 已对接接口
- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/current`
- `GET /api/category/list`
- `GET /api/admin/dish/list`
- `POST /api/admin/dish/save`
- `POST /api/admin/dish/update`
- `POST /api/admin/dish/delete/{id}`

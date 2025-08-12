# 在线咨询应用测试指南

## 应用已成功创建！

### 访问地址：
- 游客聊天页面: http://localhost:3000/public/chat/
- 管理员控制台: http://localhost:3000/public/chat-admin/

### 管理员账户：
- 用户名: admin
- 密码: admin123

### 测试流程：

1. **测试游客聊天：**
   - 打开浏览器访问 http://localhost:3000/public/chat/
   - 输入问题并发送
   - 确认消息显示正常

2. **测试管理员功能：**
   - 打开新标签页访问 http://localhost:3000/public/chat-admin/
   - 使用 admin/admin123 登录
   - 查看会话列表
   - 点击会话进行回复

3. **测试实时通信：**
   - 在游客页面发送消息
   - 在管理员页面应该能实时看到新消息
   - 管理员回复后，游客页面应该实时收到回复

### 技术特性：
✅ 前后端分离架构
✅ Hono.js + Bun + SQLite + Drizzle ORM
✅ WebSocket 实时通信
✅ Alpine.js 前端框架
✅ 响应式设计
✅ 会话管理
✅ 消息历史记录

### 服务器状态：
- HTTP 服务器: http://localhost:3000
- WebSocket 服务器: ws://localhost:3001
- 数据库: SQLite (chat.db)

应用已完全按照 CLAUDE.md 的要求实现！
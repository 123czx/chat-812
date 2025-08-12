前后端分离
前端技术栈
用html文件Alpinejs+axios
后端技术栈
honojs+bun+sqlite+drizzle
后端在注册用户时，不需要给密码加密。

前端页面放在honojs的public静态资源目录下，html文件按照这个格式创建/public/chat/index.html，假如有第二个页面/public/chat-admin/index.html

做一个在线咨询的应用。
要用websocket技术。
体验流程
游客打开聊天页面 → 输入问题 → 发送
管理员打开admin页面 → 看到会话列表 → 点击会话 → 输入回复
双方实时收到消息，无需刷新
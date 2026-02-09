# Web后台部署教程

由于采用了 Vue3 (CDN 模式)，本项目无需编译，直接上传即可使用。

## 部署步骤

1. **开启云开发静态网站托管**
   - 登录微信开发者工具 -> 云开发 -> 更多 -> 静态网站。
   - 开启服务。

2. **上传文件**
   - 将 `web_admin` 文件夹下的所有文件（index.html, js/, pages/）上传到静态网站的根目录（或子目录）。

3. **配置 Web 安全域名**
   - 在云开发控制台 -> 设置 -> 全局设置 -> Web安全域名。
   - 添加你的静态网站域名（通常是 `xxxx.tcloudbaseapp.com`）。
   - 这一步至关重要，否则 `cloudbase-js-sdk` 无法调用云函数。

4. **开启云函数 HTTP 访问 (可选)**
   - 如果 SDK 调用受阻，可能需要检查云函数的权限设置。
   - 确保 `user_login`, `admin_xxx` 等云函数的权限允许被 Web 端调用。

## 本地测试
直接用浏览器打开 `web_admin/index.html` 可能因跨域（file:// 协议）无法正常工作。
建议使用 VS Code 的 "Live Server" 插件，或者用 python 启动简单服务器：
```bash
cd web_admin
python -m http.server 8000
```
然后访问 `http://localhost:8000`。
注意：本地 localhost 也需要添加到云开发的 Web 安全域名白名单中。

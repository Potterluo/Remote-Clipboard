# 远程剪贴板系统

一个**私人专属的远程剪贴板服务**，支持跨设备复制粘贴大段文字，使用端到端加密，确保数据安全。

## ✨ 特性

- 🔐 **端到端加密**：所有内容在客户端加密（AES-256-GCM），服务器仅存储密文
- 🔑 **密钥鉴权**：使用随机生成的访问密钥，无需注册账号
- 🔒 **可选密码**：支持设置额外的访问密码，进一步增强安全性
- 📝 **剪贴板管理**：支持创建、编辑、删除、搜索剪贴板项
- 🏷️ **标签系统**：可对剪贴板项进行标签分类
- 📱 **响应式设计**：支持桌面和移动设备
- 🚀 **一键部署**：支持 Docker 和 Vercel 部署

## 🏗️ 技术栈

| 模块 | 技术选型 |
|------|----------|
| 前端 | React 18 + Vite + TailwindCSS |
| 后端 | Node.js + Express |
| 加密 | AES-256-GCM（Web Crypto API） |
| 存储 | SQLite（嵌入式数据库） |
| 部署 | Docker + Vercel |

## 📋 快速开始

### 方式一：Docker 部署（推荐）

1. **克隆项目**
```bash
git clone <your-repo-url>
cd remote-clipboard
```

2. **使用 Docker Compose**
```bash
docker-compose up -d
```

3. **访问服务**
- 前端：http://localhost:8080
- 后端 API：http://localhost:3000

4. **获取访问密钥**
首次启动服务器后，在控制台日志中会显示访问密钥，请妥善保存。

### 方式二：Vercel 部署

1. **安装 Vercel CLI**
```bash
npm i -g vercel
```

2. **部署项目**
```bash
vercel
```

3. **配置环境变量**
在 Vercel 控制台中设置以下环境变量：
- `NODE_ENV=production`
- `PORT=3000`
- `DB_PATH=./clipboard.db`

### 方式三：本地开发

1. **启动后端**
```bash
cd server
npm install
npm run dev
```

2. **启动前端**
```bash
cd client
npm install
npm run dev
```

3. **访问应用**
打开浏览器访问 http://localhost:5173

## 🔧 配置说明

### 服务器环境变量

创建 `server/.env` 文件：

```env
PORT=3000
NODE_ENV=production
DB_PATH=./clipboard.db
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
ADMIN_KEY=  # 可选，留空会自动生成
```

### 客户端环境变量

创建 `client/.env` 文件：

```env
VITE_API_URL=http://localhost:3000/api
```

## 📖 使用指南

### 1. 获取访问密钥

首次部署后，从服务器日志中复制访问密钥。

### 2. 访问剪贴板

在客户端输入访问密钥，验证成功后即可使用。

### 3. 设置密码（可选）

在界面上点击"设置新密码"可为剪贴板添加额外保护。

### 4. 管理剪贴板

- **新建**：点击"新建剪贴板项"按钮
- **编辑**：点击项目右上角的编辑按钮
- **删除**：点击项目右上角的删除按钮
- **复制**：点击项目右上角的复制按钮
- **搜索**：使用顶部搜索框搜索内容

## 🔒 安全说明

- 所有剪贴板内容在客户端使用 AES-256-GCM 加密
- 加密密钥基于用户访问密钥生成，服务器无法解密
- 建议设置强密码并定期更换访问密钥
- 请勿在公共网络环境下使用

## 📝 API 文档

### 认证

所有 API 请求需要在请求头中携带 `X-User-Key`：

```http
X-User-Key: your-access-key
```

### 端点

- `GET /health` - 健康检查
- `POST /api/clipboard/verify` - 验证访问密钥
- `POST /api/clipboard/set-password` - 设置访问密码
- `GET /api/clipboard` - 获取所有剪贴板项
- `GET /api/clipboard/:id` - 获取单个剪贴板项
- `POST /api/clipboard` - 创建剪贴板项
- `PUT /api/clipboard/:id` - 更新剪贴板项
- `DELETE /api/clipboard/:id` - 删除剪贴板项
- `GET /api/clipboard/search/:query` - 搜索剪贴板项

## 📂 项目结构

```
remote-clipboard/
├── client/              # 前端 React 应用
│   ├── src/
│   │   ├── components/ # React 组件
│   │   ├── utils/      # 工具函数（加密、API）
│   │   └── App.jsx     # 主应用组件
│   ├── Dockerfile
│   └── package.json
├── server/             # 后端 Express 应用
│   ├── src/
│   │   ├── routes/     # API 路由
│   │   ├── middleware/ # 中间件
│   │   └── database.js # 数据库模型
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── vercel.json
└── README.md
```

## 🚀 生产部署

### 使用 Docker

1. **构建镜像**
```bash
docker-compose build
```

2. **启动服务**
```bash
docker-compose up -d
```

3. **备份数据**
```bash
docker cp clipboard-server:/app/data clipboard-backup
```

### 使用 Vercel

1. **部署后端**
```bash
vercel --prod server
```

2. **部署前端**
```bash
vercel --prod client
```

## 🐛 故障排除

### 常见问题

**Q: 密钥验证失败？**
A: 检查服务器日志中的访问密钥是否正确，客户端输入时不要有多余的空格。

**Q: 解密失败？**
A: 确保使用相同的访问密钥进行解密，检查是否在多个设备间切换了密钥。

**Q: 数据存储在哪里？**
A: Docker 部署时数据存储在 `clipboard-data` 卷中；本地部署时数据存储在 `server/clipboard.db`。

**Q: 如何备份数据？**
A: 复制 SQLite 数据库文件（`clipboard.db`）即可备份所有数据。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题，请通过 GitHub Issues 联系我们。

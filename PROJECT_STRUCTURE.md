# 项目结构说明

```
remote-clipboard/
│
├── 📄 README.md                      # 项目说明文档
├── 📄 PROJECT_STRUCTURE.md           # 项目结构说明（本文件）
├── 📄 .gitignore                     # Git 忽略文件
├── 📄 .env.example                   # 环境变量示例
├── 📄 docker-compose.yml             # Docker Compose 配置
├── 📄 vercel.json                    # Vercel 部署配置
├── 📄 package.json                   # 根目录包管理
├── 📄 deploy.sh                      # 一键部署脚本
├── 📄 stop.sh                        # 停止服务脚本
└── 📄 backup.sh                      # 数据备份脚本
│
├── 📁 client/                        # 前端 React 应用
│   ├── 📄 Dockerfile                 # 前端 Dockerfile
│   ├── 📄 nginx.conf                 # Nginx 配置
│   ├── 📄 package.json               # 前端依赖
│   ├── 📄 vite.config.js             # Vite 配置
│   ├── 📄 tailwind.config.js         # TailwindCSS 配置
│   ├── 📄 postcss.config.js          # PostCSS 配置
│   ├── 📄 index.html                 # HTML 入口
│   └── 📁 src/                       # 源码目录
│       ├── 📄 index.css              # 全局样式
│       ├── 📄 main.jsx               # React 入口
│       ├── 📄 App.jsx                # 主应用组件
│       ├── 📁 components/            # React 组件
│       │   ├── 📄 ClipboardList.jsx  # 剪贴板列表组件
│       │   ├── 📄 ClipboardItem.jsx  # 剪贴板项组件
│       │   ├── 📄 ItemModal.jsx      # 编辑模态框
│       │   └── 📄 PasswordModal.jsx  # 密码模态框
│       └── 📁 utils/                 # 工具函数
│           ├── 📄 api.js             # API 客户端
│           └── 📄 crypto.js          # 加密工具
│
└── 📁 server/                        # 后端 Express 应用
    ├── 📄 Dockerfile                 # 后端 Dockerfile
    ├── 📄 package.json               # 后端依赖
    ├── 📄 .env.example               # 环境变量示例
    └── 📁 src/                       # 源码目录
        ├── 📄 index.js               # 服务器入口
        ├── 📄 database.js            # 数据库模型
        ├── 📁 routes/                # API 路由
        │   └── 📄 clipboard.js       # 剪贴板路由
        └── 📁 middleware/            # 中间件
            └── 📄 auth.js            # 鉴权中间件
```

## 📂 目录说明

### 根目录
- **README.md**: 完整的项目说明，包括功能、部署、使用方法
- **docker-compose.yml**: Docker Compose 配置文件，一键启动前后端
- **vercel.json**: Vercel 部署配置
- **deploy.sh/stop.sh/backup.sh**: 部署和管理脚本

### 前端 (client/)
使用 React + Vite + TailwindCSS 构建的单页应用

**主要组件**:
- `ClipboardList`: 剪贴板列表页，处理加载、搜索、创建等
- `ClipboardItem`: 单个剪贴板项展示
- `ItemModal`: 创建/编辑剪贴板项的模态框
- `PasswordModal`: 密码输入/设置模态框

**工具函数**:
- `crypto.js`: 客户端加密工具，使用 Web Crypto API 实现 AES-256-GCM
- `api.js`: API 客户端，统一处理与后端的通信

### 后端 (server/)
使用 Node.js + Express + SQLite 构建的 RESTful API

**核心文件**:
- `database.js`: 数据库初始化和数据模型，包括用户、剪贴板项操作
- `routes/clipboard.js`: 剪贴板 CRUD API
- `middleware/auth.js`: 鉴权中间件，验证访问密钥和密码

## 🔄 数据流

```
用户操作 → 前端组件 → API 客户端 → 后端 API → 数据库
                                      ↓
前端组件 ← 加密工具 ← 客户端加密 ← 数据加密 ← 服务器存储
```

## 🔐 安全机制

1. **访问密钥**: 每个用户有唯一的访问密钥，作为身份标识
2. **客户端加密**: 所有剪贴板内容在客户端使用用户密钥加密
3. **服务器存储**: 服务器仅存储加密后的密文，无法解密
4. **可选密码**: 用户可设置额外的访问密码进一步保护
5. **PBKDF2**: 密码使用 PBKDF2 算法进行哈希

## 🚀 部署流程

### Docker 部署
```bash
./deploy.sh  # 一键部署
```

### Vercel 部署
```bash
vercel  # 交互式部署
```

### 本地开发
```bash
npm run install:all  # 安装依赖
npm run dev          # 启动开发服务
```

## 📊 数据库设计

### clipboard_items 表
- id: 唯一标识符
- user_key: 用户访问密钥
- title: 剪贴板项标题
- content: 加密后的内容
- tags: 标签
- created_at: 创建时间
- updated_at: 更新时间

### users 表
- user_key: 用户访问密钥（主键）
- password_hash: 密码哈希
- salt: 盐值
- created_at: 创建时间

## 🎯 核心特性

- ✅ 端到端加密 (AES-256-GCM)
- ✅ 密钥鉴权机制
- ✅ 可选访问密码
- ✅ 剪贴板 CRUD
- ✅ 标签系统
- ✅ 搜索功能
- ✅ 响应式设计
- ✅ Docker 部署
- ✅ Vercel 部署
- ✅ 数据备份

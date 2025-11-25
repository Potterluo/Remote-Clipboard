import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import clipboardRouter from './routes/clipboard.js';
import { initDatabase } from './database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// CORS 配置 - 允许所有开发环境
app.use(cors({
  origin: function (origin, callback) {
    // 允许没有 origin 的请求（如移动应用、Postman、代理等）
    if (!origin) return callback(null, true);

    // 允许所有 localhost 端口
    if (origin.match(/^http:\/\/localhost:\d+$/)) {
      return callback(null, true);
    }

    callback(new Error('不允许的 CORS 源'));
  },
  credentials: true
}));

// 中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: '远程剪贴板服务运行正常',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API 路由
app.use('/api/clipboard', clipboardRouter);

// 404 处理
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: '接口不存在',
    path: req.originalUrl
  });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
    message: err.message
  });
});

// 启动服务器
async function startServer() {
  try {
    // 初始化数据库
    const { adminKey } = initDatabase();

    app.listen(PORT, () => {
      console.log(`\n🚀 远程剪贴板服务器已启动`);
      console.log(`📡 服务地址: http://localhost:${PORT}`);
      console.log(`🔑 管理员访问密钥: ${adminKey}`);
      console.log(`📊 健康检查: http://localhost:${PORT}/health`);
      console.log(`\n⚠️  请妥善保存访问密钥！\n`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
}

startServer();

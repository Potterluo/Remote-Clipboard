import fs from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const DATA_DIR = './data';
const DB_FILE = path.join(DATA_DIR, 'clipboard.json');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 读取数据库
function readDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({
      users: [],
      clipboardItems: []
    }, null, 2));
  }
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

// 写入数据库
function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// 初始化数据库
export function initDatabase() {
  // 生成管理员密钥（如果不存在）
  const adminKey = process.env.ADMIN_KEY || randomUUID();
  process.env.ADMIN_KEY = adminKey;

  console.log('✅ JSON 数据库初始化完成');
  console.log('🔑 管理员访问密钥:', adminKey);
  console.log('请妥善保存此密钥，用于访问剪贴板服务');

  return { adminKey };
}

// 剪贴板数据操作
export const clipboardModel = {
  // 创建剪贴板项
  create: (userKey, title, content, tags = null) => {
    const db = readDB();
    const id = randomUUID();
    const now = Date.now();

    const item = {
      id,
      user_key: userKey,
      title,
      content,
      tags,
      created_at: now,
      updated_at: now,
      is_encrypted: 1
    };

    db.clipboardItems.push(item);
    writeDB(db);

    return item;
  },

  // 获取用户的所有剪贴板项
  getAll: (userKey) => {
    const db = readDB();
    return db.clipboardItems
      .filter(item => item.user_key === userKey)
      .sort((a, b) => b.updated_at - a.updated_at);
  },

  // 获取单个剪贴板项
  getById: (userKey, id) => {
    const db = readDB();
    return db.clipboardItems.find(item => item.user_key === userKey && item.id === id);
  },

  // 更新剪贴板项
  update: (userKey, id, title, content, tags = null) => {
    const db = readDB();
    const index = db.clipboardItems.findIndex(item => item.user_key === userKey && item.id === id);

    if (index === -1) {
      return false;
    }

    const now = Date.now();
    db.clipboardItems[index] = {
      ...db.clipboardItems[index],
      title,
      content,
      tags,
      updated_at: now
    };

    writeDB(db);
    return true;
  },

  // 删除剪贴板项
  delete: (userKey, id) => {
    const db = readDB();
    const initialLength = db.clipboardItems.length;
    db.clipboardItems = db.clipboardItems.filter(item => !(item.user_key === userKey && item.id === id));

    writeDB(db);
    return db.clipboardItems.length < initialLength;
  },

  // 搜索剪贴板项
  search: (userKey, query) => {
    const db = readDB();
    const searchPattern = query.toLowerCase();

    return db.clipboardItems
      .filter(item => {
        if (item.user_key !== userKey) return false;
        return (
          item.title.toLowerCase().includes(searchPattern) ||
          item.content.toLowerCase().includes(searchPattern) ||
          (item.tags && item.tags.toLowerCase().includes(searchPattern))
        );
      })
      .sort((a, b) => b.updated_at - a.updated_at);
  }
};

// 用户数据操作
export const userModel = {
  // 验证用户密钥
  validateKey: (userKey) => {
    const db = readDB();
    const user = db.users.find(u => u.user_key === userKey);
    return !!(user || userKey === process.env.ADMIN_KEY);
  },

  // 创建或验证用户
  createUser: (userKey, passwordHash, salt) => {
    const db = readDB();
    const now = Date.now();

    const existingUserIndex = db.users.findIndex(u => u.user_key === userKey);
    const user = { user_key: userKey, password_hash: passwordHash, salt, created_at: now };

    if (existingUserIndex >= 0) {
      db.users[existingUserIndex] = user;
    } else {
      db.users.push(user);
    }

    writeDB(db);
    return true;
  },

  // 获取用户密码信息
  getUser: (userKey) => {
    const db = readDB();
    return db.users.find(u => u.user_key === userKey);
  }
};

export default null;

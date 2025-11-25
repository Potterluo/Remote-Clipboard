import express from 'express';
import crypto from 'crypto';
import { clipboardModel, userModel } from '../database.js';
import { authenticateKey, optionalPassword } from '../middleware/auth.js';

const router = express.Router();

// 验证访问密钥
router.post('/verify', authenticateKey, optionalPassword, (req, res) => {
  res.json({
    success: true,
    message: '访问密钥有效',
    hasPassword: !!(req.userKey && userModel.getUser(req.userKey)?.password_hash)
  });
});

// 设置或更新访问密码
router.post('/set-password', authenticateKey, (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        error: '密码不能为空',
        code: 'MISSING_PASSWORD'
      });
    }

    // 生成盐值和密码哈希
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');

    // 保存用户密码
    userModel.createUser(req.userKey, passwordHash, salt);

    res.json({
      success: true,
      message: '密码设置成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '密码设置失败',
      message: error.message
    });
  }
});

// 获取所有剪贴板项
router.get('/', authenticateKey, (req, res) => {
  try {
    const items = clipboardModel.getAll(req.userKey);

    res.json({
      success: true,
      data: items,
      count: items.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取剪贴板数据失败',
      message: error.message
    });
  }
});

// 获取单个剪贴板项
router.get('/:id', authenticateKey, (req, res) => {
  try {
    const { id } = req.params;
    const item = clipboardModel.getById(req.userKey, id);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: '剪贴板项不存在',
        code: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '获取剪贴板项失败',
      message: error.message
    });
  }
});

// 搜索剪贴板项
router.get('/search/:query', authenticateKey, (req, res) => {
  try {
    const { query } = req.params;
    const items = clipboardModel.search(req.userKey, query);

    res.json({
      success: true,
      data: items,
      count: items.length,
      query
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '搜索失败',
      message: error.message
    });
  }
});

// 创建剪贴板项
router.post('/', authenticateKey, (req, res) => {
  try {
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: '标题和内容不能为空',
        code: 'MISSING_FIELDS'
      });
    }

    const item = clipboardModel.create(req.userKey, title, content, tags);

    res.status(201).json({
      success: true,
      data: item,
      message: '剪贴板项创建成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '创建剪贴板项失败',
      message: error.message
    });
  }
});

// 更新剪贴板项
router.put('/:id', authenticateKey, (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: '标题和内容不能为空',
        code: 'MISSING_FIELDS'
      });
    }

    const success = clipboardModel.update(req.userKey, id, title, content, tags);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: '剪贴板项不存在',
        code: 'NOT_FOUND'
      });
    }

    const updatedItem = clipboardModel.getById(req.userKey, id);

    res.json({
      success: true,
      data: updatedItem,
      message: '剪贴板项更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '更新剪贴板项失败',
      message: error.message
    });
  }
});

// 删除剪贴板项
router.delete('/:id', authenticateKey, (req, res) => {
  try {
    const { id } = req.params;
    const success = clipboardModel.delete(req.userKey, id);

    if (!success) {
      return res.status(404).json({
        success: false,
        error: '剪贴板项不存在',
        code: 'NOT_FOUND'
      });
    }

    res.json({
      success: true,
      message: '剪贴板项删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: '删除剪贴板项失败',
      message: error.message
    });
  }
});

export default router;

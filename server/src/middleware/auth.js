import { userModel } from '../database.js';
import crypto from 'crypto';

// 验证用户密钥
export function authenticateKey(req, res, next) {
  try {
    const userKey = req.headers['x-user-key'] || req.query.key;

    if (!userKey) {
      return res.status(401).json({
        success: false,
        error: '缺少访问密钥',
        code: 'MISSING_KEY'
      });
    }

    // 验证密钥
    const isValid = userModel.validateKey(userKey);

    if (!isValid) {
      return res.status(403).json({
        success: false,
        error: '访问密钥无效',
        code: 'INVALID_KEY'
      });
    }

    req.userKey = userKey;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: '鉴权失败',
      message: error.message
    });
  }
}

// 验证密码（如果设置了密码）
export function authenticatePassword(req, res, next) {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        error: '缺少密码',
        code: 'MISSING_PASSWORD'
      });
    }

    // 获取用户密码信息
    const user = userModel.getUser(req.userKey);

    // 如果用户没有设置密码，直接通过
    if (!user || !user.password_hash) {
      req.passwordValid = true;
      return next();
    }

    // 验证密码
    const passwordHash = crypto.pbkdf2Sync(password, user.salt, 100000, 64, 'sha512').toString('hex');

    if (passwordHash !== user.password_hash) {
      return res.status(403).json({
        success: false,
        error: '密码错误',
        code: 'WRONG_PASSWORD'
      });
    }

    req.passwordValid = true;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: '密码验证失败',
      message: error.message
    });
  }
}

// 可选密码验证中间件
export function optionalPassword(req, res, next) {
  // 如果没有密码，则不验证
  if (!req.body.password) {
    req.passwordValid = true;
    return next();
  }

  // 如果有密码，则验证
  return authenticatePassword(req, res, next);
}

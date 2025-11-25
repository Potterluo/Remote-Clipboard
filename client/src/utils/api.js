/**
 * API 客户端
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

class ApiClient {
  constructor() {
    this.userKey = localStorage.getItem('userKey') || '';
  }

  /**
   * 设置用户密钥
   */
  setUserKey(key) {
    this.userKey = key;
    localStorage.setItem('userKey', key);
  }

  /**
   * 获取用户密钥
   */
  getUserKey() {
    return this.userKey;
  }

  /**
   * 清除用户密钥
   */
  clearUserKey() {
    this.userKey = '';
    localStorage.removeItem('userKey');
  }

  /**
   * 发送请求
   */
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'X-User-Key': this.userKey,
      ...options.headers
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '请求失败');
      }

      return data;
    } catch (error) {
      console.error('API请求错误:', error);
      throw error;
    }
  }

  /**
   * 验证访问密钥
   */
  async verifyAccess(password = '') {
    return this.request('/clipboard/verify', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  }

  /**
   * 设置访问密码
   */
  async setPassword(password) {
    return this.request('/clipboard/set-password', {
      method: 'POST',
      body: JSON.stringify({ password })
    });
  }

  /**
   * 获取所有剪贴板项
   */
  async getAllItems() {
    return this.request('/clipboard');
  }

  /**
   * 获取单个剪贴板项
   */
  async getItem(id) {
    return this.request(`/clipboard/${id}`);
  }

  /**
   * 搜索剪贴板项
   */
  async searchItems(query) {
    return this.request(`/clipboard/search/${encodeURIComponent(query)}`);
  }

  /**
   * 创建剪贴板项
   */
  async createItem(item) {
    return this.request('/clipboard', {
      method: 'POST',
      body: JSON.stringify(item)
    });
  }

  /**
   * 更新剪贴板项
   */
  async updateItem(id, item) {
    return this.request(`/clipboard/${id}`, {
      method: 'PUT',
      body: JSON.stringify(item)
    });
  }

  /**
   * 删除剪贴板项
   */
  async deleteItem(id) {
    return this.request(`/clipboard/${id}`, {
      method: 'DELETE'
    });
  }
}

export default new ApiClient();

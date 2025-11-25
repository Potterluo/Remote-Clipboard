import React, { useState, useEffect } from 'react';
import { Key, Eye, EyeOff, Copy } from 'lucide-react';
import ClipboardList from './components/ClipboardList';
import PasswordModal from './components/PasswordModal';
import api from './utils/api';

function App() {
  const [userKey, setUserKey] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [tempKey, setTempKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [error, setError] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  // 检查本地存储的密钥
  useEffect(() => {
    const initialize = async () => {
      const savedKey = api.getUserKey();
      if (savedKey) {
        setUserKey(savedKey);
        await verifyAccess(savedKey);
      } else {
        setIsInitialized(true);
      }
    };
    initialize();
  }, []);

  // 验证访问密钥
  const verifyAccess = async (key, password = '') => {
    try {
      setError('');
      api.setUserKey(key);
      const response = await api.verifyAccess(password);
      setHasPassword(response.hasPassword);
      setUserKey(key);
      setShowKeyInput(false);
      setIsInitialized(true);
    } catch (err) {
      console.error('验证失败:', err);
      setError(err.message);
      if (err.message.includes('访问密钥无效')) {
        api.clearUserKey();
        setUserKey('');
      }
      setIsInitialized(true);
    }
  };

  // 处理密钥输入
  const handleKeySubmit = (e) => {
    e.preventDefault();
    if (!tempKey.trim()) {
      setError('请输入访问密钥');
      return;
    }
    verifyAccess(tempKey.trim());
  };

  // 处理密码验证
  const handlePasswordSubmit = async (password, action) => {
    if (action === 'verify') {
      try {
        const response = await api.verifyAccess(password);
        setHasPassword(response.hasPassword);
        setShowPasswordModal(false);
        setError('');
      } catch (err) {
        throw err;
      }
    } else if (action === 'set') {
      try {
        await api.setPassword(password);
        setHasPassword(true);
        setShowPasswordModal(false);
        alert('密码设置成功');
      } catch (err) {
        throw err;
      }
    }
  };

  // 复制密钥到剪贴板
  const copyKeyToClipboard = () => {
    if (userKey) {
      navigator.clipboard.writeText(userKey);
      alert('密钥已复制到剪贴板');
    }
  };

  // 清除会话
  const clearSession = () => {
    if (confirm('确定要清除会话吗？将需要重新输入访问密钥。')) {
      api.clearUserKey();
      setUserKey('');
      setTempKey('');
      setShowKeyInput(true);
      setError('');
      setHasPassword(false);
    }
  };

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部导航 */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 max-w-6xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary-600 rounded-lg">
                <Key className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">远程剪贴板</h1>
                <p className="text-sm text-gray-600">私人专属 · 端到端加密</p>
              </div>
            </div>

            {userKey && (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-2 bg-gray-100 px-3 py-2 rounded-lg">
                  <span className="text-sm text-gray-600">
                    {userKey.substring(0, 8)}...
                  </span>
                  <button
                    onClick={copyKeyToClipboard}
                    className="p-1 hover:bg-gray-200 rounded transition-colors"
                    title="复制密钥"
                  >
                    <Copy size={16} className="text-gray-600" />
                  </button>
                </div>

                <button
                  onClick={clearSession}
                  className="text-sm text-gray-600 hover:text-gray-800 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  清除会话
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* 主内容 */}
      {!userKey || showKeyInput ? (
        <div className="container mx-auto px-4 py-16 max-w-md">
          <div className="card">
            <h2 className="text-2xl font-semibold mb-6 text-center">
              输入访问密钥
            </h2>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleKeySubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  访问密钥
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    className="input-field pr-10"
                    placeholder="输入您的访问密钥"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-600 hover:text-gray-800"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
              >
                访问剪贴板
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
              <p>首次使用？</p>
              <p className="mt-2">
                请先部署服务器并获取访问密钥
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {hasPassword && !showPasswordModal && (
            <div className="bg-blue-50 border-b border-blue-200">
              <div className="container mx-auto px-4 py-3 max-w-6xl">
                <div className="flex justify-between items-center">
                  <p className="text-blue-800 text-sm">
                    🔒 此剪贴板已设置访问密码
                  </p>
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="text-sm text-blue-600 hover:text-blue-800 px-3 py-1 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    输入密码
                  </button>
                </div>
              </div>
            </div>
          )}

          <main>
            <ClipboardList
              userKey={userKey}
              onRequireAuth={() => {
                setShowKeyInput(true);
                setUserKey('');
                api.clearUserKey();
              }}
            />
          </main>
        </>
      )}

      {/* 密码模态框 */}
      <PasswordModal
        isOpen={showPasswordModal}
        onSubmit={handlePasswordSubmit}
        onClose={() => setShowPasswordModal(false)}
      />
    </div>
  );
}

export default App;

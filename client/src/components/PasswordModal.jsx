import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';

export default function PasswordModal({ isOpen, onSubmit, onClose }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSettingPassword, setIsSettingPassword] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('input'); // 'input' or 'set'

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!password) {
      setError('请输入密码');
      return;
    }

    if (step === 'set') {
      if (password !== confirmPassword) {
        setError('两次输入的密码不一致');
        return;
      }
    }

    try {
      if (step === 'set') {
        await onSubmit(password, 'set');
      } else {
        await onSubmit(password, 'verify');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            <Lock size={24} />
            {step === 'set' ? '设置访问密码' : '输入访问密码'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {step === 'set' ? '新密码' : '密码'}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
              placeholder={step === 'set' ? '设置新的访问密码' : '输入访问密码'}
              autoFocus
            />
          </div>

          {step === 'set' && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                确认密码
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
                placeholder="再次输入密码"
              />
            </div>
          )}

          <div className="flex justify-between items-center mb-6 text-sm text-gray-600">
            <button
              type="button"
              onClick={() => {
                setStep(step === 'set' ? 'input' : 'set');
                setPassword('');
                setConfirmPassword('');
                setError('');
              }}
              className="text-primary-600 hover:text-primary-700"
            >
              {step === 'set' ? '返回输入密码' : '设置新密码'}
            </button>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              取消
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              {step === 'set' ? '设置密码' : '验证'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

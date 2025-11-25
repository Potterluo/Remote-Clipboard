import React, { useState } from 'react';
import { Copy, Plus, Search } from 'lucide-react';
import ClipboardItem from './ClipboardItem';
import ItemModal from './ItemModal';
import PasswordModal from './PasswordModal';
import api from '../utils/api';
import { encryptText, decryptText } from '../utils/crypto';

export default function ClipboardList({ userKey, onRequireAuth }) {
  const [items, setItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredItems, setFilteredItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 加载剪贴板数据
  const loadItems = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.getAllItems();
      const decryptedItems = await Promise.all(
        response.data.map(async (item) => {
          try {
            const decryptedContent = await decryptText(item.content, userKey);
            return { ...item, content: decryptedContent };
          } catch (err) {
            console.error('解密失败:', err);
            return { ...item, content: '[解密失败]', error: true };
          }
        })
      );
      setItems(decryptedItems);
      setFilteredItems(decryptedItems);
    } catch (err) {
      setError(err.message);
      if (err.message.includes('密钥') || err.message.includes('访问')) {
        onRequireAuth();
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 搜索功能
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setFilteredItems(items);
      return;
    }

    try {
      const response = await api.searchItems(query);
      const decryptedItems = await Promise.all(
        response.data.map(async (item) => {
          try {
            const decryptedContent = await decryptText(item.content, userKey);
            return { ...item, content: decryptedContent };
          } catch (err) {
            return { ...item, content: '[解密失败]', error: true };
          }
        })
      );
      setFilteredItems(decryptedItems);
    } catch (err) {
      console.error('搜索失败:', err);
    }
  };

  // 创建或更新剪贴板项
  const handleSaveItem = async (item) => {
    try {
      setIsLoading(true);
      const encryptedItem = {
        title: item.title,
        tags: item.tags,
        content: await encryptText(item.content, userKey)
      };

      if (editingItem) {
        const response = await api.updateItem(editingItem.id, encryptedItem);
        console.log('更新成功:', response.message);
      } else {
        const response = await api.createItem(encryptedItem);
        console.log('创建成功:', response.message);
      }

      await loadItems();
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // 删除剪贴板项
  const handleDeleteItem = async (id) => {
    if (!confirm('确定要删除这个剪贴板项吗？')) return;

    try {
      await api.deleteItem(id);
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  };

  // 复制到剪贴板
  const handleCopyToClipboard = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      alert('已复制到剪贴板');
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 初始化加载
  React.useEffect(() => {
    if (userKey) {
      loadItems();
    }
  }, [userKey]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* 顶部操作栏 */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          新建剪贴板项
        </button>

        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="搜索剪贴板项..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* 加载提示 */}
      {isLoading && !items.length && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      )}

      {/* 剪贴板列表 */}
      {!isLoading && items.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Copy size={48} className="mx-auto mb-4 opacity-50" />
          <p>暂无剪贴板项</p>
          <p className="text-sm mt-2">点击上方按钮创建您的第一个剪贴板项</p>
        </div>
      )}

      {filteredItems.length > 0 && (
        <div className="grid gap-4">
          {filteredItems.map((item) => (
            <ClipboardItem
              key={item.id}
              item={item}
              onEdit={() => {
                setEditingItem(item);
                setIsModalOpen(true);
              }}
              onDelete={() => handleDeleteItem(item.id)}
              onCopy={() => handleCopyToClipboard(item.content)}
            />
          ))}
        </div>
      )}

      {/* 编辑/创建模态框 */}
      {isModalOpen && (
        <ItemModal
          item={editingItem}
          onSave={handleSaveItem}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}

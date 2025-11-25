import React from 'react';
import { Edit2, Trash2, Copy, Tag, Calendar } from 'lucide-react';

export default function ClipboardItem({ item, onEdit, onDelete, onCopy }) {
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const previewContent = (content) => {
    if (content.length > 150) {
      return content.substring(0, 150) + '...';
    }
    return content;
  };

  return (
    <div className="card hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-xl font-semibold text-gray-800 flex-1 mr-4">
          {item.error ? (
            <span className="text-red-500">{item.title}</span>
          ) : (
            item.title
          )}
        </h3>
        <div className="flex gap-2">
          <button
            onClick={onCopy}
            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="复制内容"
          >
            <Copy size={18} />
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title="编辑"
          >
            <Edit2 size={18} />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="删除"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <pre className="text-gray-700 whitespace-pre-wrap text-sm bg-gray-50 p-3 rounded-lg overflow-x-auto">
          {item.error ? (
            <span className="text-red-500">{previewContent(item.content)}</span>
          ) : (
            previewContent(item.content)
          )}
        </pre>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500">
        <div className="flex items-center gap-4">
          {item.tags && (
            <div className="flex items-center gap-1">
              <Tag size={14} />
              <span className="tag">{item.tags}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Calendar size={14} />
          <span>{formatDate(item.updated_at)}</span>
        </div>
      </div>
    </div>
  );
}

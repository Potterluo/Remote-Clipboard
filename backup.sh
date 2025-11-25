#!/bin/bash

# 远程剪贴板系统 - 备份脚本

set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "💾 备份远程剪贴板数据..."

# 创建备份目录
mkdir -p "$BACKUP_DIR"

# 检查容器是否运行
if ! docker-compose ps | grep -q "clipboard-server"; then
    echo "❌ 服务器未运行，请先启动服务"
    exit 1
fi

# 创建备份
echo "📦 正在备份数据..."
docker cp clipboard-server:/app/data/clipboard.db "$BACKUP_DIR/clipboard_${TIMESTAMP}.db"

# 压缩备份
cd "$BACKUP_DIR"
tar -czf "clipboard_backup_${TIMESTAMP}.tar.gz" "clipboard_${TIMESTAMP}.db"
rm "clipboard_${TIMESTAMP}.db"

echo "✅ 备份完成！"
echo "📁 备份位置: $BACKUP_DIR/clipboard_backup_${TIMESTAMP}.tar.gz"
echo ""

# 列出所有备份
echo "📋 所有备份:"
ls -lh clipboard_backup_*.tar.gz

echo ""
echo "🔄 恢复数据:"
echo "  tar -xzf clipboard_backup_YYYYMMDD_HHMMSS.tar.gz"
echo "  docker cp clipboard_YYYYMMDD_HHMMSS.db clipboard-server:/app/data/clipboard.db"

#!/bin/bash

# 远程剪贴板系统 - 停止脚本

set -e

echo "🛑 停止远程剪贴板系统..."

if docker-compose ps | grep -q "Up"; then
    docker-compose down
    echo "✅ 服务已停止"
else
    echo "ℹ️ 服务未运行"
fi

echo ""
echo "🔍 查看数据:"
echo "  Docker 卷: docker volume ls | grep clipboard"
echo "  备份数据: docker cp clipboard-server:/app/data ./backup"
echo "  清理数据: docker volume prune"

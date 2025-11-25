#!/bin/bash

# 远程剪贴板系统 - 部署脚本

set -e

echo "🚀 开始部署远程剪贴板系统..."

# 检查 Docker 和 Docker Compose
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 创建数据目录
echo "📁 创建数据目录..."
mkdir -p data

# 停止现有容器
echo "🛑 停止现有容器..."
docker-compose down 2>/dev/null || true

# 构建并启动服务
echo "🔨 构建 Docker 镜像..."
docker-compose build

echo "▶️ 启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 5

# 检查服务状态
echo "📊 检查服务状态..."
if docker-compose ps | grep -q "Up"; then
    echo "✅ 服务启动成功！"
    echo ""
    echo "🌐 前端地址: http://localhost:8080"
    echo "🔌 后端 API: http://localhost:3000"
    echo ""
    echo "📝 查看访问密钥:"
    docker-compose logs clipboard-server | grep "管理员访问密钥"
    echo ""
    echo "🔍 查看日志:"
    echo "  docker-compose logs -f clipboard-server"
    echo "  docker-compose logs -f clipboard-client"
else
    echo "❌ 服务启动失败，请检查日志:"
    docker-compose logs
    exit 1
fi

echo ""
echo "🎉 部署完成！"

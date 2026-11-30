#!/bin/bash

# V2Board Frontend 启动脚本
# 同时启动API服务器和前端应用

echo "🚀 启动 V2Board Frontend 项目..."

# 自动安装Node.js函数
install_nodejs() {
    echo "📦 正在自动安装 Node.js..."

    # 检测操作系统
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux系统
        if command -v apt-get &> /dev/null; then
            # Ubuntu/Debian系统
            echo "🔍 检测到 Ubuntu/Debian 系统，使用 apt-get 安装..."
            sudo apt-get update
            sudo apt-get install -y curl
            curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
            sudo apt-get install -y nodejs
        elif command -v yum &> /dev/null; then
            # CentOS/RHEL系统
            echo "🔍 检测到 CentOS/RHEL 系统，使用 yum 安装..."
            sudo yum install -y curl
            curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
            sudo yum install -y nodejs
        elif command -v dnf &> /dev/null; then
            # Fedora系统
            echo "🔍 检测到 Fedora 系统，使用 dnf 安装..."
            sudo dnf install -y curl
            curl -fsSL https://rpm.nodesource.com/setup_lts.x | sudo bash -
            sudo dnf install -y nodejs
        else
            echo "❌ 不支持的 Linux 发行版，请手动安装 Node.js"
            echo "💡 建议访问: https://nodejs.org/en/download/"
            exit 1
        fi
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS系统
        echo "🔍 检测到 macOS 系统..."
        if command -v brew &> /dev/null; then
            echo "📦 使用 Homebrew 安装 Node.js..."
            brew install node
        else
            echo "❌ 未找到 Homebrew，请先安装 Homebrew 或手动安装 Node.js"
            echo "💡 Homebrew 安装: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
            exit 1
        fi
    else
        echo "❌ 不支持的操作系统: $OSTYPE"
        echo "💡 请手动安装 Node.js: https://nodejs.org/en/download/"
        exit 1
    fi

    # 验证安装
    if command -v node &> /dev/null; then
        echo "✅ Node.js 安装成功！版本: $(node --version)"
        echo "✅ npm 版本: $(npm --version)"
    else
        echo "❌ Node.js 安装失败，请手动安装"
        exit 1
    fi
}

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "⚠️  未找到 Node.js，正在自动安装..."
    install_nodejs
else
    echo "✅ Node.js 已安装，版本: $(node --version)"
fi

# 检查npm是否安装（Node.js安装后npm通常也会安装）
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: npm 未正确安装，请检查 Node.js 安装"
    exit 1
else
    echo "✅ npm 已安装，版本: $(npm --version)"
fi

# 检查依赖是否安装
if [ ! -d "node_modules" ]; then
    echo "📦 安装依赖..."
    npm install
fi

# 检查API服务器配置文件
if [ ! -f "server/config.json" ]; then
    echo "⚠️  警告: 未找到 server/config.json，将使用默认配置"
fi

if [ ! -f "server/clients.json" ]; then
    echo "⚠️  警告: 未找到 server/clients.json，将使用默认配置"
fi

# 设置环境变量
export NODE_ENV=production
export API_PORT=3001

# 检查 PM2 是否安装
if ! command -v pm2 &> /dev/null; then
    echo "⚠️  未找到 PM2，正在自动安装..."
    npm install -g pm2
    if [ $? -ne 0 ]; then
        echo "❌ PM2 安装失败，尝试使用 sudo 安装..."
        sudo npm install -g pm2
        if [ $? -ne 0 ]; then
            echo "❌ PM2 安装失败，请手动安装: npm install -g pm2"
            exit 1
        fi
    fi
    echo "✅ PM2 安装成功"
else
    echo "✅ PM2 已安装，版本: $(pm2 --version)"
fi

# 创建日志目录
mkdir -p logs

# 停止已存在的 PM2 进程（避免端口占用）
echo "🔍 检查并清理旧进程..."
pm2 delete v2board-api 2>/dev/null && echo "✅ 已删除旧进程" || echo "ℹ️  没有旧进程需要清理"

echo "📡 使用 PM2 启动 API 服务器 (端口: 3001)..."

# 使用 PM2 启动 API 服务器
pm2 start ecosystem.config.cjs

# 检查启动状态
sleep 2
if pm2 describe v2board-api &>/dev/null; then
    echo "✅ API 服务器启动成功"
    echo ""
    echo "🔗 访问地址:"
    echo "   API接口: http://localhost:3001/api/config"
    echo "   健康检查: http://localhost:3001/api/health"
    echo ""
    echo "📊 管理命令:"
    echo "   查看状态: pm2 status"
    echo "   查看日志: pm2 logs v2board-api"
    echo "   停止服务: pm2 stop v2board-api"
    echo "   重启服务: pm2 restart v2board-api"
    echo "   删除进程: pm2 delete v2board-api"
    echo ""
    echo "💡 提示: PM2 已接管进程管理，服务将在后台运行"
    echo "   即使关闭终端，服务也会继续运行"
    echo ""
    
    # 显示当前状态
    pm2 status
else
    echo "❌ API 服务器启动失败"
    echo "查看错误日志: pm2 logs v2board-api --err"
    exit 1
fi

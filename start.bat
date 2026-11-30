@echo off
chcp 65001 >nul

echo 🚀 启动 V2Board Frontend 项目...

REM 检查Node.js是否安装
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 Node.js，请先安装 Node.js
    pause
    exit /b 1
)

REM 检查npm是否安装
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到 npm，请先安装 npm
    pause
    exit /b 1
)

REM 检查依赖是否安装
if not exist "node_modules" (
    echo 📦 安装依赖...
    npm install
)

REM 检查API服务器配置文件
if not exist "server\config.json" (
    echo ⚠️  警告: 未找到 server\config.json，将使用默认配置
)

if not exist "server\clients.json" (
    echo ⚠️  警告: 未找到 server\clients.json，将使用默认配置
)

REM 设置环境变量
set NODE_ENV=production
set API_PORT=3001

echo 📡 启动API服务器 (端口: 3001)...
echo 🌐 启动前端应用 (端口: 5173)...
echo.
echo 🔗 访问地址:
echo    前端应用: http://localhost:5173
echo    API接口: http://localhost:3001/api/config
echo.
echo 按 Ctrl+C 停止服务
echo.

REM 启动服务
npm run start

pause

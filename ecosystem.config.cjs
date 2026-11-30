// PM2 配置文件
// 用于管理 V2Board API 服务器

module.exports = {
  apps: [
    {
      // 应用名称
      name: 'v2board-api',
      
      // 启动脚本
      script: './server/api-server.js',
      
      // Node.js 解释器参数
      node_args: '--max-old-space-size=512',
      
      // 环境变量
      env: {
        NODE_ENV: 'production',
        API_PORT: 3001
      },
      
      // 实例数量（建议单实例，避免端口冲突）
      instances: 1,
      
      // 执行模式
      exec_mode: 'fork',
      
      // 自动重启配置
      watch: false,  // 生产环境不建议开启文件监视
      autorestart: true,  // 进程崩溃自动重启
      max_restarts: 10,  // 最大重启次数
      min_uptime: '10s',  // 最小运行时间，防止频繁重启
      max_memory_restart: '500M',  // 超过500MB自动重启
      
      // 日志配置
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      log_file: './logs/api-combined.log',
      merge_logs: true,
      
      // 进程管理
      kill_timeout: 5000,  // 终止进程的超时时间
      wait_ready: true,  // 等待应用准备就绪
      listen_timeout: 10000,  // 监听超时时间
      
      // 崩溃重启延迟
      restart_delay: 4000,
      
      // Cron 重启（可选，每天凌晨4点重启）
      // cron_restart: '0 4 * * *',
      
      // 时间
      time: true
    }
  ]
};






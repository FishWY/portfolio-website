const app = require('./src/app');

// 设置端口
const PORT = process.env.PORT || 5001;

// 启动服务器
const server = app.listen(PORT, () => {
  console.log(`\n🚀 服务器启动成功！`);
  console.log(`📍 运行环境: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 服务器地址: http://localhost:${PORT}`);
  console.log(`📚 API文档: http://localhost:${PORT}/api`);
  console.log(`💚 健康检查: http://localhost:${PORT}/api/health`);
  console.log(`\n可用的API端点:`);
  console.log(`  🔐 认证相关: http://localhost:${PORT}/api/auth`);
  console.log(`  🖼️  作品管理: http://localhost:${PORT}/api/portfolio`);
  console.log(`  📧 联系表单: http://localhost:${PORT}/api/contact`);
  console.log(`\n按 Ctrl+C 停止服务器\n`);
});

// 处理服务器错误
server.on('error', (error) => {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof PORT === 'string' ? 'Pipe ' + PORT : 'Port ' + PORT;

  switch (error.code) {
    case 'EACCES':
      console.error(`❌ ${bind} 需要提升权限`);
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error(`❌ ${bind} 已被占用`);
      process.exit(1);
      break;
    default:
      throw error;
  }
});

// 优雅关闭
const gracefulShutdown = (signal) => {
  console.log(`\n收到 ${signal} 信号，正在优雅关闭服务器...`);
  
  server.close((err) => {
    if (err) {
      console.error('关闭服务器时出错:', err);
      process.exit(1);
    }
    
    console.log('✅ 服务器已优雅关闭');
    process.exit(0);
  });
  
  // 强制关闭超时
  setTimeout(() => {
    console.error('❌ 强制关闭服务器');
    process.exit(1);
  }, 10000);
};

// 监听关闭信号
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = server;
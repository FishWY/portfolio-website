const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// 导入路由
const authRoutes = require('./routes/auth');
const portfolioRoutes = require('./routes/portfolio');
const contactRoutes = require('./routes/contact');

// 创建Express应用
const app = express();

// 连接数据库
connectDB();

// 信任代理（用于获取真实IP）
app.set('trust proxy', 1);

// 安全中间件
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'", 'http://localhost:5001'],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"]
    }
  }
}));

// CORS配置
const corsOptions = {
  origin: function (origin, callback) {
    // 允许的域名列表
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173'
    ];
    
    // 在开发环境中允许所有来源
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }
    
    // 生产环境中检查来源
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('不被CORS策略允许'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

// 压缩响应
app.use(compression());

// 请求日志
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 解析请求体
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 管理后台页面
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '../admin-upload.html'));
});

// 根路径欢迎页面
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '欢迎访问摄影师作品集API服务器',
    version: '1.0.0',
    documentation: '/api',
    health: '/api/health',
    endpoints: {
      '认证相关': '/api/auth',
      '作品管理': '/api/portfolio',
      '联系表单': '/api/contact'
    },
    timestamp: new Date().toISOString()
  });
});

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/contact', contactRoutes);

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '服务器运行正常',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API信息端点
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: '摄影师作品集API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        profile: 'GET /api/auth/profile',
        updateProfile: 'PUT /api/auth/profile',
        changePassword: 'PUT /api/auth/password',
        logout: 'POST /api/auth/logout',
        verify: 'GET /api/auth/verify'
      },
      portfolio: {
        getAll: 'GET /api/portfolio',
        getOne: 'GET /api/portfolio/:id',
        create: 'POST /api/portfolio',
        update: 'PUT /api/portfolio/:id',
        delete: 'DELETE /api/portfolio/:id',
        like: 'POST /api/portfolio/:id/like',
        getUserPortfolios: 'GET /api/portfolio/my'
      },
      contact: {
        submit: 'POST /api/contact',
        getAll: 'GET /api/contact (Admin)',
        getOne: 'GET /api/contact/:id (Admin)',
        update: 'PUT /api/contact/:id (Admin)',
        reply: 'POST /api/contact/:id/reply (Admin)',
        delete: 'DELETE /api/contact/:id (Admin)',
        stats: 'GET /api/contact/stats (Admin)'
      }
    },
    documentation: 'https://github.com/your-repo/api-docs'
  });
});

// 处理未找到的路由
app.use(notFound);

// 全局错误处理
app.use(errorHandler);

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('收到SIGTERM信号，正在优雅关闭服务器...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('收到SIGINT信号，正在优雅关闭服务器...');
  process.exit(0);
});

// 处理未捕获的异常
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('未处理的Promise拒绝:', err);
  process.exit(1);
});

module.exports = app;
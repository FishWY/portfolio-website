const express = require('express');
const { body, query } = require('express-validator');
const {
  submitContact,
  getContacts,
  getContact,
  updateContactStatus,
  replyContact,
  deleteContact,
  getContactStats
} = require('../controllers/contactController');
const { authenticate, authorize } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// 提交联系表单验证规则
const submitContactValidation = [
  body('name')
    .isLength({ min: 1, max: 50 })
    .withMessage('姓名长度必须在1-50个字符之间')
    .trim()
    .escape(),
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('phone')
    .optional()
    .isLength({ max: 20 })
    .withMessage('电话号码长度不能超过20个字符')
    .trim(),
  body('subject')
    .isLength({ min: 1, max: 100 })
    .withMessage('主题长度必须在1-100个字符之间')
    .trim()
    .escape(),
  body('message')
    .isLength({ min: 10, max: 1000 })
    .withMessage('消息内容长度必须在10-1000个字符之间')
    .trim()
    .escape(),
  body('type')
    .optional()
    .isIn(['inquiry', 'booking', 'collaboration', 'feedback', 'other'])
    .withMessage('消息类型无效')
];

// 更新联系状态验证规则
const updateContactStatusValidation = [
  body('status')
    .optional()
    .isIn(['new', 'read', 'replied', 'archived'])
    .withMessage('状态值无效'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('优先级值无效'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('备注长度不能超过500个字符')
    .trim()
];

// 回复联系消息验证规则
const replyContactValidation = [
  body('replyMessage')
    .isLength({ min: 1, max: 2000 })
    .withMessage('回复消息长度必须在1-2000个字符之间')
    .trim()
];

// 查询参数验证规则
const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('页码必须是大于0的整数'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('每页数量必须在1-100之间'),
  query('status')
    .optional()
    .isIn(['all', 'new', 'read', 'replied', 'archived'])
    .withMessage('状态值无效'),
  query('type')
    .optional()
    .isIn(['all', 'inquiry', 'booking', 'collaboration', 'feedback', 'other'])
    .withMessage('消息类型无效'),
  query('priority')
    .optional()
    .isIn(['all', 'low', 'medium', 'high', 'urgent'])
    .withMessage('优先级值无效'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'status', 'priority', 'name', 'subject'])
    .withMessage('排序字段无效'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('排序方向必须是asc或desc')
];

// 限流中间件（简单实现）
const rateLimitMap = new Map();
const rateLimit = (req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15分钟
  const maxRequests = 5; // 最多5次请求
  
  if (!rateLimitMap.has(clientIP)) {
    rateLimitMap.set(clientIP, { count: 1, resetTime: now + windowMs });
    return next();
  }
  
  const clientData = rateLimitMap.get(clientIP);
  
  if (now > clientData.resetTime) {
    // 重置计数
    rateLimitMap.set(clientIP, { count: 1, resetTime: now + windowMs });
    return next();
  }
  
  if (clientData.count >= maxRequests) {
    return res.status(429).json({
      success: false,
      message: '请求过于频繁，请稍后再试'
    });
  }
  
  clientData.count++;
  next();
};

// @route   POST /api/contact
// @desc    提交联系表单
// @access  Public
router.post('/', 
  rateLimit,
  submitContactValidation, 
  handleValidationErrors, 
  submitContact
);

// 以下路由需要管理员权限

// @route   GET /api/contact
// @desc    获取所有联系消息
// @access  Private (仅管理员)
router.get('/', 
  authenticate, 
  authorize('admin'), 
  queryValidation, 
  handleValidationErrors, 
  getContacts
);

// @route   GET /api/contact/stats
// @desc    获取联系统计信息
// @access  Private (仅管理员)
router.get('/stats', 
  authenticate, 
  authorize('admin'), 
  getContactStats
);

// @route   GET /api/contact/:id
// @desc    获取单个联系消息详情
// @access  Private (仅管理员)
router.get('/:id', 
  authenticate, 
  authorize('admin'), 
  getContact
);

// @route   PUT /api/contact/:id
// @desc    更新联系消息状态
// @access  Private (仅管理员)
router.put('/:id', 
  authenticate, 
  authorize('admin'), 
  updateContactStatusValidation, 
  handleValidationErrors, 
  updateContactStatus
);

// @route   POST /api/contact/:id/reply
// @desc    回复联系消息
// @access  Private (仅管理员)
router.post('/:id/reply', 
  authenticate, 
  authorize('admin'), 
  replyContactValidation, 
  handleValidationErrors, 
  replyContact
);

// @route   DELETE /api/contact/:id
// @desc    删除联系消息
// @access  Private (仅管理员)
router.delete('/:id', 
  authenticate, 
  authorize('admin'), 
  deleteContact
);

// @route   POST /api/contact/:id/spam
// @desc    标记为垃圾邮件
// @access  Private (仅管理员)
router.post('/:id/spam', 
  authenticate, 
  authorize('admin'), 
  async (req, res, next) => {
    req.body = { isSpam: true, status: 'archived' };
    updateContactStatus(req, res, next);
  }
);

// @route   POST /api/contact/bulk/delete
// @desc    批量删除联系消息
// @access  Private (仅管理员)
router.post('/bulk/delete', 
  authenticate, 
  authorize('admin'),
  body('ids')
    .isArray({ min: 1 })
    .withMessage('必须提供至少一个ID')
    .custom((ids) => {
      if (!ids.every(id => typeof id === 'string' && id.length === 24)) {
        throw new Error('所有ID必须是有效的MongoDB ObjectId');
      }
      return true;
    }),
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const { ids } = req.body;
      const Contact = require('../models/Contact');
      
      const result = await Contact.deleteMany({ _id: { $in: ids } });
      
      res.json({
        success: true,
        message: `成功删除 ${result.deletedCount} 条联系消息`,
        data: { deletedCount: result.deletedCount }
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
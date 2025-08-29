const express = require('express');
const { body, query } = require('express-validator');
const {
  getPortfolios,
  getPortfolio,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  getUserPortfolios,
  likePortfolio
} = require('../controllers/portfolioController');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const { uploadMultiple } = require('../middleware/upload');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// 创建作品验证规则
const createPortfolioValidation = [
  body('title')
    .isLength({ min: 1, max: 100 })
    .withMessage('标题长度必须在1-100个字符之间')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('描述长度不能超过500个字符')
    .trim(),
  body('type')
    .isIn(['photo', 'video'])
    .withMessage('作品类型必须是photo或video'),
  body('category')
    .isIn(['portrait', 'landscape', 'commercial', 'wedding', 'street', 'nature', 'fashion', 'other'])
    .withMessage('作品分类无效'),
  body('tags')
    .optional()
    .isString()
    .withMessage('标签必须是字符串'),
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('发布状态必须是布尔值'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('精选状态必须是布尔值')
];

// 更新作品验证规则
const updatePortfolioValidation = [
  body('title')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('标题长度必须在1-100个字符之间')
    .trim(),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('描述长度不能超过500个字符')
    .trim(),
  body('category')
    .optional()
    .isIn(['portrait', 'landscape', 'commercial', 'wedding', 'street', 'nature', 'fashion', 'other'])
    .withMessage('作品分类无效'),
  body('tags')
    .optional()
    .isString()
    .withMessage('标签必须是字符串'),
  body('isPublished')
    .optional()
    .isBoolean()
    .withMessage('发布状态必须是布尔值'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .withMessage('精选状态必须是布尔值')
];

// 查询参数验证规则
const queryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('页码必须是大于0的整数'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('每页数量必须在1-50之间'),
  query('category')
    .optional()
    .isIn(['all', 'portrait', 'landscape', 'commercial', 'wedding', 'street', 'nature', 'fashion', 'other'])
    .withMessage('作品分类无效'),
  query('type')
    .optional()
    .isIn(['all', 'photo', 'video'])
    .withMessage('作品类型无效'),
  query('featured')
    .optional()
    .isBoolean()
    .withMessage('精选状态必须是布尔值'),
  query('sortBy')
    .optional()
    .isIn(['createdAt', 'publishedAt', 'views', 'likes', 'title'])
    .withMessage('排序字段无效'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('排序方向必须是asc或desc')
];

// @route   GET /api/portfolio
// @desc    获取所有公开作品
// @access  Public
router.get('/', queryValidation, handleValidationErrors, optionalAuth, getPortfolios);

// @route   GET /api/portfolio/my
// @desc    获取当前用户的作品列表
// @access  Private
router.get('/my', authenticate, queryValidation, handleValidationErrors, getUserPortfolios);

// @route   GET /api/portfolio/:id
// @desc    获取单个作品详情
// @access  Public (但未发布的作品需要认证)
router.get('/:id', optionalAuth, getPortfolio);

// @route   POST /api/portfolio
// @desc    创建新作品
// @access  Private
router.post('/', 
  authenticate,
  uploadMultiple('files', 5), // 最多上传5个文件
  createPortfolioValidation,
  handleValidationErrors,
  createPortfolio
);

// @route   PUT /api/portfolio/:id
// @desc    更新作品信息
// @access  Private (作者或管理员)
router.put('/:id',
  authenticate,
  updatePortfolioValidation,
  handleValidationErrors,
  updatePortfolio
);

// @route   DELETE /api/portfolio/:id
// @desc    删除作品
// @access  Private (作者或管理员)
router.delete('/:id', authenticate, deletePortfolio);

// @route   POST /api/portfolio/:id/like
// @desc    点赞作品
// @access  Public
router.post('/:id/like', likePortfolio);

// 管理员专用路由
// @route   PUT /api/portfolio/:id/feature
// @desc    设置/取消精选作品
// @access  Private (仅管理员)
router.put('/:id/feature',
  authenticate,
  authorize('admin'),
  body('isFeatured').isBoolean().withMessage('精选状态必须是布尔值'),
  handleValidationErrors,
  async (req, res, next) => {
    req.body = { isFeatured: req.body.isFeatured };
    updatePortfolio(req, res, next);
  }
);

// @route   PUT /api/portfolio/:id/publish
// @desc    发布/取消发布作品
// @access  Private (仅管理员)
router.put('/:id/publish',
  authenticate,
  authorize('admin'),
  body('isPublished').isBoolean().withMessage('发布状态必须是布尔值'),
  handleValidationErrors,
  async (req, res, next) => {
    req.body = { isPublished: req.body.isPublished };
    updatePortfolio(req, res, next);
  }
);

module.exports = router;
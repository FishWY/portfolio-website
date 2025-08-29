const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
  verifyToken
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { handleValidationErrors } = require('../middleware/errorHandler');

const router = express.Router();

// 用户注册验证规则
const registerValidation = [
  body('username')
    .isLength({ min: 3, max: 30 })
    .withMessage('用户名长度必须在3-30个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码长度至少6个字符')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('密码必须包含至少一个小写字母、一个大写字母和一个数字'),
  body('profile.name')
    .optional()
    .isLength({ max: 50 })
    .withMessage('姓名长度不能超过50个字符'),
  body('profile.bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('个人简介长度不能超过500个字符')
];

// 用户登录验证规则
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空')
];

// 更新资料验证规则
const updateProfileValidation = [
  body('username')
    .optional()
    .isLength({ min: 3, max: 30 })
    .withMessage('用户名长度必须在3-30个字符之间')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('用户名只能包含字母、数字和下划线'),
  body('profile.name')
    .optional()
    .isLength({ max: 50 })
    .withMessage('姓名长度不能超过50个字符'),
  body('profile.bio')
    .optional()
    .isLength({ max: 500 })
    .withMessage('个人简介长度不能超过500个字符'),
  body('profile.phone')
    .optional()
    .isMobilePhone('zh-CN')
    .withMessage('请输入有效的手机号码'),
  body('profile.website')
    .optional()
    .isURL()
    .withMessage('请输入有效的网站地址'),
  body('profile.social.instagram')
    .optional()
    .matches(/^[a-zA-Z0-9_.]+$/)
    .withMessage('Instagram用户名格式不正确'),
  body('profile.social.twitter')
    .optional()
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Twitter用户名格式不正确'),
  body('profile.social.facebook')
    .optional()
    .matches(/^[a-zA-Z0-9.]+$/)
    .withMessage('Facebook用户名格式不正确')
];

// 修改密码验证规则
const changePasswordValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('当前密码不能为空'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('新密码长度至少6个字符')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('新密码必须包含至少一个小写字母、一个大写字母和一个数字'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('确认密码与新密码不匹配');
      }
      return true;
    })
];

// @route   POST /api/auth/register
// @desc    用户注册
// @access  Public
router.post('/register', registerValidation, handleValidationErrors, register);

// @route   POST /api/auth/login
// @desc    用户登录
// @access  Public
router.post('/login', loginValidation, handleValidationErrors, login);

// @route   GET /api/auth/profile
// @desc    获取当前用户信息
// @access  Private
router.get('/profile', authenticate, getProfile);

// @route   PUT /api/auth/profile
// @desc    更新用户资料
// @access  Private
router.put('/profile', authenticate, updateProfileValidation, handleValidationErrors, updateProfile);

// @route   PUT /api/auth/password
// @desc    修改密码
// @access  Private
router.put('/password', authenticate, changePasswordValidation, handleValidationErrors, changePassword);

// @route   POST /api/auth/logout
// @desc    用户注销
// @access  Private
router.post('/logout', authenticate, logout);

// @route   GET /api/auth/verify
// @desc    验证token有效性
// @access  Private
router.get('/verify', authenticate, verifyToken);

module.exports = router;
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { asyncHandler, createError, successResponse } = require('../middleware/errorHandler');
const { validationResult } = require('express-validator');

// 用户注册
const register = asyncHandler(async (req, res, next) => {
  const { username, email, password, profile } = req.body;

  // 检查用户是否已存在
  const existingUser = await User.findOne({
    $or: [{ email }, { username }]
  });

  if (existingUser) {
    return next(createError('用户名或邮箱已存在', 400));
  }

  // 创建新用户
  const user = await User.create({
    username,
    email,
    password,
    profile: profile || {}
  });

  // 生成JWT token
  const token = generateToken(user._id);

  // 更新最后登录时间
  user.lastLoginAt = new Date();
  await user.save();

  // 返回用户信息（不包含密码）
  const userResponse = {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profile: user.profile,
    isActive: user.isActive,
    createdAt: user.createdAt
  };

  res.status(201).json({
    success: true,
    message: '注册成功',
    data: {
      user: userResponse,
      token
    }
  });
});

// 用户登录
const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // 查找用户（包含密码字段）
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(createError('邮箱或密码错误', 401));
  }

  // 检查账户是否激活
  if (!user.isActive) {
    return next(createError('账户已被禁用，请联系管理员', 401));
  }

  // 验证密码
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return next(createError('邮箱或密码错误', 401));
  }

  // 生成JWT token
  const token = generateToken(user._id);

  // 更新最后登录时间
  user.lastLoginAt = new Date();
  await user.save();

  // 返回用户信息（不包含密码）
  const userResponse = {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profile: user.profile,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt
  };

  successResponse(res, {
    user: userResponse,
    token
  }, '登录成功');
});

// 获取当前用户信息
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  successResponse(res, {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profile: user.profile,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt
    }
  }, '获取用户信息成功');
});

// 更新用户资料
const updateProfile = asyncHandler(async (req, res, next) => {
  const { username, profile } = req.body;
  const userId = req.user.id;

  // 检查用户名是否已被其他用户使用
  if (username) {
    const existingUser = await User.findOne({
      username,
      _id: { $ne: userId }
    });

    if (existingUser) {
      return next(createError('用户名已存在', 400));
    }
  }

  // 更新用户信息
  const updateData = {};
  if (username) updateData.username = username;
  if (profile) updateData.profile = { ...req.user.profile, ...profile };

  const user = await User.findByIdAndUpdate(
    userId,
    updateData,
    { new: true, runValidators: true }
  );

  successResponse(res, {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      profile: user.profile,
      isActive: user.isActive
    }
  }, '资料更新成功');
});

// 修改密码
const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  // 获取用户（包含密码）
  const user = await User.findById(userId).select('+password');

  // 验证当前密码
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);

  if (!isCurrentPasswordValid) {
    return next(createError('当前密码错误', 400));
  }

  // 更新密码
  user.password = newPassword;
  await user.save();

  successResponse(res, null, '密码修改成功');
});

// 注销登录（客户端处理token删除）
const logout = asyncHandler(async (req, res) => {
  successResponse(res, null, '注销成功');
});

// 验证token有效性
const verifyToken = asyncHandler(async (req, res) => {
  // 如果能到达这里，说明token有效（通过auth中间件验证）
  successResponse(res, {
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      profile: req.user.profile,
      isActive: req.user.isActive
    }
  }, 'Token有效');
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
  verifyToken
};
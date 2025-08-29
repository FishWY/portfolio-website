const Portfolio = require('../models/Portfolio');
const { asyncHandler, createError, successResponse, paginatedResponse } = require('../middleware/errorHandler');
const { deleteFile } = require('../middleware/upload');
const path = require('path');

// 获取所有作品（公开访问）
const getPortfolios = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    type,
    featured,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // 构建查询条件
  const query = { isPublished: true };
  
  if (category && category !== 'all') {
    query.category = category;
  }
  
  if (type && type !== 'all') {
    query.type = type;
  }
  
  if (featured === 'true') {
    query.isFeatured = true;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  // 排序选项
  const sortOptions = {};
  if (sortBy === 'views') {
    sortOptions.views = sortOrder === 'asc' ? 1 : -1;
  } else if (sortBy === 'likes') {
    sortOptions.likes = sortOrder === 'asc' ? 1 : -1;
  } else if (sortBy === 'publishedAt') {
    sortOptions.publishedAt = sortOrder === 'asc' ? 1 : -1;
  } else {
    sortOptions.createdAt = sortOrder === 'asc' ? 1 : -1;
  }

  // 如果有featured作品，优先显示
  if (featured !== 'true') {
    sortOptions.isFeatured = -1;
    sortOptions.sortOrder = -1;
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [portfolios, totalItems] = await Promise.all([
    Portfolio.find(query)
      .populate('author', 'username profile.name')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Portfolio.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalItems / limitNum);

  paginatedResponse(res, portfolios, {
    page: pageNum,
    limit: limitNum,
    totalPages,
    totalItems
  });
});

// 获取单个作品详情
const getPortfolio = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const portfolio = await Portfolio.findById(id)
    .populate('author', 'username profile.name profile.bio')
    .lean();

  if (!portfolio) {
    return next(createError('作品不存在', 404));
  }

  // 如果作品未发布，只有作者和管理员可以查看
  if (!portfolio.isPublished && (!req.user || (req.user.id !== portfolio.author._id.toString() && req.user.role !== 'admin'))) {
    return next(createError('作品不存在', 404));
  }

  // 增加浏览量（如果不是作者本人）
  if (!req.user || req.user.id !== portfolio.author._id.toString()) {
    await Portfolio.findByIdAndUpdate(id, { $inc: { views: 1 } });
    portfolio.views += 1;
  }

  successResponse(res, portfolio, '获取作品详情成功');
});

// 创建新作品（需要认证）
const createPortfolio = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    type,
    category,
    tags,
    location,
    cameraInfo,
    isPublished = false,
    isFeatured = false
  } = req.body;

  // 处理上传的文件（可选）
  let files = null;
  let metadata = null;
  
  if (req.files && req.files.length > 0) {
    files = {
      original: req.files[0].filename,
      thumbnail: req.files[0].filename // 暂时使用原图作为缩略图，后续可以添加图片处理
    };

    // 获取文件元数据
    metadata = {
      fileSize: req.files[0].size,
      format: req.files[0].mimetype,
      dimensions: {
        width: 0, // 需要图片处理库来获取
        height: 0
      }
    };
  }

  const portfolio = await Portfolio.create({
    title,
    description,
    type,
    category,
    files,
    metadata,
    tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
    location: location || undefined,
    cameraInfo: cameraInfo ? (typeof cameraInfo === 'string' ? JSON.parse(cameraInfo) : cameraInfo) : undefined,
    isPublished,
    isFeatured: req.user.role === 'admin' ? isFeatured : false,
    author: req.user.id
  });

  const populatedPortfolio = await Portfolio.findById(portfolio._id)
    .populate('author', 'username profile.name');

  successResponse(res, populatedPortfolio, '作品创建成功', 201);
});

// 更新作品（需要认证且为作者或管理员）
const updatePortfolio = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const {
    title,
    description,
    category,
    tags,
    location,
    camera,
    isPublished,
    isFeatured
  } = req.body;

  const portfolio = await Portfolio.findById(id);

  if (!portfolio) {
    return next(createError('作品不存在', 404));
  }

  // 检查权限
  if (portfolio.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(createError('无权限修改此作品', 403));
  }

  // 构建更新数据
  const updateData = {};
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (category !== undefined) updateData.category = category;
  if (tags !== undefined) updateData.tags = tags.split(',').map(tag => tag.trim());
  if (location !== undefined) updateData.location = JSON.parse(location);
  if (camera !== undefined) updateData.camera = JSON.parse(camera);
  if (isPublished !== undefined) updateData.isPublished = isPublished;
  
  // 只有管理员可以设置精选
  if (isFeatured !== undefined && req.user.role === 'admin') {
    updateData.isFeatured = isFeatured;
  }

  const updatedPortfolio = await Portfolio.findByIdAndUpdate(
    id,
    updateData,
    { new: true, runValidators: true }
  ).populate('author', 'username profile.name');

  successResponse(res, updatedPortfolio, '作品更新成功');
});

// 删除作品（需要认证且为作者或管理员）
const deletePortfolio = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const portfolio = await Portfolio.findById(id);

  if (!portfolio) {
    return next(createError('作品不存在', 404));
  }

  // 检查权限
  if (portfolio.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(createError('无权限删除此作品', 403));
  }

  // 删除相关文件
  try {
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (portfolio.files.original) {
      await deleteFile(path.join(uploadsDir, 'images', portfolio.files.original));
    }
    if (portfolio.files.thumbnail && portfolio.files.thumbnail !== portfolio.files.original) {
      await deleteFile(path.join(uploadsDir, 'images', portfolio.files.thumbnail));
    }
    if (portfolio.files.medium) {
      await deleteFile(path.join(uploadsDir, 'images', portfolio.files.medium));
    }
  } catch (error) {
    console.error('删除文件时出错:', error);
  }

  await Portfolio.findByIdAndDelete(id);

  successResponse(res, null, '作品删除成功');
});

// 获取用户的作品列表（需要认证）
const getUserPortfolios = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    type,
    published,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  const query = { author: req.user.id };
  
  if (category && category !== 'all') {
    query.category = category;
  }
  
  if (type && type !== 'all') {
    query.type = type;
  }
  
  if (published !== undefined) {
    query.isPublished = published === 'true';
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [portfolios, totalItems] = await Promise.all([
    Portfolio.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Portfolio.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalItems / limitNum);

  paginatedResponse(res, portfolios, {
    page: pageNum,
    limit: limitNum,
    totalPages,
    totalItems
  });
});

// 点赞作品
const likePortfolio = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const portfolio = await Portfolio.findById(id);

  if (!portfolio) {
    return next(createError('作品不存在', 404));
  }

  if (!portfolio.isPublished) {
    return next(createError('作品不存在', 404));
  }

  // 增加点赞数
  portfolio.likes += 1;
  await portfolio.save();

  successResponse(res, { likes: portfolio.likes }, '点赞成功');
});

module.exports = {
  getPortfolios,
  getPortfolio,
  createPortfolio,
  updatePortfolio,
  deletePortfolio,
  getUserPortfolios,
  likePortfolio
};
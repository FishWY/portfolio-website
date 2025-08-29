const Contact = require('../models/Contact');
const { asyncHandler, createError, successResponse, paginatedResponse } = require('../middleware/errorHandler');
const nodemailer = require('nodemailer');

// 创建邮件传输器
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_PORT == 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

// 提交联系表单（公开访问）
const submitContact = asyncHandler(async (req, res, next) => {
  const {
    name,
    email,
    phone,
    subject,
    message,
    type = 'inquiry'
  } = req.body;

  // 获取客户端信息
  const ipAddress = req.ip || req.connection.remoteAddress;
  const userAgent = req.get('User-Agent');

  // 简单的垃圾邮件检测
  const isSpam = detectSpam(message, email);

  // 创建联系记录
  const contact = await Contact.create({
    name,
    email,
    phone,
    subject,
    message,
    type,
    ipAddress,
    userAgent,
    isSpam
  });

  // 如果不是垃圾邮件，发送邮件通知
  if (!isSpam) {
    try {
      await sendNotificationEmail(contact);
      await sendAutoReplyEmail(contact);
    } catch (error) {
      console.error('发送邮件失败:', error);
      // 邮件发送失败不影响表单提交成功
    }
  }

  successResponse(res, {
    id: contact._id,
    message: isSpam ? '消息已提交，正在审核中' : '消息已提交，我们会尽快回复您'
  }, '提交成功', 201);
});

// 获取所有联系消息（需要管理员权限）
const getContacts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    status,
    type,
    priority,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = req.query;

  // 构建查询条件
  const query = { isSpam: false };
  
  if (status && status !== 'all') {
    query.status = status;
  }
  
  if (type && type !== 'all') {
    query.type = type;
  }
  
  if (priority && priority !== 'all') {
    query.priority = priority;
  }
  
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { subject: { $regex: search, $options: 'i' } },
      { message: { $regex: search, $options: 'i' } }
    ];
  }

  const sortOptions = {};
  sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const [contacts, totalItems] = await Promise.all([
    Contact.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Contact.countDocuments(query)
  ]);

  const totalPages = Math.ceil(totalItems / limitNum);

  paginatedResponse(res, contacts, {
    page: pageNum,
    limit: limitNum,
    totalPages,
    totalItems
  });
});

// 获取单个联系消息详情（需要管理员权限）
const getContact = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const contact = await Contact.findById(id);

  if (!contact) {
    return next(createError('联系消息不存在', 404));
  }

  // 标记为已读
  if (contact.status === 'new') {
    contact.status = 'read';
    await contact.save();
  }

  successResponse(res, contact, '获取联系消息成功');
});

// 更新联系消息状态（需要管理员权限）
const updateContactStatus = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { status, priority, notes } = req.body;

  const contact = await Contact.findById(id);

  if (!contact) {
    return next(createError('联系消息不存在', 404));
  }

  // 更新字段
  if (status) contact.status = status;
  if (priority) contact.priority = priority;
  if (notes !== undefined) contact.notes = notes;

  await contact.save();

  successResponse(res, contact, '状态更新成功');
});

// 回复联系消息（需要管理员权限）
const replyContact = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { replyMessage } = req.body;

  const contact = await Contact.findById(id);

  if (!contact) {
    return next(createError('联系消息不存在', 404));
  }

  // 发送回复邮件
  try {
    await sendReplyEmail(contact, replyMessage);
    
    // 更新联系记录
    contact.status = 'replied';
    contact.replyMessage = replyMessage;
    await contact.save();
    
    successResponse(res, contact, '回复发送成功');
  } catch (error) {
    console.error('发送回复邮件失败:', error);
    return next(createError('发送回复失败，请稍后重试', 500));
  }
});

// 删除联系消息（需要管理员权限）
const deleteContact = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const contact = await Contact.findById(id);

  if (!contact) {
    return next(createError('联系消息不存在', 404));
  }

  await Contact.findByIdAndDelete(id);

  successResponse(res, null, '联系消息删除成功');
});

// 获取联系统计信息（需要管理员权限）
const getContactStats = asyncHandler(async (req, res) => {
  const [totalContacts, newContacts, repliedContacts, spamContacts] = await Promise.all([
    Contact.countDocuments({ isSpam: false }),
    Contact.countDocuments({ status: 'new', isSpam: false }),
    Contact.countDocuments({ status: 'replied', isSpam: false }),
    Contact.countDocuments({ isSpam: true })
  ]);

  // 获取最近7天的联系趋势
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentContacts = await Contact.aggregate([
    {
      $match: {
        createdAt: { $gte: sevenDaysAgo },
        isSpam: false
      }
    },
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
        },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const stats = {
    totalContacts,
    newContacts,
    repliedContacts,
    spamContacts,
    recentTrend: recentContacts
  };

  successResponse(res, stats, '获取统计信息成功');
});

// 垃圾邮件检测
const detectSpam = (message, email) => {
  const spamKeywords = ['viagra', 'casino', 'lottery', 'winner', 'congratulations', 'urgent', 'act now'];
  const messageText = message.toLowerCase();
  
  // 检查垃圾关键词
  const hasSpamKeywords = spamKeywords.some(keyword => messageText.includes(keyword));
  
  // 检查过多链接
  const linkCount = (messageText.match(/http/g) || []).length;
  const hasExcessiveLinks = linkCount > 3;
  
  // 检查可疑邮箱域名
  const suspiciousDomains = ['tempmail.com', '10minutemail.com', 'guerrillamail.com'];
  const hasSuspiciousDomain = suspiciousDomains.some(domain => email.includes(domain));
  
  return hasSpamKeywords || hasExcessiveLinks || hasSuspiciousDomain;
};

// 发送通知邮件给管理员
const sendNotificationEmail = async (contact) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: process.env.ADMIN_EMAIL,
    subject: `新的联系消息: ${contact.subject}`,
    html: `
      <h2>新的联系消息</h2>
      <p><strong>姓名:</strong> ${contact.name}</p>
      <p><strong>邮箱:</strong> ${contact.email}</p>
      <p><strong>电话:</strong> ${contact.phone || '未提供'}</p>
      <p><strong>主题:</strong> ${contact.subject}</p>
      <p><strong>类型:</strong> ${contact.type}</p>
      <p><strong>消息:</strong></p>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
        ${contact.message.replace(/\n/g, '<br>')}
      </div>
      <p><strong>提交时间:</strong> ${contact.createdAt.toLocaleString('zh-CN')}</p>
      <p><strong>IP地址:</strong> ${contact.ipAddress}</p>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

// 发送自动回复邮件
const sendAutoReplyEmail = async (contact) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: contact.email,
    subject: '感谢您的联系 - 我们已收到您的消息',
    html: `
      <h2>感谢您的联系</h2>
      <p>亲爱的 ${contact.name}，</p>
      <p>我们已经收到您的消息，会在24小时内回复您。</p>
      <p><strong>您的消息详情:</strong></p>
      <ul>
        <li><strong>主题:</strong> ${contact.subject}</li>
        <li><strong>提交时间:</strong> ${contact.createdAt.toLocaleString('zh-CN')}</li>
      </ul>
      <p>如有紧急事务，请直接致电联系我们。</p>
      <p>谢谢！</p>
      <p>摄影工作室团队</p>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

// 发送回复邮件
const sendReplyEmail = async (contact, replyMessage) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: contact.email,
    subject: `回复: ${contact.subject}`,
    html: `
      <h2>回复您的咨询</h2>
      <p>亲爱的 ${contact.name}，</p>
      <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #007bff; margin: 20px 0;">
        ${replyMessage.replace(/\n/g, '<br>')}
      </div>
      <hr>
      <p><strong>您的原始消息:</strong></p>
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px;">
        <p><strong>主题:</strong> ${contact.subject}</p>
        <p><strong>消息:</strong></p>
        <p>${contact.message.replace(/\n/g, '<br>')}</p>
        <p><strong>提交时间:</strong> ${contact.createdAt.toLocaleString('zh-CN')}</p>
      </div>
      <p>如有其他问题，请随时联系我们。</p>
      <p>谢谢！</p>
      <p>摄影工作室团队</p>
    `
  };
  
  await transporter.sendMail(mailOptions);
};

module.exports = {
  submitContact,
  getContacts,
  getContact,
  updateContactStatus,
  replyContact,
  deleteContact,
  getContactStats
};
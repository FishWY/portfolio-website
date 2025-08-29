const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, '姓名是必需的'],
    trim: true,
    maxlength: [50, '姓名不能超过50个字符']
  },
  email: {
    type: String,
    required: [true, '邮箱是必需的'],
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, '请输入有效的邮箱地址']
  },
  phone: {
    type: String,
    trim: true,
    maxlength: [20, '电话号码不能超过20个字符']
  },
  subject: {
    type: String,
    required: [true, '主题是必需的'],
    trim: true,
    maxlength: [100, '主题不能超过100个字符']
  },
  message: {
    type: String,
    required: [true, '消息内容是必需的'],
    trim: true,
    maxlength: [1000, '消息内容不能超过1000个字符']
  },
  type: {
    type: String,
    enum: ['inquiry', 'booking', 'collaboration', 'feedback', 'other'],
    default: 'inquiry'
  },
  status: {
    type: String,
    enum: ['new', 'read', 'replied', 'archived'],
    default: 'new'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  source: {
    type: String,
    enum: ['website', 'social_media', 'referral', 'other'],
    default: 'website'
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String
  },
  isSpam: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  repliedAt: {
    type: Date
  },
  replyMessage: {
    type: String,
    maxlength: [2000, '回复消息不能超过2000个字符']
  },
  notes: {
    type: String,
    maxlength: [500, '备注不能超过500个字符']
  }
}, {
  timestamps: true
});

// 索引优化
contactSchema.index({ status: 1, createdAt: -1 });
contactSchema.index({ email: 1 });
contactSchema.index({ type: 1, priority: 1 });
contactSchema.index({ isSpam: 1 });

// 标记为已读时设置读取时间
contactSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'read' && !this.readAt) {
    this.readAt = new Date();
  }
  
  if (this.isModified('status') && this.status === 'replied' && !this.repliedAt) {
    this.repliedAt = new Date();
  }
  
  next();
});

// 虚拟字段：获取联系人全名和邮箱组合
contactSchema.virtual('contactInfo').get(function() {
  return `${this.name} <${this.email}>`;
});

// 虚拟字段：判断是否为新消息
contactSchema.virtual('isNew').get(function() {
  return this.status === 'new';
});

// 虚拟字段：计算消息年龄（小时）
contactSchema.virtual('ageInHours').get(function() {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60));
});

// 静态方法：获取未读消息数量
contactSchema.statics.getUnreadCount = function() {
  return this.countDocuments({ status: 'new', isSpam: false });
};

// 静态方法：标记垃圾邮件
contactSchema.statics.markAsSpam = function(id) {
  return this.findByIdAndUpdate(id, { isSpam: true, status: 'archived' }, { new: true });
};

// 确保虚拟字段被序列化
contactSchema.set('toJSON', { virtuals: true });
contactSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Contact', contactSchema);
const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, '作品标题是必需的'],
    trim: true,
    maxlength: [100, '标题不能超过100个字符']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, '描述不能超过500个字符']
  },
  type: {
    type: String,
    required: [true, '作品类型是必需的'],
    enum: ['photo', 'video'],
    default: 'photo'
  },
  category: {
    type: String,
    required: [true, '作品分类是必需的'],
    enum: ['portrait', 'landscape', 'commercial', 'wedding', 'street', 'nature', 'fashion', 'other'],
    default: 'other'
  },
  files: {
    original: {
      type: String
    },
    thumbnail: {
      type: String
    },
    medium: {
      type: String // 中等尺寸图片（可选）
    }
  },
  metadata: {
    fileSize: {
      type: Number // 文件大小（字节）
    },
    dimensions: {
      width: Number,
      height: Number
    },
    format: {
      type: String
    },
    duration: {
      type: Number // 视频时长（秒）
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  location: {
    name: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  camera: {
    make: String,
    model: String,
    lens: String,
    settings: {
      iso: Number,
      aperture: String,
      shutterSpeed: String,
      focalLength: String
    }
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  views: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publishedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// 索引优化
portfolioSchema.index({ type: 1, category: 1, isPublished: 1 });
portfolioSchema.index({ author: 1, createdAt: -1 });
portfolioSchema.index({ tags: 1 });
portfolioSchema.index({ isFeatured: 1, sortOrder: 1 });

// 发布作品时设置发布时间
portfolioSchema.pre('save', function(next) {
  if (this.isModified('isPublished') && this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

// 虚拟字段：获取文件URL
portfolioSchema.virtual('urls').get(function() {
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  return {
    original: `${baseUrl}/uploads/${this.files.original}`,
    thumbnail: `${baseUrl}/uploads/${this.files.thumbnail}`,
    medium: this.files.medium ? `${baseUrl}/uploads/${this.files.medium}` : null
  };
});

// 确保虚拟字段被序列化
portfolioSchema.set('toJSON', { virtuals: true });
portfolioSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
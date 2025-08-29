const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config();

// 连接数据库
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ 数据库连接成功');
    return createAdmin();
  })
  .then(() => {
    console.log('✅ 管理员用户创建完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ 错误:', error);
    process.exit(1);
  });

async function createAdmin() {
  try {
    // 检查是否已存在管理员用户
    const existingAdmin = await User.findOne({ email: 'admin@example.com' });
    if (existingAdmin) {
      console.log('ℹ️ 管理员用户已存在');
      return;
    }

    // 创建管理员用户
    const admin = new User({
      username: 'admin',
      email: 'admin@example.com',
      password: 'Admin123456',
      role: 'admin',
      profile: {
        firstName: '管理员',
        lastName: '用户',
        bio: '系统管理员账户'
      }
    });

    await admin.save();
    console.log('✅ 管理员用户创建成功');
    console.log('📧 邮箱: admin@example.com');
    console.log('🔑 密码: Admin123456');
    console.log('👤 角色: admin');
  } catch (error) {
    console.error('❌ 创建管理员用户失败:', error.message);
    throw error;
  }
}
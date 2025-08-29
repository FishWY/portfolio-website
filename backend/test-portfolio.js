const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// API基础URL
const BASE_URL = 'http://localhost:5001/api';

// 测试用户数据
const testUser = {
  username: 'photographer',
  email: 'photographer@example.com',
  password: 'Photo123456',
  profile: {
    name: '专业摄影师',
    bio: '专注于人像和风景摄影'
  }
};

// 测试作品数据
const testPortfolio = {
  title: '夕阳下的城市',
  description: '这是一张在黄昏时分拍摄的城市天际线照片，展现了都市的繁华与宁静。',
  type: 'photo',
  category: 'landscape',
  tags: '城市,夕阳,天际线,黄昏',
  location: '上海外滩',
  cameraInfo: {
    camera: 'Canon EOS R5',
    lens: 'RF 24-70mm f/2.8L IS USM',
    settings: {
      aperture: 'f/8',
      shutterSpeed: '1/125s',
      iso: 200,
      focalLength: '35mm'
    }
  },
  published: true,
  featured: false,
  isPublished: true
};

// 存储认证token
let authToken = '';
let portfolioId = '';

// HTTP客户端配置
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Accept': 'application/json'
  },
  httpAgent: false,
  httpsAgent: false
});

// 请求拦截器 - 添加认证token
api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('❌ API请求失败:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// 创建测试图片文件
function createTestImage() {
  const testImagePath = path.join(__dirname, 'test-image.txt');
  const testImageContent = 'This is a test image file for portfolio upload testing.';
  
  try {
    fs.writeFileSync(testImagePath, testImageContent);
    console.log('📁 创建测试文件:', testImagePath);
    return testImagePath;
  } catch (error) {
    console.error('❌ 创建测试文件失败:', error.message);
    return null;
  }
}

// 清理测试文件
function cleanupTestFiles() {
  const testImagePath = path.join(__dirname, 'test-image.txt');
  try {
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
      console.log('🗑️ 清理测试文件完成');
    }
  } catch (error) {
    console.error('⚠️ 清理测试文件失败:', error.message);
  }
}

// 测试函数
const portfolioTests = {
  // 用户登录
  async login() {
    console.log('\n🔍 用户登录...');
    try {
      // 先尝试注册
      try {
        await api.post('/auth/register', testUser);
        console.log('✅ 用户注册成功');
      } catch (error) {
        if (error.response?.status === 400) {
          console.log('ℹ️ 用户已存在，直接登录');
        } else {
          throw error;
        }
      }
      
      // 登录获取token
      const response = await api.post('/auth/login', {
        email: testUser.email,
        password: testUser.password
      });
      
      authToken = response.data.data.token;
      console.log('✅ 登录成功，获取到token');
      return true;
    } catch (error) {
      console.error('❌ 登录失败');
      return false;
    }
  },

  // 测试创建作品（不含文件）
  async testCreatePortfolioWithoutFile() {
    console.log('\n🔍 测试创建作品（不含文件）...');
    try {
      const response = await api.post('/portfolio', testPortfolio);
      portfolioId = response.data.data._id;
      console.log('✅ 作品创建成功，ID:', portfolioId);
      console.log('📝 作品标题:', response.data.data.title);
      return true;
    } catch (error) {
      console.error('❌ 作品创建失败');
      return false;
    }
  },

  // 测试创建第二个作品
  async testCreateSecondPortfolio() {
    console.log('\n🔍 测试创建第二个作品...');
    try {
      const secondPortfolio = {
        ...testPortfolio,
        title: '晨光中的森林',
        description: '清晨第一缕阳光穿过森林的树叶，创造出美丽的光影效果。',
        category: 'nature',
        tags: '森林,晨光,自然,光影',
        isPublished: true
      };
      
      const response = await api.post('/portfolio', secondPortfolio);
      console.log('✅ 第二个作品创建成功，ID:', response.data.data._id);
      console.log('📝 作品标题:', response.data.data.title);
      return true;
    } catch (error) {
      console.error('❌ 第二个作品创建失败');
      return false;
    }
  },

  // 测试获取作品列表
  async testGetPortfolios() {
    console.log('\n🔍 测试获取作品列表...');
    try {
      const response = await api.get('/portfolio');
      console.log('✅ 获取作品列表成功，共', response.data.data.length, '个作品');
      
      if (response.data.data.length > 0) {
        const firstPortfolio = response.data.data[0];
        console.log('📝 第一个作品:', firstPortfolio.title);
        console.log('👤 作者:', firstPortfolio.author?.username || '未知');
      }
      
      return true;
    } catch (error) {
      console.error('❌ 获取作品列表失败');
      return false;
    }
  },

  // 测试获取单个作品详情
  async testGetPortfolioDetail() {
    if (!portfolioId) {
      console.log('\n⚠️ 跳过作品详情测试（无作品ID）');
      return true;
    }
    
    console.log('\n🔍 测试获取作品详情...');
    try {
      const response = await api.get(`/portfolio/${portfolioId}`);
      console.log('✅ 获取作品详情成功');
      console.log('📝 作品标题:', response.data.data.title);
      console.log('👀 浏览量:', response.data.data.views);
      console.log('❤️ 点赞数:', response.data.data.likes);
      return true;
    } catch (error) {
      console.error('❌ 获取作品详情失败');
      return false;
    }
  },

  // 测试更新作品
  async testUpdatePortfolio() {
    if (!portfolioId) {
      console.log('\n⚠️ 跳过作品更新测试（无作品ID）');
      return true;
    }
    
    console.log('\n🔍 测试更新作品...');
    try {
      const updateData = {
        title: '更新后的作品标题',
        description: '这是更新后的作品描述',
        featured: true
      };
      
      const response = await api.put(`/portfolio/${portfolioId}`, updateData);
      console.log('✅ 作品更新成功');
      console.log('📝 新标题:', response.data.data.title);
      console.log('⭐ 精选状态:', response.data.data.featured ? '是' : '否');
      return true;
    } catch (error) {
      console.error('❌ 作品更新失败');
      return false;
    }
  },

  // 测试点赞作品
  async testLikePortfolio() {
    if (!portfolioId) {
      console.log('\n⚠️ 跳过点赞测试（无作品ID）');
      return true;
    }
    
    console.log('\n🔍 测试点赞作品...');
    try {
      const response = await api.post(`/portfolio/${portfolioId}/like`);
      console.log('✅ 点赞成功');
      console.log('❤️ 当前点赞数:', response.data.data.likes);
      return true;
    } catch (error) {
      console.error('❌ 点赞失败');
      return false;
    }
  },

  // 测试获取用户作品
  async testGetMyPortfolios() {
    console.log('\n🔍 测试获取用户作品...');
    try {
      const response = await api.get('/portfolio/my');
      console.log('✅ 获取用户作品成功，共', response.data.data.length, '个作品');
      return true;
    } catch (error) {
      console.error('❌ 获取用户作品失败');
      return false;
    }
  },

  // 测试删除作品
  async testDeletePortfolio() {
    if (!portfolioId) {
      console.log('\n⚠️ 跳过删除测试（无作品ID）');
      return true;
    }
    
    console.log('\n🔍 测试删除作品...');
    try {
      await api.delete(`/portfolio/${portfolioId}`);
      console.log('✅ 作品删除成功');
      return true;
    } catch (error) {
      console.error('❌ 作品删除失败');
      return false;
    }
  }
};

// 运行所有作品管理测试
async function runPortfolioTests() {
  console.log('🎨 开始作品管理API测试...');
  console.log('=' .repeat(60));
  
  const results = [];
  
  // 认证
  results.push(await portfolioTests.login());
  
  // 作品CRUD操作
  results.push(await portfolioTests.testCreatePortfolioWithoutFile());
  results.push(await portfolioTests.testGetPortfolios());
  results.push(await portfolioTests.testGetPortfolioDetail());
  results.push(await portfolioTests.testUpdatePortfolio());
  results.push(await portfolioTests.testLikePortfolio());
  results.push(await portfolioTests.testGetMyPortfolios());
  
  // 创建更多作品测试
  results.push(await portfolioTests.testCreateSecondPortfolio());
  
  // 清理
  results.push(await portfolioTests.testDeletePortfolio());
  
  // 统计结果
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log('\n' + '=' .repeat(60));
  console.log('📊 作品管理API测试结果:');
  console.log(`✅ 通过: ${passed}/${total}`);
  console.log(`❌ 失败: ${total - passed}/${total}`);
  console.log(`📈 成功率: ${Math.round(passed / total * 100)}%`);
  
  if (passed === total) {
    console.log('\n🎉 所有作品管理测试通过！');
  } else {
    console.log('\n⚠️ 部分测试失败，请检查作品管理API。');
  }
}

// 运行测试
if (require.main === module) {
  runPortfolioTests().catch(console.error);
}

module.exports = { portfolioTests, runPortfolioTests };
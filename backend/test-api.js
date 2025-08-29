const axios = require('axios');

// API基础URL
const BASE_URL = 'http://localhost:5001/api';

// 测试数据
const testUser = {
  username: 'testuser',
  email: 'test@example.com',
  password: 'Test123456',
  profile: {
    name: '测试用户',
    bio: '这是一个测试用户账户'
  }
};

const testContact = {
  name: '张三',
  email: 'zhangsan@example.com',
  phone: '13800138000',
  subject: '咨询摄影服务',
  message: '您好，我想了解一下婚礼摄影的价格和服务内容。',
  type: 'inquiry'
};

// 存储认证token
let authToken = '';

// HTTP客户端配置
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  // 禁用HTTP/2，强制使用HTTP/1.1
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

// 测试函数
const tests = {
  // 测试健康检查
  async testHealth() {
    console.log('\n🔍 测试健康检查...');
    try {
      const response = await api.get('/health');
      console.log('✅ 健康检查通过:', response.data.message);
      return true;
    } catch (error) {
      console.error('❌ 健康检查失败');
      return false;
    }
  },

  // 测试API信息
  async testApiInfo() {
    console.log('\n🔍 测试API信息...');
    try {
      const response = await api.get('/');
      console.log('✅ API信息获取成功:', response.data.message);
      console.log('📚 可用端点数量:', Object.keys(response.data.endpoints).length);
      return true;
    } catch (error) {
      console.error('❌ API信息获取失败');
      return false;
    }
  },

  // 测试用户注册
  async testRegister() {
    console.log('\n🔍 测试用户注册...');
    try {
      const response = await api.post('/auth/register', testUser);
      console.log('✅ 用户注册成功:', response.data.data.user.username);
      authToken = response.data.data.token;
      console.log('🔑 获取到认证token');
      return true;
    } catch (error) {
      if (error.response?.status === 400 && error.response.data.message.includes('已存在')) {
        console.log('ℹ️ 用户已存在，尝试登录...');
        return await this.testLogin();
      }
      console.error('❌ 用户注册失败');
      return false;
    }
  },

  // 测试用户登录
  async testLogin() {
    console.log('\n🔍 测试用户登录...');
    try {
      const response = await api.post('/auth/login', {
        email: testUser.email,
        password: testUser.password
      });
      console.log('✅ 用户登录成功:', response.data.data.user.username);
      authToken = response.data.data.token;
      console.log('🔑 获取到认证token');
      return true;
    } catch (error) {
      console.error('❌ 用户登录失败');
      return false;
    }
  },

  // 测试获取用户信息
  async testGetProfile() {
    console.log('\n🔍 测试获取用户信息...');
    try {
      const response = await api.get('/auth/profile');
      console.log('✅ 获取用户信息成功:', response.data.data.user.username);
      return true;
    } catch (error) {
      console.error('❌ 获取用户信息失败');
      return false;
    }
  },

  // 测试token验证
  async testVerifyToken() {
    console.log('\n🔍 测试token验证...');
    try {
      const response = await api.get('/auth/verify');
      console.log('✅ Token验证成功:', response.data.message);
      return true;
    } catch (error) {
      console.error('❌ Token验证失败');
      return false;
    }
  },

  // 测试提交联系表单
  async testSubmitContact() {
    console.log('\n🔍 测试提交联系表单...');
    try {
      const response = await api.post('/contact', testContact);
      console.log('✅ 联系表单提交成功:', response.data.message);
      return true;
    } catch (error) {
      console.error('❌ 联系表单提交失败');
      return false;
    }
  },

  // 测试获取作品列表
  async testGetPortfolios() {
    console.log('\n🔍 测试获取作品列表...');
    try {
      const response = await api.get('/portfolio');
      console.log('✅ 获取作品列表成功，共', response.data.data.length, '个作品');
      return true;
    } catch (error) {
      console.error('❌ 获取作品列表失败');
      return false;
    }
  },

  // 测试获取用户作品列表
  async testGetUserPortfolios() {
    console.log('\n🔍 测试获取用户作品列表...');
    try {
      const response = await api.get('/portfolio/my');
      console.log('✅ 获取用户作品列表成功，共', response.data.data.length, '个作品');
      return true;
    } catch (error) {
      console.error('❌ 获取用户作品列表失败');
      return false;
    }
  }
};

// 运行所有测试
async function runAllTests() {
  console.log('🚀 开始API测试...');
  console.log('=' .repeat(50));
  
  const results = [];
  
  // 基础测试
  results.push(await tests.testHealth());
  results.push(await tests.testApiInfo());
  
  // 认证测试
  results.push(await tests.testRegister());
  results.push(await tests.testGetProfile());
  results.push(await tests.testVerifyToken());
  
  // 功能测试
  results.push(await tests.testSubmitContact());
  results.push(await tests.testGetPortfolios());
  results.push(await tests.testGetUserPortfolios());
  
  // 统计结果
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log('\n' + '=' .repeat(50));
  console.log('📊 测试结果统计:');
  console.log(`✅ 通过: ${passed}/${total}`);
  console.log(`❌ 失败: ${total - passed}/${total}`);
  console.log(`📈 成功率: ${Math.round(passed / total * 100)}%`);
  
  if (passed === total) {
    console.log('\n🎉 所有测试通过！API服务运行正常。');
  } else {
    console.log('\n⚠️ 部分测试失败，请检查API服务。');
  }
}

// 运行测试
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { tests, runAllTests };
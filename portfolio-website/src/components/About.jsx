const About = () => {
  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto section-padding">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Image */}
          <div className="order-2 lg:order-1 animate-on-scroll">
            <div className="relative">
              <div className="w-full h-96 bg-gradient-to-br from-apple-blue to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl hover:scale-105 transition-transform duration-500">
                <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V21C3 22.1 3.89 23 5 23H19C20.1 23 21 22.1 21 21V9M19 9H14V4H19V9Z" />
                </svg>
              </div>
              {/* Decorative Elements */}
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-purple-500/20 rounded-full blur-xl floating-element"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-apple-blue/20 rounded-full blur-xl floating-element" style={{animationDelay: '1s'}}></div>
            </div>
          </div>

          {/* Right Column - Content */}
          <div className="order-1 lg:order-2 animate-on-scroll" style={{ animationDelay: '0.2s' }}>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              关于我
            </h2>
            <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
              <p>
                我是一名充满激情的摄影师和视觉创作者，专注于捕捉生活中的美好瞬间。
                拥有超过5年的专业摄影经验，擅长人像摄影、风景摄影和商业摄影。
              </p>
              <p>
                我相信每一张照片都应该讲述一个故事，传达情感和美感。
                通过我的镜头，我希望能够为客户创造独特而难忘的视觉体验。
              </p>
              <p>
                我的作品曾在多个摄影比赛中获奖，并为众多知名品牌和个人客户提供专业的摄影服务。
              </p>
            </div>

            {/* Skills */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">专业技能</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  '人像摄影',
                  '风景摄影',
                  '商业摄影',
                  '后期处理',
                  '视频制作',
                  '创意策划'
                ].map((skill, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-apple-blue rounded-full"></div>
                    <span className="text-gray-700">{skill}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Awards */}
            <div className="mt-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">获奖经历</h3>
              <div className="space-y-2 text-gray-600">
                <p>• 2023年度最佳人像摄影奖</p>
                <p>• 2022年国际摄影大赛金奖</p>
                <p>• 2021年商业摄影优秀奖</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
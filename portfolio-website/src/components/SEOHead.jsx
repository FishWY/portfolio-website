import { useEffect } from 'react';

const SEOHead = ({ 
  title = '创意摄影师 - 专业摄影作品集',
  description = '专业摄影师作品集网站，展示人像、风景、商业摄影等多种类型的高质量摄影作品。提供专业摄影服务，用镜头捕捉生活中的美好瞬间。',
  keywords = '摄影师,摄影作品集,人像摄影,风景摄影,商业摄影,专业摄影,摄影服务',
  image = '/og-image.jpg',
  url = 'https://photographer-portfolio.com'
}) => {
  useEffect(() => {
    // 设置页面标题
    document.title = title;
    
    // 设置meta标签
    const setMetaTag = (name, content, property = false) => {
      const attribute = property ? 'property' : 'name';
      let meta = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, name);
        document.head.appendChild(meta);
      }
      
      meta.setAttribute('content', content);
    };
    
    // 基础SEO标签
    setMetaTag('description', description);
    setMetaTag('keywords', keywords);
    setMetaTag('author', '创意摄影师');
    setMetaTag('viewport', 'width=device-width, initial-scale=1.0');
    
    // Open Graph标签
    setMetaTag('og:title', title, true);
    setMetaTag('og:description', description, true);
    setMetaTag('og:image', image, true);
    setMetaTag('og:url', url, true);
    setMetaTag('og:type', 'website', true);
    setMetaTag('og:site_name', '创意摄影师作品集', true);
    
    // Twitter Card标签
    setMetaTag('twitter:card', 'summary_large_image');
    setMetaTag('twitter:title', title);
    setMetaTag('twitter:description', description);
    setMetaTag('twitter:image', image);
    
    // 结构化数据
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "创意摄影师",
      "jobTitle": "专业摄影师",
      "description": description,
      "url": url,
      "image": image,
      "sameAs": [
        "https://instagram.com/photographer",
        "https://weibo.com/photographer"
      ],
      "knowsAbout": [
        "人像摄影",
        "风景摄影",
        "商业摄影",
        "艺术摄影"
      ]
    };
    
    // 添加结构化数据
    let jsonLd = document.querySelector('#structured-data');
    if (!jsonLd) {
      jsonLd = document.createElement('script');
      jsonLd.id = 'structured-data';
      jsonLd.type = 'application/ld+json';
      document.head.appendChild(jsonLd);
    }
    jsonLd.textContent = JSON.stringify(structuredData);
    
  }, [title, description, keywords, image, url]);
  
  return null;
};

export default SEOHead;
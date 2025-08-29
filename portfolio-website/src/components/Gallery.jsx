import { useState } from 'react';
import LazyImage from './LazyImage';

const Gallery = () => {
  const [activeTab, setActiveTab] = useState('photos');
  const [selectedMedia, setSelectedMedia] = useState(null);

  // 示例数据 - 实际使用时可以从API获取
  const photos = [
    {
      id: 1,
      title: '城市夜景',
      category: '风景摄影',
      thumbnail: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=1200&h=800&fit=crop'
    },
    {
      id: 2,
      title: '人像写真',
      category: '人像摄影',
      thumbnail: 'https://images.unsplash.com/photo-1494790108755-2616c9c0e8e0?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1494790108755-2616c9c0e8e0?w=1200&h=800&fit=crop'
    },
    {
      id: 3,
      title: '自然风光',
      category: '风景摄影',
      thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&h=800&fit=crop'
    },
    {
      id: 4,
      title: '建筑艺术',
      category: '建筑摄影',
      thumbnail: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop'
    },
    {
      id: 5,
      title: '街头摄影',
      category: '纪实摄影',
      thumbnail: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&h=800&fit=crop'
    },
    {
      id: 6,
      title: '产品摄影',
      category: '商业摄影',
      thumbnail: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
      fullSize: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=1200&h=800&fit=crop'
    }
  ];

  const videos = [
    {
      id: 1,
      title: '城市延时摄影',
      category: '延时摄影',
      thumbnail: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=400&h=300&fit=crop',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4'
    },
    {
      id: 2,
      title: '产品宣传片',
      category: '商业视频',
      thumbnail: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop',
      videoUrl: 'https://www.w3schools.com/html/movie.mp4'
    }
  ];

  const openModal = (media) => {
    setSelectedMedia(media);
  };

  const closeModal = () => {
    setSelectedMedia(null);
  };

  return (
    <section id="gallery" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto section-padding">
        {/* Section Header */}
        <div className="text-center mb-16 animate-on-scroll">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            我的作品
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            探索我的摄影世界，每一张照片都讲述着独特的故事
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-12 animate-on-scroll">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-full">
            <button
              onClick={() => setActiveTab('photos')}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === 'photos'
                  ? 'bg-white text-apple-blue shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              照片作品
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                activeTab === 'videos'
                  ? 'bg-white text-apple-blue shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              视频作品
            </button>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(activeTab === 'photos' ? photos : videos).map((item, index) => (
            <div
              key={item.id}
              className="group cursor-pointer animate-slide-up hover:scale-105 transition-all duration-500 animate-on-scroll shadow-lg hover:shadow-2xl"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => openModal(item)}
            >
              <div className="relative overflow-hidden rounded-2xl bg-gray-100 aspect-[4/3]">
                <LazyImage
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  placeholder={
                    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                    </svg>
                  }
                />
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {activeTab === 'videos' ? (
                      <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    ) : (
                      <svg className="w-16 h-16 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-gray-600">{item.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90" onClick={closeModal}>
          <div className="max-w-4xl max-h-[90vh] mx-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors duration-200 z-10"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            {activeTab === 'photos' ? (
              <LazyImage
                src={selectedMedia.fullSize}
                alt={selectedMedia.title}
                className="w-full h-auto rounded-lg"
                placeholder={
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
                  </svg>
                }
              />
            ) : (
              <video
                src={selectedMedia.videoUrl}
                controls
                className="w-full h-auto rounded-lg"
                autoPlay
              />
            )}
            <div className="text-white mt-4 text-center">
              <h3 className="text-xl font-semibold mb-2">{selectedMedia.title}</h3>
              <p className="text-gray-300">{selectedMedia.category}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Gallery;
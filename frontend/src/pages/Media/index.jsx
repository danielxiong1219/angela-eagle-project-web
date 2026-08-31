import React, { useState, useEffect } from 'react';
import { Card, Spin, Empty, Image } from 'antd';
import { PlayCircleOutlined } from '@ant-design/icons';
import api from '../../services/api';

const Media = () => {
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await api.get('/media');
      setMedia(res.data.media);
    } catch (err) {
      console.error('Failed to fetch media:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">📸 照片视频</h1>
        <p className="text-gray-500">记录每一个温暖的瞬间</p>
      </div>

      {media.length === 0 ? (
        <Empty description="暂无媒体内容" className="py-16" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {media.map((item, idx) => (
            <Card
              key={item.id}
              className="overflow-hidden group cursor-pointer"
              hoverable
              styles={{ body: { padding: 0 } }}
            >
              <div className="relative aspect-[4/3] bg-gray-100">
                {item.type === 'image' ? (
                  <Image
                    src={item.url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    fallback="https://placehold.co/600x450/eee/aaa?text=Image"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <PlayCircleOutlined className="absolute text-6xl text-white opacity-90 z-10" />
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <h3 className="text-white font-medium truncate">{item.title}</h3>
                  <p className="text-white/70 text-sm truncate">{item.description}</p>
                </div>

                {item.type === 'video' && (
                  <div className="absolute top-3 right-3">
                    <span className="bg-black/60 text-white text-xs px-2 py-1 rounded">
                      ▶️ 视频
                    </span>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Media;
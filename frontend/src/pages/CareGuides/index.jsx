import React, { useState, useEffect } from 'react';
import { Layout, Menu, List, Empty, Spin } from 'antd';
import { FileTextOutlined, BookOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import api from '../../services/api';

const { Sider, Content } = Layout;

const CareGuides = () => {
  const [guides, setGuides] = useState([]);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchGuides();
  }, [category]);

  const fetchGuides = async () => {
    setLoading(true);
    try {
      const params = category !== 'all' ? { category } : {};
      const res = await api.get('/care-guides', { params });
      setGuides(res.data.guides);
      if (res.data.guides.length > 0) {
        setSelectedGuide(res.data.guides[0]);
      }
    } catch (err) {
      console.error('Failed to fetch guides:', err);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { key: 'all', label: '全部指南', icon: <BookOutlined /> },
    { key: 'dog', label: '狗狗饲养', icon: <FileTextOutlined /> },
    { key: 'cat', label: '猫咪饲养', icon: <FileTextOutlined /> },
    { key: 'general', label: '通用指南', icon: <FileTextOutlined /> },
  ];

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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">📚 饲养指南</h1>
        <p className="text-gray-500">科学饲养，给它们更好的照顾</p>
      </div>

      <Layout className="bg-white rounded-lg shadow-sm overflow-hidden">
        <Sider width={200} className="bg-gray-50 border-r">
          <Menu
            selectedKeys={[category]}
            onClick={({ key }) => setCategory(key)}
            items={menuItems}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>

        <Content className="p-6 min-h-[500px]">
          {guides.length === 0 ? (
            <Empty description="暂无相关指南" className="py-16" />
          ) : (
            <div className="space-y-4">
              {selectedGuide && (
                <div className="prose max-w-none">
                  <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-4">
                    {selectedGuide.title}
                  </h2>
                  <div className="text-gray-700 leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {selectedGuide.content}
                    </ReactMarkdown>
                  </div>
                </div>
              )}

              <div className="mt-8 border-t pt-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">相关指南</h3>
                <List
                  dataSource={guides}
                  renderItem={(guide) => (
                    <List.Item
                      onClick={() => setSelectedGuide(guide)}
                      className={`cursor-pointer hover:bg-orange-50 px-3 rounded transition-colors ${
                        selectedGuide?.id === guide.id ? 'bg-orange-50' : ''
                      }`}
                    >
                      <List.Item.Meta
                        title={<span className="font-medium">{guide.title}</span>}
                        description={`${guide.category === 'dog' ? '狗狗' : guide.category === 'cat' ? '猫咪' : '通用'}指南`}
                      />
                    </List.Item>
                  )}
                />
              </div>
            </div>
          )}
        </Content>
      </Layout>
    </div>
  );
};

export default CareGuides;
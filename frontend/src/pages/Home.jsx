import React from 'react';
import { Card, Button, Row, Col } from 'antd';
import { HeartOutlined, TeamOutlined, CalendarOutlined, BookOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  const stats = [
    { icon: <HeartOutlined className="text-red-500" />, value: '500+', label: '救助动物' },
    { icon: <TeamOutlined className="text-blue-500" />, value: '200+', label: '志愿者' },
    { icon: <CalendarOutlined className="text-green-500" />, value: '80+', label: '活动举办' },
    { icon: <BookOutlined className="text-orange-500" />, value: '6年', label: '成立时间' },
  ];

  const features = [
    {
      title: '🐾 寻找领养',
      description: '查看待领养的小动物，给它们一个温暖的家',
      action: () => navigate('/adopt'),
      color: 'from-orange-400 to-orange-600',
    },
    {
      title: '❤️ 志愿者活动',
      description: '参与线下救助活动，亲手帮助流浪动物',
      action: () => navigate('/events'),
      color: 'from-red-400 to-red-600',
    },
    {
      title: '📚 饲养知识',
      description: '学习科学饲养方法，更好地照顾你的毛孩子',
      action: () => navigate('/care-guides'),
      color: 'from-green-400 to-green-600',
    },
    {
      title: '💬 提出建议',
      description: '反馈您的宝贵意见，帮助我们做得更好',
      action: () => navigate('/suggestions'),
      color: 'from-blue-400 to-blue-600',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 py-24 px-4 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-6">🐾 爱心救助站</h1>
          <p className="text-xl mb-8 opacity-90">
            每一个生命都值得被尊重和爱护
            <br />
            我们一直在行动，帮助城市里的流浪动物
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Button size="large" className="bg-white text-orange-500 hover:bg-gray-100" onClick={() => navigate('/adopt')}>
              查看待领养动物
            </Button>
            <Button size="large" ghost className="border-white text-white hover:bg-white/10" onClick={() => navigate('/about')}>
              了解我们
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto px-4 -mt-10">
        <Row gutter={[16, 16]}>
          {stats.map((stat, idx) => (
            <Col xs={12} md={6} key={idx}>
              <Card className="text-center shadow-lg h-full">
                <div className="text-4xl mb-2">{stat.icon}</div>
                <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
                <div className="text-gray-500">{stat.label}</div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">我们能做什么</h2>
        <Row gutter={[24, 24]}>
          {features.map((feature, idx) => (
            <Col xs={24} md={12} key={idx}>
              <Card
                hoverable
                className={`h-full cursor-pointer bg-gradient-to-br ${feature.color} text-white border-0`}
                onClick={feature.action}
                styles={{ body: { padding: '32px' } }}
              >
                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="opacity-90 text-lg">{feature.description}</p>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* Call to Action */}
      <div className="bg-gray-50 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">想要帮助我们？</h2>
          <p className="text-gray-600 text-lg mb-8">
            无论您是想要领养、寄养、捐赠还是成为志愿者，
            <br />
            您的每一份力量都是这些小生命活下去的希望
          </p>
          <Button type="primary" size="large" className="bg-orange-500 border-orange-500 h-12 px-8" onClick={() => navigate('/register')}>
            加入我们
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-gray-400">
          <p className="mb-2">© 2025 爱心救助站 版权所有</p>
          <p className="text-sm">用爱守护每一个生命 ❤️</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
import React from 'react';
import { Card, Timeline, Typography, Row, Col } from 'antd';
import { HeartOutlined, TeamOutlined, EnvironmentOutlined, CalendarOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

const About = () => {
  const timelineItems = [
    {
      date: '2020年3月',
      title: '救助站成立',
      color: '#fa8c16',
      description: '几位爱心人士共同创立，最初只有3只流浪猫'
    },
    {
      date: '2021年6月',
      title: '第一次领养日活动',
      color: '#fa8c16',
      description: '成功为8只流浪动物找到家'
    },
    {
      date: '2022年9月',
      title: '与宠物医院达成合作',
      color: '#fa8c16',
      description: '救助动物医疗费用减免50%'
    },
    {
      date: '2023年12月',
      title: '志愿者突破100人',
      color: '#fa8c16',
      description: '越来越多的爱心人士加入我们'
    },
    {
      date: '2025年至今',
      title: '持续发展中',
      color: '#52c41a',
      description: '已救助超过500只流浪动物'
    }
  ];

  const stats = [
    { icon: <HeartOutlined />, value: '500+', label: '救助动物' },
    { icon: <TeamOutlined />, value: '200+', label: '注册志愿者' },
    { icon: <EnvironmentOutlined />, value: '15', label: '合作医院' },
    { icon: <CalendarOutlined />, value: '6年', label: '成立时间' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Title level={2} className="text-center mb-8 text-gray-800">
        🐾 关于我们
      </Title>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="mb-12">
        {stats.map((stat, idx) => (
          <Col xs={12} sm={6} key={idx}>
            <Card className="text-center h-full">
              <div className="text-4xl text-orange-500 mb-2">{stat.icon}</div>
              <div className="text-2xl font-bold text-gray-800">{stat.value}</div>
              <div className="text-gray-500">{stat.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Mission Statement */}
      <Card className="mb-8">
        <Title level={4} className="text-orange-500 mb-4">我们的使命</Title>
        <Paragraph className="text-gray-600 leading-relaxed text-lg">
          我们是一个由志愿者组成的非营利性动物救助组织，致力于帮助城市中的流浪动物。
          通过救援、医疗、领养、教育等方式，为每一个生命争取被爱的机会。
          我们相信，每一个生命都值得被尊重和爱护。
        </Paragraph>
      </Card>

      {/* Development Timeline */}
      <Card>
        <Title level={4} className="text-orange-500 mb-6">发展历程</Title>
        <Timeline
          items={timelineItems.map(item => ({
            dot: <span style={{ backgroundColor: item.color, width: 12, height: 12, borderRadius: '50%', display: 'block' }} />,
            children: (
              <div>
                <div className="font-semibold text-gray-800">{item.date} - {item.title}</div>
                <div className="text-gray-500">{item.description}</div>
              </div>
            )
          }))}
        />
      </Card>

      {/* Contact Info */}
      <Card className="mt-8">
        <Title level={4} className="text-orange-500 mb-4">联系我们</Title>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-600">
          <div>📧 邮箱: contact@petsrescue.org</div>
          <div>📱 电话: 400-123-4567</div>
          <div>📍 地址: 北京市朝阳区动物救助中心</div>
          <div>⏰ 开放时间: 周一至周日 9:00-18:00</div>
        </div>
      </Card>
    </div>
  );
};

export default About;
import React, { useState, useEffect } from 'react';
import { Card, Spin, Empty, Button, Tag, message } from 'antd';
import { CalendarOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/events');
      setEvents(res.data.events);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (eventId) => {
    if (!user) {
      message.warning('请先登录');
      return;
    }

    setRegistering(eventId);
    try {
      await api.post(`/events/${eventId}/register`);
      message.success('报名成功!');
      fetchEvents();
    } catch (err) {
      message.error(err.response?.data?.message || '报名失败');
    } finally {
      setRegistering(null);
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
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">📅 活动中心</h1>
        <p className="text-gray-500">参与志愿者活动，一起帮助流浪动物</p>
      </div>

      {events.length === 0 ? (
        <Empty description="暂无活动" className="py-16" />
      ) : (
        <div className="space-y-6">
          {events.map((event) => (
            <Card key={event.id} hoverable>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">{event.title}</h3>
                  
                  <div className="flex flex-wrap gap-4 text-gray-500 text-sm mb-3">
                    <span className="flex items-center gap-1.5">
                      <CalendarOutlined className="text-orange-500" />
                      {event.event_date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <EnvironmentOutlined className="text-orange-500" />
                      {event.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <UserOutlined className="text-orange-500" />
                      {event.registrationCount || 0}/{event.max_participants} 人
                    </span>
                  </div>

                  <p className="text-gray-600">{event.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  <Tag color="green">报名中</Tag>
                  <Button
                    type="primary"
                    className="bg-orange-500 border-orange-500"
                    onClick={() => handleRegister(event.id)}
                    loading={registering === event.id}
                  >
                    立即报名
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
import React, { useState, useEffect, useContext } from 'react';
import { Tabs, Card, List, Button, Avatar, Form, Input, message, Tag, Empty } from 'antd';
import { UserOutlined, EditOutlined } from '@ant-design/icons';
import AuthContext from '../../contexts/AuthContext';
import api from '../../services/api';

const { TabPane } = Tabs;
const { TextArea } = Input;

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [posts, setPosts] = useState([]);
  const [events, setEvents] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (user) {
      fetchMyPosts();
      fetchMyEvents();
      fetchMyApplications();
    }
  }, [user]);

  const fetchMyPosts = async () => {
    try {
      const res = await api.get('/posts/user/my');
      setPosts(res.data.posts);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/events/user/my');
      setEvents(res.data.events);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const res = await api.get('/adopt/my');
      setApplications(res.data.applications);
    } catch (err) {
      console.error(err);
    }
  };

  const statusMap = {
    pending: { label: '待审核', color: 'orange' },
    approved: { label: '已通过', color: 'green' },
    rejected: { label: '已拒绝', color: 'red' }
  };

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Empty description="请先登录后查看个人中心" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">👤 个人中心</h1>
        <p className="text-gray-500 mt-1">管理您的所有内容</p>
      </div>

      <Card className="mb-6">
        <div className="flex items-center gap-4">
          <Avatar size={64} icon={<UserOutlined />} />
          <div>
            <h2 className="text-xl font-semibold">{user.username}</h2>
            <p className="text-gray-500">{user.phone}</p>
            {user.role === 'admin' && <Tag color="red">管理员</Tag>}
          </div>
          <Button type="primary" className="ml-auto bg-orange-500 border-orange-500">
            编辑资料
          </Button>
        </div>
      </Card>

      <Tabs defaultActiveKey="posts">
        <TabPane tab="📝 我的帖子" key="posts">
          <Card>
            <List
              dataSource={posts}
              locale={{ emptyText: '暂无发布的帖子' }}
              renderItem={(post) => (
                <List.Item
                  actions={[
                    <Button size="small" icon={<EditOutlined />}>编辑</Button>,
                    <Button size="small" danger>删除</Button>
                  ]}
                >
                  <List.Item.Meta
                    title={post.title}
                    description={`${post.created_at} · ${post.view_count || 0} 次浏览`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </TabPane>

        <TabPane tab="📅 我的活动" key="events">
          <Card>
            <List
              dataSource={events}
              locale={{ emptyText: '暂无报名的活动' }}
              renderItem={(event) => (
                <List.Item>
                  <List.Item.Meta
                    title={event.title}
                    description={`${event.event_date} · ${event.location}`}
                  />
                </List.Item>
              )}
            />
          </Card>
        </TabPane>

        <TabPane tab="🏠 我的领养申请" key="applications">
          <Card>
            <List
              dataSource={applications}
              locale={{ emptyText: '暂无领养申请' }}
              renderItem={(app) => (
                <List.Item
                  extra={
                    <Tag color={statusMap[app.status]?.color}>
                      {statusMap[app.status]?.label}
                    </Tag>
                  }
                >
                  <List.Item.Meta
                    title={app.post_title}
                    description={`申请时间：${app.created_at}`}
                  />
                  {app.admin_reply && (
                    <div className="mt-2 p-2 bg-blue-50 rounded text-sm">
                      <span className="text-blue-600 font-medium">管理员回复：</span> {app.admin_reply}
                    </div>
                  )}
                </List.Item>
              )}
            />
          </Card>
        </TabPane>

        <TabPane tab="⚙️ 账号设置" key="settings">
          <Card>
            <Form
              form={form}
              layout="vertical"
              className="max-w-md"
              initialValues={{ username: user.username, phone: user.phone }}
            >
              <Form.Item label="用户名" name="username">
                <Input disabled />
              </Form.Item>

              <Form.Item label="手机号" name="phone">
                <Input disabled />
              </Form.Item>

              <Form.Item label="新密码" name="password">
                <Input.Password placeholder="不修改请留空" />
              </Form.Item>

              <Form.Item label="确认新密码" name="confirmPassword">
                <Input.Password placeholder="不修改请留空" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" className="bg-orange-500 border-orange-500">
                  保存修改
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Profile;
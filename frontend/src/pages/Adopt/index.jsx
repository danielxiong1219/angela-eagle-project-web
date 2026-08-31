import React, { useState, useEffect, useContext } from 'react';
import { Card, Tag, Empty, Spin, Row, Col, Button, Tabs, Modal, Form, Input, Select, message } from 'antd';
import { HeartOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../contexts/AuthContext';
import api from '../../services/api';

const { TextArea } = Input;
const { Option } = Select;

const Adopt = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [adoptModal, setAdoptModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchPosts();
  }, [activeTab]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = { type: 'adopt' };
      if (activeTab !== 'all') params.status = activeTab;
      
      const res = await api.get('/posts', { params });
      setPosts(res.data.posts);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    '待救助': 'red',
    '已救助': 'green',
    '已领养': 'blue',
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">🏠 领养中心</h1>
        <p className="text-gray-500">给流浪动物一个温暖的家</p>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        centered
        className="mb-6"
        items={[
          { key: 'all', label: '全部' },
          { key: '待救助', label: '待救助' },
          { key: '已救助', label: '已救助' },
          { key: '已领养', label: '已领养' },
        ]}
      />

      {posts.length === 0 ? (
        <Empty description="暂无领养信息" className="py-16" />
      ) : (
        <Row gutter={[16, 16]}>
          {posts.map((post) => (
            <Col xs={24} sm={12} md={8} key={post.id}>
              <Card
                hoverable
                className="h-full"
                cover={
                  <div className="h-44 bg-orange-50 flex items-center justify-center">
                    <span className="text-5xl">🐾</span>
                  </div>
                }
                actions={[
                  <EyeOutlined key="view" onClick={() => navigate(`/posts/${post.id}`)} />,
                  <Button
                    type="link"
                    key="adopt"
                    icon={<HeartOutlined />}
                    onClick={() => {
                      if (!user) {
                        message.warning('请先登录后再申请领养');
                        navigate('/login');
                        return;
                      }
                      setSelectedPost(post);
                      form.resetFields();
                      setAdoptModal(true);
                    }}
                    disabled={post.status === '已领养'}
                  >
                    申请领养
                  </Button>,
                ]}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-gray-800 truncate flex-1 mr-2">{post.title}</h3>
                  <Tag color={statusColors[post.status]} size="small">{post.status}</Tag>
                </div>
                <div className="text-sm text-gray-500 mb-2">
                  {post.pet_type} · {post.view_count || 0} 次浏览
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{post.description}</p>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* 领养申请弹窗 */}
      <Modal
        title="🐾 申请领养"
        open={adoptModal}
        onCancel={() => setAdoptModal(false)}
        footer={null}
        width={600}
      >
        {selectedPost && (
          <div className="mb-4 p-3 bg-orange-50 rounded-lg">
            <div className="font-medium text-gray-800">
              您正在申请领养：{selectedPost.title}
            </div>
          </div>
        )}
        
        <Form
          form={form}
          onFinish={async (values) => {
            try {
              await api.post('/adopt/apply', {
                post_id: selectedPost.id,
                post_title: selectedPost.title,
                ...values
              });
              message.success('领养申请提交成功！管理员会尽快联系您');
              setAdoptModal(false);
              form.resetFields();
            } catch (err) {
              message.error(err.response?.data?.message || '提交失败，请重试');
            }
          }}
          layout="vertical"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="name"
              label="您的姓名"
              rules={[{ required: true, message: '请输入您的姓名' }]}
            >
              <Input placeholder="请输入真实姓名" maxLength={50} />
            </Form.Item>

            <Form.Item
              name="phone"
              label="联系电话"
              rules={[
                { required: true, message: '请输入手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
              ]}
            >
              <Input placeholder="请输入手机号" maxLength={11} />
            </Form.Item>
          </div>

          <Form.Item
            name="email"
            label="电子邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' }
            ]}
          >
            <Input placeholder="请输入邮箱地址" maxLength={100} />
          </Form.Item>

          <Form.Item
            name="address"
            label="家庭住址"
            rules={[{ required: true, message: '请输入家庭住址' }]}
          >
            <Input placeholder="请输入详细家庭住址" maxLength={200} />
          </Form.Item>

          <Form.Item
            name="has_experience"
            label="是否有养宠经验"
            rules={[{ required: true, message: '请选择' }]}
          >
            <Select placeholder="请选择">
              <Option value="yes">有，正在养宠</Option>
              <Option value="past">以前养过</Option>
              <Option value="no">没有养宠经验</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="remarks"
            label="其他说明"
          >
            <TextArea rows={3} placeholder="可以补充说明其他情况（如养宠环境、每天陪伴时间等）" maxLength={500} />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setAdoptModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit" className="bg-orange-500 border-orange-500">
                提交申请
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Adopt;

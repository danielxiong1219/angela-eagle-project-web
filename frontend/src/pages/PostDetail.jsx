import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { Card, Spin, Tag, Descriptions, Button, message, Input, List, Avatar } from 'antd';
import { HeartOutlined, ShareAltOutlined, SendOutlined, UserOutlined } from '@ant-design/icons';
import AuthContext from '../contexts/AuthContext';
import api from '../services/api';

const { TextArea } = Input;

const PostDetail = () => {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/posts/${id}`);
      setPost(res.data.post);
      fetchComments();
    } catch (err) {
      console.error('Failed to fetch post:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/post/${id}`);
      setComments(res.data.comments);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim()) {
      message.warning('请输入评论内容');
      return;
    }

    if (!user) {
      message.warning('请先登录后再发表评论');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/comments', {
        post_id: id,
        content: newComment.trim()
      });
      message.success('评论发表成功');
      setNewComment('');
      fetchComments();
    } catch (err) {
      message.error(err.response?.data?.message || '发表失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdopt = () => {
    message.info('领养申请提交功能开发中');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }

  if (!post) {
    return <div className="p-16 text-center">帖子不存在或已被删除</div>;
  }

  const statusColors = {
    '待救助': 'red',
    '已救助': 'green',
    '已领养': 'blue',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Card>
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-800">{post.title}</h1>
            <Tag color={statusColors[post.status]} size="large">{post.status}</Tag>
          </div>

          <div className="flex flex-wrap gap-4 text-gray-500 mb-6">
            <span>📅 {post.created_at}</span>
            <span>👀 {post.view_count || 0} 次浏览</span>
            <span>🐾 {post.pet_type}</span>
            {post.location && <span>📍 {post.location}</span>}
          </div>
        </div>

        <div className="mb-6">
          <div className="aspect-video bg-orange-50 rounded-lg flex items-center justify-center mb-6">
            <span className="text-8xl">🐾</span>
          </div>
        </div>

        <Descriptions column={2} className="mb-6" bordered>
          <Descriptions.Item label="宠物类型">{post.pet_type}</Descriptions.Item>
          <Descriptions.Item label="年龄">{post.age || '未知'}</Descriptions.Item>
          <Descriptions.Item label="性别">{post.gender || '未知'}</Descriptions.Item>
          <Descriptions.Item label="疫苗情况">{post.vaccinated ? '已接种' : '未知'}</Descriptions.Item>
        </Descriptions>

        <div className="mb-8">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">详细介绍</h3>
          <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{post.description}</p>
        </div>

        <div className="flex justify-center gap-4">
          <Button type="primary" size="large" className="bg-orange-500 border-orange-500" onClick={handleAdopt} icon={<HeartOutlined />}>
            申请领养
          </Button>
          <Button size="large" icon={<ShareAltOutlined />}>
            分享
          </Button>
        </div>
      </Card>

      {/* 评论区 */}
      <Card className="mt-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">💬 评论区 ({comments.length})</h3>

        {/* 发表评论 */}
        <div className="mb-6">
          <TextArea
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder={user ? "发表你的评论..." : "登录后可以发表评论"}
            disabled={!user || submitting}
            maxLength={500}
          />
          <div className="flex justify-end mt-2">
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={handleSubmitComment}
              loading={submitting}
              disabled={!user || !newComment.trim()}
              className="bg-orange-500 border-orange-500"
            >
              发表评论
            </Button>
          </div>
        </div>

        {/* 评论列表 */}
        <List
          dataSource={comments}
          locale={{ emptyText: '暂无评论，快来抢沙发吧！' }}
          renderItem={(comment) => (
            <List.Item key={comment.id}>
              <List.Item.Meta
                avatar={<Avatar icon={<UserOutlined />} />}
                title={
                  <div className="flex justify-between w-full">
                    <span className="font-medium">{comment.username}</span>
                    <span className="text-gray-400 text-sm">{comment.created_at}</span>
                  </div>
                }
                description={
                  <p className="text-gray-700 mt-1">{comment.content}</p>
                }
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default PostDetail;

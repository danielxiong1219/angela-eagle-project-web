import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, message, Tag } from 'antd';
import { UndoOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';

const RecycleBin = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecycledPosts();
  }, []);

  const fetchRecycledPosts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/posts/recycled');
      setPosts(res.data.posts);
    } catch (err) {
      console.error('Failed to fetch recycled posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.put(`/admin/posts/${id}/restore`);
      message.success('帖子已恢复');
      fetchRecycledPosts();
    } catch (err) {
      message.error('恢复失败');
    }
  };

  const handlePermanentDelete = async (id) => {
    Modal.confirm({
      title: '永久删除确认',
      content: '此操作将永久删除该帖子，无法恢复，确定要继续吗？',
      okText: '确定删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(`/admin/posts/${id}/permanent`);
          message.success('帖子已永久删除');
          fetchRecycledPosts();
        } catch (err) {
          message.error('删除失败');
        }
      },
    });
  };

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { title: '发布者', dataIndex: 'username', key: 'username' },
    { title: '宠物类型', dataIndex: 'pet_type', key: 'pet_type' },
    { title: '状态', dataIndex: 'status', key: 'status', render: (s) => <Tag color="red">{s}</Tag> },
    { title: '删除时间', dataIndex: 'created_at', key: 'created_at' },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button
            size="small"
            icon={<UndoOutlined />}
            onClick={() => handleRestore(record.id)}
            className="mr-2"
          >
            恢复
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handlePermanentDelete(record.id)}
          >
            永久删除
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🗑️ 帖子回收站</h1>
      
      <Card>
        <Table
          dataSource={posts}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  );
};

export default RecycleBin;
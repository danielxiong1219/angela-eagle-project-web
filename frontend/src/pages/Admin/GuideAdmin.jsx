import React, { useState, useEffect } from 'react';
import {
  Card, Table, Button, Modal, Form, Input, Select, message
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../../services/api';

const GuideAdmin = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchGuides();
  }, []);

  const fetchGuides = async () => {
    setLoading(true);
    try {
      const res = await api.get('/care-guides');
      setGuides(res.data.guides);
    } catch (err) {
      console.error('Failed to fetch guides:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingGuide) {
        await api.put(`/admin/care-guides/${editingGuide.id}`, values);
        message.success('更新成功');
      } else {
        await api.post('/admin/care-guides', values);
        message.success('创建成功');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingGuide(null);
      fetchGuides();
    } catch (err) {
      message.error(err.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '删除确认',
      content: '确定要删除该指南吗？',
      okText: '确定',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(`/admin/care-guides/${id}`);
          message.success('删除成功');
          fetchGuides();
        } catch (err) {
          message.error('删除失败');
        }
      },
    });
  };

  const columns = [
    { title: '标题', dataIndex: 'title', key: 'title' },
    { 
      title: '分类', 
      dataIndex: 'category', 
      key: 'category',
      render: (c) => c === 'dog' ? '狗狗' : c === 'cat' ? '猫咪' : '通用'
    },
    { title: '创建时间', dataIndex: 'created_at', key: 'created_at' },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => { setEditingGuide(record); form.setFieldsValue(record); setModalOpen(true); }}
            className="mr-2"
          >
            编辑
          </Button>
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </>
      ),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📚 饲养指南管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => { setEditingGuide(null); form.resetFields(); setModalOpen(true); }}
          className="bg-orange-500 border-orange-500"
        >
          新建指南
        </Button>
      </div>
      
      <Card>
        <Table
          dataSource={guides}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingGuide ? '编辑饲养指南' : '新建饲养指南'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); setEditingGuide(null); }}
        footer={null}
        width={700}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="请输入指南标题" />
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="dog">狗狗饲养</Select.Option>
              <Select.Option value="cat">猫咪饲养</Select.Option>
              <Select.Option value="general">通用指南</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="content" label="内容" rules={[{ required: true }]}>
            <Input.TextArea rows={10} placeholder="请输入指南内容 (支持Markdown格式)" />
          </Form.Item>
          <Form.Item>
            <div className="flex gap-3 justify-end">
              <Button onClick={() => { setModalOpen(false); form.resetFields(); }}>取消</Button>
              <Button type="primary" htmlType="submit" className="bg-orange-500 border-orange-500">
                保存
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default GuideAdmin;
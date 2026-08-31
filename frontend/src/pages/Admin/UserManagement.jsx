import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, Select, Switch, message, Tag } from 'antd';
import { UserOutlined, EditOutlined, LockOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { Option } = Select;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(false);
  const [resetPasswordModal, setResetPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form] = Form.useForm();
  const [passwordForm] = Form.useForm();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data.users);
    } catch (err) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      await api.put(`/admin/users/${userId}/status`, {
        status: currentStatus === 'active' ? 'disabled' : 'active'
      });
      message.success('用户状态已更新');
      fetchUsers();
    } catch (err) {
      message.error('更新失败');
    }
  };

  const handleUpdateUser = async (values) => {
    try {
      await api.put(`/admin/users/${selectedUser.id}`, values);
      message.success('用户信息已更新');
      setEditModal(false);
      form.resetFields();
      fetchUsers();
    } catch (err) {
      message.error(err.response?.data?.message || '更新失败');
    }
  };

  const handleResetPassword = async (values) => {
    try {
      await api.put(`/admin/users/${selectedUser.id}/password`, values);
      message.success('密码已重置');
      setResetPasswordModal(false);
      passwordForm.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message || '重置失败');
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username', key: 'username' },
    { title: '手机号', dataIndex: 'phone', key: 'phone' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '角色', dataIndex: 'role', key: 'role', render: (role) => (
      <Tag color={role === 'admin' ? 'red' : 'blue'}>{role === 'admin' ? '管理员' : '普通用户'}</Tag>
    )},
    { title: '注册时间', dataIndex: 'created_at', key: 'created_at', width: 180 },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status, record) => (
        <Switch
          checked={status === 'active'}
          checkedChildren="启用"
          unCheckedChildren="禁用"
          onChange={() => handleToggleStatus(record.id, status)}
        />
      )
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setSelectedUser(record);
              form.setFieldsValue(record);
              setEditModal(true);
            }}
          >
            编辑
          </Button>
          <Button
            size="small"
            icon={<LockOutlined />}
            onClick={() => {
              setSelectedUser(record);
              passwordForm.resetFields();
              setResetPasswordModal(true);
            }}
          >
            重置密码
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">👥 用户管理</h1>
      
      <Card>
        <Table
          dataSource={users}
          columns={columns}
          loading={loading}
          rowKey="id"
        />
      </Card>

      {/* 编辑用户弹窗 */}
      <Modal
        title="编辑用户"
        open={editModal}
        onCancel={() => setEditModal(false)}
        footer={null}
        width={500}
      >
        <Form
          form={form}
          onFinish={handleUpdateUser}
          layout="vertical"
        >
          <Form.Item name="username" label="用户名">
            <Input disabled />
          </Form.Item>

          <Form.Item name="phone" label="手机号">
            <Input />
          </Form.Item>

          <Form.Item name="email" label="邮箱">
            <Input />
          </Form.Item>

          <Form.Item name="role" label="角色">
            <Select>
              <Option value="user">普通用户</Option>
              <Option value="admin">管理员</Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setEditModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit" className="bg-orange-500 border-orange-500">
                保存
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* 重置密码弹窗 */}
      <Modal
        title="重置用户密码"
        open={resetPasswordModal}
        onCancel={() => setResetPasswordModal(false)}
        footer={null}
        width={500}
      >
        <Form
          form={passwordForm}
          onFinish={handleResetPassword}
          layout="vertical"
        >
          <Form.Item
            name="password"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '密码至少6位' }
            ]}
          >
            <Input.Password placeholder="请输入新密码" />
          </Form.Item>

          <Form.Item
            name="confirmPassword"
            label="确认密码"
            dependencies={['password']}
            rules={[
              { required: true, message: '请确认密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次密码输入不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-3">
              <Button onClick={() => setResetPasswordModal(false)}>取消</Button>
              <Button type="primary" htmlType="submit" className="bg-orange-500 border-orange-500">
                重置密码
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagement;
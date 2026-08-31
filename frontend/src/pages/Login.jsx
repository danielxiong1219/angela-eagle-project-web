import React, { useState } from 'react';
import { Button, Form, Input, Card, Alert, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const onFinish = async (values) => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await api.post('/auth/login', values);
      const { token, user } = res.data;
      login(token, user);
      message.success('登录成功');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || '登录失败，请检查用户名和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4">
      <Card className="w-full max-w-md shadow-xl">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🐾</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">登录账号</h1>
          <p className="text-gray-500">登录爱心救助站系统</p>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            className="mb-6"
            closable
            onClose={() => setError(null)}
          />
        )}

        <Form
          name="login"
          onFinish={onFinish}
          size="large"
          autoComplete="off"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input prefix={<UserOutlined />} placeholder="用户名" />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>

          <Form.Item className="mb-2">
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              className="w-full h-12 bg-orange-500 border-orange-500"
            >
              登录
            </Button>
          </Form.Item>

          <div className="text-center text-gray-500">
            还没有账号？ <Link to="/register" className="text-orange-500">立即注册</Link>
          </div>
        </Form>

        <div className="mt-6 p-3 bg-gray-50 rounded-lg text-sm text-gray-500 text-center">
          <p>测试管理员账号: admin / admin123</p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
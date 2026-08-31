import React, { useState, useEffect } from 'react';
import { 
  Card, Form, Input, Button, List, Spin, Empty, message, Tag 
} from 'antd';
import { SendOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { TextArea } = Input;

const Suggestions = () => {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/suggestions');
      setSuggestions(res.data.suggestions);
    } catch (err) {
      console.error('Failed to fetch suggestions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      await api.post('/suggestions', values);
      message.success('感谢您的建议!');
      form.resetFields();
      fetchSuggestions();
    } catch (err) {
      message.error(err.response?.data?.message || '提交失败');
    } finally {
      setSubmitting(false);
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
        <h1 className="text-3xl font-bold text-gray-800 mb-2">💬 建议反馈</h1>
        <p className="text-gray-500">您的建议对我们非常重要</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Submit Form */}
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">提交建议</h3>
          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
            size="large"
          >
            <Form.Item
              name="title"
              label="建议标题"
              rules={[{ required: true, message: '请输入建议标题' }]}
            >
              <Input placeholder="简要描述您的建议" />
            </Form.Item>

            <Form.Item
              name="content"
              label="详细内容"
              rules={[{ required: true, message: '请输入建议内容' }]}
            >
              <TextArea
                rows={6}
                placeholder="请详细描述您的建议..."
              />
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                className="bg-orange-500 border-orange-500 w-full"
                icon={<SendOutlined />}
              >
                提交建议
              </Button>
            </Form.Item>
          </Form>
        </Card>

        {/* Suggestions List */}
        <Card className="lg:col-span-3">
          <h3 className="text-lg font-semibold mb-4 text-gray-700">我的建议</h3>
          
          {suggestions.length === 0 ? (
            <Empty description="暂无建议记录" className="py-12" />
          ) : (
            <List
              dataSource={suggestions}
              renderItem={(item) => (
                <List.Item className="border-b pb-4">
                  <List.Item.Meta
                    title={
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.title}</span>
                        {item.reply ? (
                          <Tag color="green">已回复</Tag>
                        ) : (
                          <Tag color="orange">待回复</Tag>
                        )}
                      </div>
                    }
                    description={
                      <div className="text-gray-600">
                        <p className="mb-2">{item.content}</p>
                        {item.reply && (
                          <div className="bg-blue-50 p-3 rounded-lg text-sm mt-3">
                            <div className="text-blue-600 font-medium mb-1">管理员回复:</div>
                            {item.reply}
                          </div>
                        )}
                        <div className="text-xs text-gray-400 mt-2">
                          {new Date(item.created_at).toLocaleString('zh-CN')}
                        </div>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          )}
        </Card>
      </div>
    </div>
  );
};

export default Suggestions;
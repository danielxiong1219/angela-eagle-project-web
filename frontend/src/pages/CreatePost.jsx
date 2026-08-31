import React, { useState } from 'react';
import { Card, Form, Input, Select, Button, Radio, message, Upload } from 'antd';
import { useNavigate } from 'react-router-dom';
import { UploadOutlined } from '@ant-design/icons';
import api from '../services/api';

const { TextArea } = Input;

const CreatePost = () => {
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [postType, setPostType] = useState('rescue');
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (options) => {
    const { file, onSuccess, onError } = options;
    const formData = new FormData();
    formData.append('images', file);

    setUploading(true);
    try {
      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      onSuccess('ok');
      setFileList(prev => [...prev, {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: res.data.urls[0]
      }]);
      message.success('图片上传成功');
    } catch (err) {
      onError(err);
      message.error('图片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const images = fileList.filter(f => f.status === 'done').map(f => f.url);
      await api.post('/posts', {
        ...values,
        images
      });
      message.success('发布成功');
      navigate('/adopt');
    } catch (err) {
      message.error(err.response?.data?.message || '发布失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📝 发布救助信息</h1>

      <Card>
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          size="large"
          initialValues={{ post_type: 'rescue' }}
        >
          <Form.Item name="post_type" label="发布类型">
            <Radio.Group onChange={(e) => setPostType(e.target.value)}>
              <Radio value="rescue">救助求助</Radio>
              <Radio value="adopt">领养信息</Radio>
              <Radio value="found">寻主启事</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="title"
            label="标题"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input placeholder="简单描述这条信息的内容" maxLength={100} />
          </Form.Item>

          <Form.Item name="pet_type" label="宠物类型" rules={[{ required: true }]}>
            <Select placeholder="请选择宠物类型">
              <Select.Option value="cat">猫</Select.Option>
              <Select.Option value="dog">狗</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="gender" label="性别">
              <Select placeholder="请选择">
                <Select.Option value="male">公</Select.Option>
                <Select.Option value="female">母</Select.Option>
                <Select.Option value="unknown">未知</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item name="age" label="年龄">
              <Input placeholder="如: 约1岁" />
            </Form.Item>
          </div>

          <Form.Item name="location" label="发现地点/所在地区">
            <Input placeholder="请输入地点" />
          </Form.Item>

          <Form.Item
            name="contact_phone"
            label="联系电话"
            rules={[
              { required: true, message: '请输入联系电话' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码' }
            ]}
          >
            <Input placeholder="请输入您的联系电话" maxLength={11} />
          </Form.Item>

          <Form.Item label="上传图片">
            <Upload
              customRequest={handleUpload}
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList }) => setFileList(fileList)}
              multiple
              maxCount={3}
              accept="image/jpeg,image/jpg,image/png"
            >
              {fileList.length >= 3 ? null : (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传图片</div>
                </div>
              )}
            </Upload>
            <p className="text-gray-500 text-sm mt-2">最多上传3张图片，支持jpg/jpeg/png格式，单张最大5MB</p>
          </Form.Item>

          <Form.Item
            name="description"
            label="详细描述"
            rules={[{ required: true, message: '请输入详细描述' }]}
          >
            <TextArea
              rows={8}
              placeholder="请详细描述情况，包括：外貌特征、健康状况、性格特点等"
              showCount
              maxLength={2000}
            />
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-3">
              <Button onClick={() => navigate(-1)}>取消</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="bg-orange-500 border-orange-500"
              >
                发布
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};

export default CreatePost;
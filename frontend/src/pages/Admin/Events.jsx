import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Input, InputNumber, DatePicker, Space, Upload, message } from 'antd';
import { EyeOutlined, PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined } from '@ant-design/icons';
import api from '../../services/api';
import dayjs from 'dayjs';

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registrations, setRegistrations] = useState([]);
  const [registrationModal, setRegistrationModal] = useState(false);
  const [eventModal, setEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/events');
      setEvents(res.data.events);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRegistrations = async (eventId) => {
    try {
      const res = await api.get(`/admin/events/${eventId}/registrations`);
      setRegistrations(res.data.registrations);
      setRegistrationModal(true);
    } catch (err) {
      message.error('获取报名名单失败');
    }
  };

  const columns = [
    { title: '活动名称', dataIndex: 'title', key: 'title' },
    { title: '时间', dataIndex: 'event_date', key: 'event_date' },
    { title: '地点', dataIndex: 'location', key: 'location' },
    { title: '报名人数', dataIndex: 'registrationCount', key: 'registrationCount' },
    { title: '最大人数', dataIndex: 'max_participants', key: 'max_participants' },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <Space size="small">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => fetchRegistrations(record.id)}
          >
            查看报名
          </Button>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingEvent(record);
              form.setFieldsValue({
                ...record,
                event_date: dayjs(record.event_date, 'YYYY-MM-DD HH:mm')
              });
              setEventModal(true);
            }}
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
        </Space>
      ),
    },
  ];

  const regColumns = [
    { title: '姓名', dataIndex: 'user_name', key: 'user_name' },
    { title: '电话', dataIndex: 'user_phone', key: 'user_phone' },
    { title: '报名时间', dataIndex: 'created_at', key: 'created_at' },
  ];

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
      setFileList([{
        uid: file.uid,
        name: file.name,
        status: 'done',
        url: res.data.urls[0]
      }]);
      message.success('封面图上传成功');
    } catch (err) {
      onError(err);
      message.error('图片上传失败');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      const coverImage = fileList.find(f => f.status === 'done')?.url;
      const formattedValues = {
        ...values,
        event_date: values.event_date.format('YYYY-MM-DD HH:mm'),
        cover_image: coverImage
      };

      if (editingEvent) {
        await api.put(`/admin/events/${editingEvent.id}`, formattedValues);
        message.success('活动更新成功');
      } else {
        await api.post('/admin/events', formattedValues);
        message.success('活动创建成功');
      }

      setEventModal(false);
      form.resetFields();
      setFileList([]);
      setEditingEvent(null);
      fetchEvents();
    } catch (err) {
      message.error(err.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '删除确认',
      content: '确定要删除这个活动吗？所有报名记录也会被删除。',
      okText: '确定删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: async () => {
        try {
          await api.delete(`/admin/events/${id}`);
          message.success('活动已删除');
          fetchEvents();
        } catch (err) {
          message.error('删除失败');
        }
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📅 活动管理</h1>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingEvent(null);
            form.resetFields();
            setEventModal(true);
          }}
          className="bg-orange-500 border-orange-500"
        >
          新建活动
        </Button>
      </div>
      
      <Card>
        <Table
          dataSource={events}
          columns={columns}
          loading={loading}
          rowKey="id"
        />
      </Card>

      <Modal
        title="活动报名名单"
        open={registrationModal}
        onCancel={() => setRegistrationModal(false)}
        footer={null}
        width={700}
      >
        <Table
          dataSource={registrations}
          columns={regColumns}
          rowKey="id"
          pagination={false}
        />
      </Modal>

      {/* 活动创建/编辑弹窗 */}
      <Modal
        title={editingEvent ? '编辑活动' : '新建活动'}
        open={eventModal}
        onCancel={() => {
          setEventModal(false);
          form.resetFields();
          setEditingEvent(null);
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
        >
          <Form.Item
            name="title"
            label="活动名称"
            rules={[{ required: true, message: '请输入活动名称' }]}
          >
            <Input placeholder="请输入活动名称" maxLength={100} />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="event_date"
              label="活动时间"
              rules={[{ required: true, message: '请选择活动时间' }]}
            >
              <DatePicker
                showTime
                style={{ width: '100%' }}
                format="YYYY-MM-DD HH:mm"
                placeholder="选择活动时间"
              />
            </Form.Item>

            <Form.Item
              name="max_participants"
              label="最大报名人数"
              rules={[{ required: true, message: '请输入最大报名人数' }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} placeholder="不限请填0" />
            </Form.Item>
          </div>

          <Form.Item
            name="location"
            label="活动地点"
            rules={[{ required: true, message: '请输入活动地点' }]}
          >
            <Input placeholder="请输入活动地点" />
          </Form.Item>

          <Form.Item
            name="description"
            label="活动描述"
            rules={[{ required: true, message: '请输入活动描述' }]}
          >
            <Input.TextArea rows={4} placeholder="请详细描述活动内容" maxLength={1000} />
          </Form.Item>

          <Form.Item label="活动封面图">
            <Upload
              customRequest={handleUpload}
              listType="picture-card"
              fileList={fileList}
              onChange={({ fileList }) => setFileList(fileList)}
              maxCount={1}
              accept="image/jpeg,image/jpg,image/png"
            >
              {fileList.length >= 1 ? null : (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传封面图</div>
                </div>
              )}
            </Upload>
            <p className="text-gray-500 text-sm mt-2">支持jpg/jpeg/png格式，最大5MB</p>
          </Form.Item>

          <Form.Item>
            <div className="flex justify-end gap-3">
              <Button onClick={() => {
                setEventModal(false);
                form.resetFields();
                setEditingEvent(null);
              }}>
                取消
              </Button>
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

export default AdminEvents;

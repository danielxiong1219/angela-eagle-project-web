import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Modal, Form, Select, Input, message, Tag } from 'antd';
import { EyeOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import api from '../../services/api';

const { TextArea } = Input;
const { Option } = Select;

const statusMap = {
  pending: { label: '待审核', color: 'orange' },
  approved: { label: '已通过', color: 'green' },
  rejected: { label: '已拒绝', color: 'red' }
};

const AdminAdoptApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailModal, setDetailModal] = useState(false);
  const [auditModal, setAuditModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/adopt/admin/list');
      setApplications(res.data.applications);
    } catch (err) {
      message.error('获取领养申请列表失败');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: '申请日期', dataIndex: 'created_at', key: 'created_at', width: 180 },
    { title: '申请人', dataIndex: 'applicant_username', key: 'applicant_username' },
    { title: '申请领养', dataIndex: 'post_title', key: 'post_title' },
    { title: '姓名', dataIndex: 'name', key: 'name' },
    { title: '电话', dataIndex: 'phone', key: 'phone' },
    { 
      title: '状态', 
      dataIndex: 'status', 
      key: 'status',
      render: (status) => <Tag color={statusMap[status]?.color}>{statusMap[status]?.label}</Tag>
    },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedApplication(record);
              setDetailModal(true);
            }}
          >
            详情
          </Button>
          {record.status === 'pending' && (
            <>
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => {
                  setSelectedApplication(record);
                  form.setFieldsValue({ status: 'approved', reply: '' });
                  setAuditModal(true);
                }}
                className="bg-green-500 border-green-500"
              >
                通过
              </Button>
              <Button
                size="small"
                danger
                icon={<CloseOutlined />}
                onClick={() => {
                  setSelectedApplication(record);
                  form.setFieldsValue({ status: 'rejected', reply: '' });
                  setAuditModal(true);
                }}
              >
                拒绝
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const handleAudit = async (values) => {
    try {
      await api.put(`/adopt/admin/${selectedApplication.id}/audit`, values);
      message.success('审核完成');
      setAuditModal(false);
      form.resetFields();
      fetchApplications();
    } catch (err) {
      message.error(err.response?.data?.message || '审核失败');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🏠 领养申请管理</h1>
      
      <Card>
        <Table
          dataSource={applications}
          columns={columns}
          loading={loading}
          rowKey="id"
        />
      </Card>

      {/* 申请详情弹窗 */}
      <Modal
        title="领养申请详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={null}
        width={700}
      >
        {selectedApplication && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-500 text-sm">申请人账号</label>
                <div className="font-medium">{selectedApplication.applicant_username}</div>
              </div>
              <div>
                <label className="text-gray-500 text-sm">申请领养</label>
                <div className="font-medium">{selectedApplication.post_title}</div>
              </div>
              <div>
                <label className="text-gray-500 text-sm">姓名</label>
                <div className="font-medium">{selectedApplication.name}</div>
              </div>
              <div>
                <label className="text-gray-500 text-sm">电话</label>
                <div className="font-medium">{selectedApplication.phone}</div>
              </div>
              <div>
                <label className="text-gray-500 text-sm">邮箱</label>
                <div className="font-medium">{selectedApplication.email}</div>
              </div>
              <div>
                <label className="text-gray-500 text-sm">申请时间</label>
                <div className="font-medium">{selectedApplication.created_at}</div>
              </div>
            </div>
            <div>
              <label className="text-gray-500 text-sm">家庭住址</label>
              <div className="font-medium">{selectedApplication.address}</div>
            </div>
            <div>
              <label className="text-gray-500 text-sm">养宠经验</label>
              <div className="font-medium">
                {selectedApplication.has_experience === 'yes' ? '有，正在养宠' : 
                 selectedApplication.has_experience === 'past' ? '以前养过' : '没有养宠经验'}
              </div>
            </div>
            {selectedApplication.remarks && (
              <div>
                <label className="text-gray-500 text-sm">其他说明</label>
                <div className="font-medium">{selectedApplication.remarks}</div>
              </div>
            )}
            {selectedApplication.admin_reply && (
              <div className="bg-blue-50 p-3 rounded-lg">
                <label className="text-gray-500 text-sm">管理员回复</label>
                <div className="font-medium">{selectedApplication.admin_reply}</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* 审核弹窗 */}
      <Modal
        title="审核领养申请"
        open={auditModal}
        onCancel={() => setAuditModal(false)}
        footer={null}
        width={500}
      >
        {selectedApplication && (
          <Form
            form={form}
            onFinish={handleAudit}
            layout="vertical"
          >
            <Form.Item
              name="status"
              label="审核结果"
              rules={[{ required: true, message: '请选择审核结果' }]}
            >
              <Select>
                <Option value="approved">✅ 通过申请</Option>
                <Option value="rejected">❌ 拒绝申请</Option>
              </Select>
            </Form.Item>

            <Form.Item
              name="reply"
              label="回复内容"
              rules={[{ required: true, message: '请输入回复内容' }]}
            >
              <TextArea rows={4} placeholder="请输入对申请人的回复内容" maxLength={500} />
            </Form.Item>

            <Form.Item>
              <div className="flex justify-end gap-3">
                <Button onClick={() => setAuditModal(false)}>取消</Button>
                <Button type="primary" htmlType="submit" className="bg-orange-500 border-orange-500">
                  提交审核
                </Button>
              </div>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default AdminAdoptApplications;
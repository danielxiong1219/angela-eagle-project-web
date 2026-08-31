import React, { useState, useEffect } from 'react';
import {
  Card, Table, Button, Form, Input, InputNumber, Select, DatePicker, Modal, Statistic, Row, Col, message
} from 'antd';
import {
  PlusOutlined,
  DollarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ExportOutlined
} from '@ant-design/icons';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const Finance = () => {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [recordsRes, statsRes] = await Promise.all([
        api.get('/admin/finance'),
        api.get('/admin/finance/stats')
      ]);
      setRecords(recordsRes.data.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Failed to fetch finance data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values) => {
    try {
      if (editingRecord) {
        await api.put(`/admin/finance/${editingRecord.id}`, values);
        message.success('修改成功');
      } else {
        await api.post('/admin/finance', values);
        message.success('添加成功');
      }
      setModalOpen(false);
      form.resetFields();
      setEditingRecord(null);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || '操作失败');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/admin/finance/${id}`);
      message.success('删除成功');
      fetchData();
    } catch (err) {
      message.error('删除失败');
    }
  };

  const columns = [
    { title: '日期', dataIndex: 'date', key: 'date' },
    { title: '类型', dataIndex: 'type', key: 'type', render: (t) => t === 'income' ? '收入' : '支出' },
    { title: '分类', dataIndex: 'category', key: 'category' },
    { title: '金额', dataIndex: 'amount', key: 'amount', render: (a) => `¥${a.toFixed(2)}` },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '操作',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button size="small" onClick={() => { setEditingRecord(record); form.setFieldsValue(record); setModalOpen(true); }}>
            编辑
          </Button>
          <Button size="small" danger onClick={() => handleDelete(record.id)}>
            删除
          </Button>
        </>
      ),
    },
  ];

  const chartData = {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
    datasets: [
      {
        label: '收入',
        data: [12000, 19000, 15000, 25000, 22000, stats.totalIncome || 30000],
        borderColor: '#52c41a',
        backgroundColor: 'rgba(82, 196, 26, 0.1)',
        tension: 0.4,
      },
      {
        label: '支出',
        data: [8000, 12000, 10000, 15000, 13000, stats.totalExpense || 18000],
        borderColor: '#ff4d4f',
        backgroundColor: 'rgba(255, 77, 79, 0.1)',
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">💰 财务管理</h1>
        <div className="flex gap-2">
          <Button icon={<ExportOutlined />}>导出CSV</Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => { setEditingRecord(null); form.resetFields(); setModalOpen(true); }}
            className="bg-orange-500 border-orange-500"
          >
            添加记录
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总收入"
              value={stats.totalIncome || 0}
              precision={2}
              prefix={
                <span className="mr-1">
                  <ArrowUpOutlined />
                  ¥
                </span>
              }
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="总支出"
              value={stats.totalExpense || 0}
              precision={2}
              prefix={
                <span className="mr-1">
                  <ArrowDownOutlined />
                  ¥
                </span>
              }
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="结余"
              value={(stats.totalIncome || 0) - (stats.totalExpense || 0)}
              precision={2}
              prefix={
                <span className="mr-1">
                  <DollarOutlined />
                  ¥
                </span>
              }
            />
          </Card>
        </Col>
      </Row>

      {/* Chart */}
      <Card className="mb-6">
        <h3 className="text-lg font-semibold mb-4">收支趋势</h3>
        <Line data={chartData} height={80} />
      </Card>

      {/* Table */}
      <Card>
        <Table
          dataSource={records}
          columns={columns}
          loading={loading}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Modal */}
      <Modal
        title={editingRecord ? '编辑财务记录' : '添加财务记录'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); form.resetFields(); setEditingRecord(null); }}
        footer={null}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item name="date" label="日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select>
              <Select.Option value="income">收入</Select.Option>
              <Select.Option value="expense">支出</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="category" label="分类" rules={[{ required: true }]}>
            <Input placeholder="如: 捐款、医疗、粮食等" />
          </Form.Item>
          <Form.Item name="amount" label="金额" rules={[{ required: true }]}>
            <InputNumber min={0.01} style={{ width: '100%' }} prefix="¥" step={0.01} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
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

export default Finance;
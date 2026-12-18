import { useState, useEffect } from 'react';
import { Table, Tag, Button, Modal, Form, DatePicker, Input, Select, message, Space, Card, Row, Col, Statistic } from 'antd';
import {
  PlusOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
} from '@ant-design/icons';
import api from '../api/axios';
import { getCurrentUser } from '../auth';
import { getErrorMessage } from '../api/errors';
import dayjs from 'dayjs';

const statusColors = {
  Pending: 'gold',
  Approved: 'green',
  Rejected: 'red',
  Cancelled: 'default',
};

const LEAVE_TYPES = [
  { value: 0, name: 'Vacation', label: 'VL - Vacation Leave' },
  { value: 1, name: 'Sick', label: 'SL - Sick Leave' },
  { value: 2, name: 'Emergency', label: 'EL - Emergency Leave' },
  { value: 3, name: 'Personal', label: 'PL - Personal Leave' },
];

const SUMMARY = [
  { status: 'Pending', icon: <ClockCircleOutlined />, color: '#faad14' },
  { status: 'Approved', icon: <CheckCircleOutlined />, color: '#52c41a' },
  { status: 'Rejected', icon: <CloseCircleOutlined />, color: '#ff4d4f' },
  { status: 'Cancelled', icon: <StopOutlined />, color: '#8c8c8c' },
];


function Dashboard() {
  const currentUser = getCurrentUser();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [form] = Form.useForm();

  // Bumping reloadKey makes the effect below fetch the requests again
  const [reloadKey, setReloadKey] = useState(0);
  const loadRequests = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    api.get('/LeaveRequests')
      .then((res) => setRequests(res.data))
      .catch(() => message.error('Failed to load leave requests.'))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const handleCreate = async (values) => {
    try {
      await api.post('/LeaveRequests', {
        leaveType: values.leaveType,
        startDate: values.startDate.format('YYYY-MM-DD'),
        endDate: values.endDate.format('YYYY-MM-DD'),
        reason: values.reason,
      });
      message.success('Leave request submitted.');
      setModalOpen(false);
      form.resetFields();
      loadRequests();
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to submit request.'));
    }
  };

  const handleAction = async (id, action) => {
    try {
      await api.post(`/LeaveRequests/${id}/${action}`, { note: '' });
      message.success(`Request ${action}d.`);
      loadRequests();
    } catch (err) {
      message.error(getErrorMessage(err, `Failed to ${action}.`));
    }
  };

  const columns = [
    { title: 'Req No.', dataIndex: 'id', render: (id) => `LR-${String(id).padStart(6, '0')}` },
    { title: 'Requester', dataIndex: 'requesterName' },
    { title: 'Leave Type', dataIndex: 'leaveType', render: (type) => LEAVE_TYPES.find(t => t.name === type)?.label || type },
    { title: 'Date Filed', dataIndex: 'createdAt', width: 180, render: (value) => dayjs(value).format('YYYY-MM-DD hh:mm A'), },
    { title: 'Start', dataIndex: 'startDate' },
    { title: 'End', dataIndex: 'endDate' },
    { title: 'Reason', dataIndex: 'reason' },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (status) => <Tag color={statusColors[status]}>{status}</Tag>,
    },
    { title: 'Approver', dataIndex: 'approverName' },
    {
      title: 'Actions', key: 'actions',
      render: (_, record) => {
        if (record.status !== 'Pending') return null;
        const isOwner = currentUser?.id === record.requesterId;
        const isSupervisor = currentUser?.role === 'Supervisor';
        return (
          <Space>
            {isSupervisor && !isOwner && (
              <>
                <Button size="small" onClick={() => handleAction(record.id, 'approve')}>Approve</Button>
                <Button size="small" onClick={() => handleAction(record.id, 'reject')}>Reject</Button>
              </>
            )}
            {isOwner && (
              <Button size="small" danger onClick={() => handleAction(record.id, 'cancel')}>Cancel</Button>
            )}
          </Space>
        );
      },
    },
  ].filter((col) => !(currentUser?.role === 'Admin' && col.key === 'actions')); // Hide action column for admins

  // Count requests per status, e.g. { Pending: 6, Approved: 14 }
  const counts = requests.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1;
    return acc;
  }, {});

  const visibleRequests =
    statusFilter === 'All' ? requests : requests.filter((r) => r.status === statusFilter);



  return (
    <>
      <h2 style={{ marginTop: 0 }}>Leave Requests</h2>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {SUMMARY.map((s) => (
          <Col xs={12} md={6} key={s.status}>
            <Card
              hoverable
              onClick={() => setStatusFilter(statusFilter === s.status ? 'All' : s.status)}
              style={statusFilter === s.status ? { borderColor: s.color } : undefined}
            >
              <Statistic
                title={s.status}
                value={counts[s.status] || 0}
                prefix={<span style={{ color: s.color }}>{s.icon}</span>}
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Card
        title={statusFilter === 'All' ? 'All requests' : `${statusFilter} requests`}

        extra={
          currentUser?.role !== 'Admin' && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
              New Leave Request
            </Button>
          )
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={visibleRequests}
          loading={loading}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title="New Leave Request"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreate}>

          <Form.Item
            label="Leave Type"
            name="leaveType"
            rules={[{ required: true, message: 'Please select a leave type' }]}>
            <Select options={LEAVE_TYPES} placeholder="Select a leave type" />
          </Form.Item>

          <Form.Item
            label="Start Date"
            name="startDate"
            rules={[{ required: true, message: 'Please select a start date' }]}>
            <DatePicker style={{ width: '100%' }} inputReadOnly placeholder="Pick a date" />
          </Form.Item>

          <Form.Item
            label="End Date"
            name="endDate"
            dependencies={['startDate']}
            rules={[
              { required: true, message: 'Please select an end date' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const start = getFieldValue('startDate');
                  if (!value || !start || !value.isBefore(start, 'day'))
                    return Promise.resolve();
                  return Promise.reject(new Error('End date cannot be earlier than start date.'));
                },
              }),
            ]}
          >
            <DatePicker style={{ width: '100%' }} inputReadOnly placeholder="Pick a date" />
          </Form.Item>

          <Form.Item
            label="Reason"
            name="reason"
            rules={[{ required: true, whitespace: true, message: 'Please enter a reason' },
            { max: 500, message: 'Reason must be 500 characters or less.' }]}>
            <Input.TextArea showCount maxLength={500} />
          </Form.Item>

        </Form>
      </Modal>
    </>
  );
}

export default Dashboard;
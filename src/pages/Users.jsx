import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { Table, Tag, Button, Modal, Form, Input, Select, Popconfirm, message, Space, Card, Avatar, DatePicker } from 'antd';
import { UserAddOutlined, EditOutlined, KeyOutlined, DeleteOutlined } from '@ant-design/icons';
import api from '../api/axios';
import { getCurrentUser } from '../auth';
import { getErrorMessage } from '../api/errors';
import dayjs from 'dayjs';

const ROLE_OPTIONS = [
  { value: 0, label: 'Admin' },
  { value: 1, label: 'Staff' },
  { value: 2, label: 'Supervisor' },
];
const ROLE_VALUE = { Admin: 0, Staff: 1, Supervisor: 2 };
const ROLE_COLOR = { Admin: 'red', Staff: 'blue', Supervisor: 'green' };

function Users() {
  const currentUser = getCurrentUser();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [pwUser, setPwUser] = useState(null);
  const [form] = Form.useForm();
  const [pwForm] = Form.useForm();

  // Bumping reloadKey makes the effect below fetch the users again
  const [reloadKey, setReloadKey] = useState(0);
  const loadUsers = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    api.get('/User')
      .then((res) => setUsers(res.data))
      .catch(() => message.error('Failed to load users.'))
      .finally(() => setLoading(false));
  }, [reloadKey]);

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    setFormOpen(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    form.setFieldsValue({
      fullName: user.fullName,
      email: user.email,
      role: ROLE_VALUE[user.role],
      hireDate: user.hireDate ? dayjs(user.hireDate) : null,
    });
    setFormOpen(true);
  };

  const handleSave = async (values) => {
    // The API expects the date as "YYYY-MM-DD"
    const body = { ...values, hireDate: values.hireDate.format('YYYY-MM-DD') };
    try {
      if (editing) {
        await api.put(`/User/${editing.id}`, body);
        message.success('User updated.');
      } else {
        await api.post('/User', body);
        message.success('User created.');
      }
      setFormOpen(false);
      loadUsers();
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to save user.'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/User/${id}`);
      message.success('User deleted.');
      loadUsers();
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to delete user.'));
    }
  };

  const handleSetPassword = async (values) => {
    try {
      await api.post(`/User/${pwUser.id}/set-password`, { newPassword: values.newPassword });
      message.success('Password updated.');
      setPwUser(null);
    } catch (err) {
      message.error(getErrorMessage(err, 'Failed to set password.'));
    }
  };

  const columns = [
    { title: 'Id', dataIndex: 'id' },
    {
      title: 'Name',
      dataIndex: 'fullName',
      render: (name) => (
        <Space>
          <Avatar size="small" style={{ backgroundColor: '#4f46e5' }}>
            {name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase()}
          </Avatar>
          {name}
        </Space>
      ),
    }, { title: 'Email', dataIndex: 'email' },
    {
      title: 'Role',
      dataIndex: 'role',
      render: (role) => <Tag color={ROLE_COLOR[role]}>{role}</Tag>,
    },
    {
      title: 'Hire Date',
      dataIndex: 'hireDate',
      render: (value, record) => (value ? `${value} (${record.yearsOfService} yr)` : '-'),
    },
    {
      title: 'Date Created',
      dataIndex: 'createdAt',
      width: 180,
      render: (value) => dayjs(value).format('YYYY-MM-DD hh:mm A'),
    },
    {
      title: 'Last Update',
      dataIndex: 'updatedAt',
      width: 180,
      render: (value) => (value ? dayjs(value).format('YYYY-MM-DD hh:mm A') : '-'),
    },
    {
      title: 'Actions',
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>Edit</Button>
          <Button size="small" icon={<KeyOutlined />} onClick={() => setPwUser(record)}>Set Password</Button>
          <Popconfirm title="Delete this user?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />} disabled={record.id === currentUser?.id}>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (currentUser?.role !== 'Admin') return <Navigate to="/" replace />;

  return (
    <>
      <h2 style={{ marginTop: 0 }}>Users</h2>

      <Card
        title="All users"
        extra={
          <Button type="primary" icon={<UserAddOutlined />} onClick={openAdd}>
            Add User
          </Button>
        }
      >
        <Table
          rowKey="id"
          columns={columns}
          dataSource={users}
          loading={loading}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      <Modal
        title={editing ? 'Edit User' : 'Add User'}
        open={formOpen}
        forceRender
        onCancel={() => setFormOpen(false)}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>

          <Form.Item label="Full Name" name="fullName"
            rules={[
              { required: true, whitespace: true, message: 'Please enter a full name' },
              { min: 2, max: 100, message: 'Full name must be between 2 and 100 characters.' }
            ]}>
            <Input />
          </Form.Item>

          <Form.Item label="Email" name="email"
            rules={[
              { required: true, whitespace: true, message: 'Please enter an email' },
              { type: 'email', message: 'Please enter a valid email' },
              { max: 256, message: 'Email must be 256 characters or less.' }
            ]}>
            <Input />
          </Form.Item>

          <Form.Item label="Role" name="role"
            rules={[
              { required: true, message: 'Please enter a role' },

            ]}>
            <Select options={ROLE_OPTIONS} />
          </Form.Item>

          <Form.Item label="Hire Date" name="hireDate"
            rules={[{ required: true, message: 'Please choose a hire date' }]}>
            <DatePicker inputReadOnly style={{ width: '100%' }}
              disabledDate={(d) => d && d.isAfter(dayjs(), 'day')} />
          </Form.Item>
          
          {!editing && (
            <Form.Item
              label="Password" name="password"
              rules={[
                { required: true, whitespace: true, message: 'Please enter a password' },
                { min: 8, max: 100, message: 'Password must be 8 to 100 characters.' }
              ]}>
              <Input.Password />
            </Form.Item>

          )}
        </Form>
      </Modal>

      <Modal
        title={`Set password: ${pwUser?.fullName ?? ''}`}
        open={!!pwUser}
        forceRender
        afterClose={() => pwForm.resetFields()}
        onCancel={() => setPwUser(null)}
        onOk={() => pwForm.submit()}
      >
        <Form form={pwForm} layout="vertical" onFinish={handleSetPassword}>

          <Form.Item label="New Password" name="newPassword"
            rules={[
              { required: true, message: 'Please enter a new password' },
              { min: 8, max: 100, message: 'Password must be 8 to 100 characters.' }
            ]}>
            <Input.Password />
          </Form.Item>


        </Form>
      </Modal>
    </>
  );
}

export default Users;
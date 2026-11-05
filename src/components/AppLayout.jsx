import { Layout, Menu, Button, Space, Tag } from 'antd';
import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser } from '../auth';

const { Header, Sider, Content } = Layout;

function AppLayout() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return <Navigate to="/login" replace />;

  const items = [
    { key: '/', label: 'Leave Requests' },
    ...(user.role === 'Admin' ? [{ key: '/users', label: 'Users' }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider>
        <div style={{ color: 'white', padding: 16, fontWeight: 600 }}>Leave Approval</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Space>
            <span style={{ color: 'white' }}>{user.name}</span>
            <Tag color="blue">{user.role}</Tag>
            <Button onClick={handleLogout}>Logout</Button>
          </Space>
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default AppLayout;
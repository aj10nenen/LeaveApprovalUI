import { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Space, Tag, theme } from 'antd';
import {
  CalendarOutlined,
  FileTextOutlined,
  TeamOutlined,
  LogoutOutlined,
  DownOutlined,
} from '@ant-design/icons';
import { Outlet, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser } from '../auth';

const { Header, Sider, Content } = Layout;

function AppLayout() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();

  if (!user) return <Navigate to="/login" replace />;

  const items = [
    { key: '/', icon: <FileTextOutlined />, label: 'Leave Requests' },
    ...(user.role === 'Admin' ? [{ key: '/users', icon: <TeamOutlined />, label: 'Users' }] : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const userMenu = {
    items: [{ key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true }],
    onClick: ({ key }) => {
      if (key === 'logout') handleLogout();
    },
  };

  // First letters of the name, e.g. "Supervisor One" -> "SO"
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        trigger={null}
        onClick={() => setCollapsed((c) => !c)}
        style={{ cursor: 'pointer' }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 24px',
            color: '#fff',
            fontWeight: 600,
            fontSize: 16,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          <CalendarOutlined style={{ fontSize: 20 }} />
          {!collapsed && 'Leave Approval'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={({ key, domEvent }) => {
            domEvent.stopPropagation();
            navigate(key);
          }}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <Dropdown menu={userMenu} trigger={['click']}>
            <Space style={{ cursor: 'pointer' }}>
              <Avatar style={{ backgroundColor: token.colorPrimary }}>{initials}</Avatar>
              <span>{user.name}</span>
              <Tag color="purple">{user.role}</Tag>
              <DownOutlined style={{ fontSize: 12 }} />
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default AppLayout;
import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Typography, Avatar, Space, ConfigProvider } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  HomeOutlined,
  AccountBookOutlined,
  DollarOutlined,
  LogoutOutlined,
  FileProtectOutlined,
  UserOutlined
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const TenantLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { key: '/tenant/contracts', icon: <FileProtectOutlined />, label: 'Hợp đồng' },
    { key: '/tenant/rooms', icon: <HomeOutlined />, label: 'Phòng của tôi' },
    { key: '/tenant/invoices', icon: <AccountBookOutlined />, label: 'Hóa đơn của tôi' },
    { key: '/tenant/payments', icon: <DollarOutlined />, label: 'Lịch sử giao dịch' },
    { key: '/tenant/profile', icon: <UserOutlined />, label: 'Thông tin cá nhân' },
  ];

  // Lấy key đang active
  const getSelectedKey = () => {
    return location.pathname;
  };

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#42b87a', borderRadius: 12 } }}>
      <Layout style={{ minHeight: '100vh', background: '#f5f7fa' }}>

        {/* TOPBAR HEADER - Cố định trên cả Mobile và Desktop */}
        <Header style={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid rgba(0,0,0,0.06)',
          padding: isMobile ? '0 16px' : '0 24px',
          height: 64,
          lineHeight: '64px'
        }}>
          <Space align="center" style={{ cursor: 'pointer' }} onClick={() => navigate('/tenant/rooms')}>
            <div style={{
              background: 'linear-gradient(135deg, #42b87a, #339966)',
              width: 36,
              height: 36,
              borderRadius: 10,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 10px rgba(66, 184, 122, 0.3)'
            }}>
              <Title level={4} style={{ color: '#fff', margin: 0, fontWeight: 'bold' }}>TC</Title>
            </div>
            {!isMobile && (
              <Title level={4} style={{ color: '#333', margin: 0, fontWeight: 700, letterSpacing: '0.5px' }}>
                TroCare <span style={{ color: '#42b87a', fontSize: '14px', fontWeight: 500 }}>Tenant</span>
              </Title>
            )}
          </Space>

          {/* Menu ngang cho màn hình Desktop */}
          {!isMobile && (
            <Menu
              mode="horizontal"
              selectedKeys={[getSelectedKey()]}
              items={navItems}
              onClick={({ key }) => navigate(key)}
              style={{
                borderBottom: 'none',
                background: 'transparent',
                flexGrow: 1,
                justifyContent: 'center',
                maxWidth: 650
              }}
            />
          )}

          {/* User profile & Nút Logout */}
          <Space size={isMobile ? 'small' : 'middle'}>
            <Space size="small">
              <Avatar
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'Tenant'}`}
                style={{ backgroundColor: '#e6f7ff', border: '1px solid #42b87a' }}
              />
              {!isMobile && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 'normal' }}>
                  <Text strong style={{ fontSize: 13 }}>{user?.username}</Text>
                  <Text type="secondary" style={{ fontSize: 11 }}>Khách thuê</Text>
                </div>
              )}
            </Space>
            <Button
              type="text"
              danger
              icon={<LogoutOutlined />}
              onClick={logout}
              title="Đăng xuất"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {!isMobile && "Đăng xuất"}
            </Button>
          </Space>
        </Header>

        {/* CONTENT CHÍNH */}
        <Content style={{
          padding: isMobile ? '16px 12px 90px 12px' : '24px 24px 40px 24px',
          maxWidth: 1200,
          margin: '0 auto',
          width: '100%',
          minHeight: 'calc(100vh - 64px)'
        }}>
          <Outlet />
        </Content>

        {/* BOTTOM NAVIGATION - Chỉ hiển thị trên Mobile */}
        {isMobile && (
          <div style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            height: 64,
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderTop: '1px solid rgba(0,0,0,0.06)',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            zIndex: 1000,
            boxShadow: '0 -4px 12px rgba(0,0,0,0.03)',
            paddingBottom: 'safe-area-inset-bottom' // Tối ưu cho thiết bị tai thỏ iOS
          }}>
            {navItems.map((item) => {
              const isActive = getSelectedKey() === item.key;
              return (
                <div
                  key={item.key}
                  onClick={() => navigate(item.key)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: isActive ? '#42b87a' : '#8c8c8c',
                    width: '20%',
                    transition: 'all 0.2s'
                  }}
                >
                  <span style={{ fontSize: 20, marginBottom: 4 }}>{item.icon}</span>
                  <span style={{ fontSize: 10, fontWeight: isActive ? 600 : 400, textAlign: 'center', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', width: '100%' }}>{item.label}</span>
                </div>
              );
            })}
          </div>
        )}

      </Layout>
    </ConfigProvider>
  );
};

export default TenantLayout;

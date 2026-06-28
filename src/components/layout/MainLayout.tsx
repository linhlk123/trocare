import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, Typography, Avatar, ConfigProvider, Space, Badge, Tooltip } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  DashboardOutlined, HomeOutlined, UserOutlined, 
  FileTextOutlined, AccountBookOutlined, ApiOutlined,
  DollarOutlined, SearchOutlined, BellOutlined, MenuOutlined,
  IdcardOutlined, LogoutOutlined
} from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import './layout.css';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

const MainLayout: React.FC = () => {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false); // Trạng thái riêng cho panel phải
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Tự động thu gọn dựa trên kích thước màn hình
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setLeftCollapsed(true);
        setRightCollapsed(true); // Mobile thì đóng cả 2
      } else if (width < 1200) {
        setLeftCollapsed(false);
        setRightCollapsed(true); // Màn hình vừa thì đóng bên phải cho rộng chỗ
      } else {
        setLeftCollapsed(false);
        setRightCollapsed(false); // Màn hình to thì mở hết
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const menuItems = [
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: 'Dashboard' },
    { key: '/admin/rooms', icon: <HomeOutlined />, label: 'Quản lý phòng' },
    { key: '/admin/tenants', icon: <UserOutlined />, label: 'Khách thuê' },
    { key: '/admin/contracts', icon: <FileTextOutlined />, label: 'Hợp đồng' },
    { key: '/admin/utility-readings', icon: <ApiOutlined />, label: 'Điện nước' },
    { key: '/invoices', icon: <AccountBookOutlined />, label: 'Hóa đơn' },
    { key: '/admin/payments', icon: <DollarOutlined />, label: 'Thanh toán' },
  ];

  const getSelectedKey = () => {
    // Để active đúng menu item khi ở các trang con (ví dụ /admin/rooms/new hay /admin/rooms/1)
    const pathname = location.pathname;
    const matchedItem = menuItems.find(item => {
      if (item.key === '/admin/dashboard') {
        return pathname === '/admin/dashboard';
      }
      return pathname.startsWith(item.key);
    });
    return matchedItem ? matchedItem.key : '/admin/dashboard';
  };

  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#42b87a', borderRadius: 12 } }}>
      <Layout className="app-layout">
        
        {/* SIDEBAR TRÁI */}
        <Sider 
          trigger={null} 
          collapsible 
          collapsed={leftCollapsed}
          width={240}
          className="custom-sider"
        >
          <div style={{ padding: '32px 24px', textAlign: 'center', height: 96 }}>
            <Title level={leftCollapsed ? 4 : 2} style={{ color: '#fff', margin: 0, fontWeight: 'bold' }}>
              {leftCollapsed ? 'TC' : 'TroCare'}
            </Title>
          </div>

          <Menu
            mode="inline"
            selectedKeys={[getSelectedKey()]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            className="custom-menu"
          />
        </Sider>
        
        {/* NỘI DUNG CHÍNH - minWidth: 0 giúp Flexbox không bị tràn khi Table quá to */}
        <Layout style={{ background: 'transparent', minWidth: 0, transition: 'all 0.3s' }}>
          <Header className="custom-header">
            <Space>
              <Button 
                type="text" 
                icon={<MenuOutlined />} 
                onClick={() => setLeftCollapsed(!leftCollapsed)} 
              />
              {/* Ẩn dòng chữ này trên mobile để không bị vỡ layout */}
              {!leftCollapsed && window.innerWidth > 768 && (
                <Title level={4} style={{ margin: '0 0 0 16px', color: '#333' }}>
                  Hôm nay là một ngày tuyệt vời để làm việc!
                </Title>
              )}
            </Space>
            <Space size="large">
              <Button type="text" shape="circle" icon={<SearchOutlined />} />
              {/* NÚT BẬT/TẮT THÔNG TIN CÁ NHÂN */}
              <Tooltip title={rightCollapsed ? "Mở thông tin Admin" : "Thu gọn thông tin"}>
                <Button 
                  type="text" 
                  shape="circle" 
                  icon={<IdcardOutlined style={{ color: rightCollapsed ? 'inherit' : '#42b87a' }} />} 
                  onClick={() => setRightCollapsed(!rightCollapsed)} 
                />
              </Tooltip>
            </Space>
          </Header>
          
          <Content style={{ padding: '0 24px 24px 24px', overflowY: 'auto', overflowX: 'hidden', height: 'calc(100vh - 64px)' }}>
            <Outlet />
          </Content>
        </Layout>

        {/* SIDEBAR PHẢI (Có thể đóng mở) */}
        <Sider 
          width={280} 
          collapsedWidth={0} 
          collapsed={rightCollapsed} 
          trigger={null}
          style={{ background: 'transparent', transition: 'all 0.3s ease' }}
        >
          {/* Đảm bảo nội dung không bị vỡ khi đang animation thu gọn */}
          <div className="right-panel" style={{ minWidth: 232, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <Text strong>Admin TroCare</Text>
                <Badge dot color="#42b87a">
                  <BellOutlined style={{ fontSize: 20 }} />
                </Badge>
              </div>

              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <Avatar 
                  size={80} 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${user?.username || 'Admin'}`} 
                  style={{ backgroundColor: '#fff', border: '2px solid #42b87a' }} 
                />
                <Title level={5} style={{ marginTop: 16, marginBottom: 4 }}>{user?.username || 'Admin User'}</Title>
                <Text type="secondary">Quản trị viên</Text>
              </div>

              <div style={{ marginBottom: 24 }}>
                <Title level={5} style={{ marginBottom: 16 }}>Mục tiêu tháng này</Title>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><Text>Tỷ lệ lấp đầy</Text><Text strong>90%</Text></div>
                  <div style={{ background: '#d5eadd', height: 6, borderRadius: 3, marginTop: 4 }}>
                    <div style={{ background: '#42b87a', width: '90%', height: '100%', borderRadius: 3 }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><Text>Thu hồi công nợ</Text><Text strong>75%</Text></div>
                  <div style={{ background: '#d5eadd', height: 6, borderRadius: 3, marginTop: 4 }}>
                    <div style={{ background: '#42b87a', width: '75%', height: '100%', borderRadius: 3 }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Nút Đăng xuất cho Admin */}
            <div style={{ paddingBottom: 24 }}>
              <Button 
                type="primary" 
                danger 
                block 
                icon={<LogoutOutlined />}
                onClick={logout}
                style={{ borderRadius: 8 }}
              >
                Đăng xuất
              </Button>
            </div>
          </div>
        </Sider>

      </Layout>
    </ConfigProvider>
  );
};

export default MainLayout;
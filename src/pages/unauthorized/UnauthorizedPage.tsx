import React from 'react';
import { Result, Button } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleBackHome = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    
    // Redirect về trang chủ tương ứng của vai trò hiện tại
    if (user.role === 'ADMIN') {
      navigate('/admin/dashboard');
    } else if (user.role === 'TENANT') {
      navigate('/tenant/invoices');
    } else {
      navigate('/login');
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: '#f0f2f5',
      padding: '24px'
    }}>
      <Result
        status="403"
        title="403"
        subTitle="Xin lỗi, bạn không có quyền truy cập vào trang này."
        extra={
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Button type="primary" onClick={handleBackHome} style={{ borderRadius: 8, height: 38 }}>
              Quay lại trang chủ
            </Button>
            <Button onClick={logout} danger style={{ borderRadius: 8, height: 38 }}>
              Đăng xuất tài khoản khác
            </Button>
          </div>
        }
        style={{
          background: '#fff',
          padding: '48px 32px',
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
          maxWidth: 550,
          width: '100%'
        }}
      />
    </div>
  );
};

export default UnauthorizedPage;

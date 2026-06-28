import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { Spin } from 'antd';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth.type';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { token, user, loading } = useAuth();
  const location = useLocation();

  // Hiển thị màn hình loading chờ khôi phục auth state từ localStorage
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        background: '#f0f2f5'
      }}>
        <Spin size="large" tip="Đang tải dữ liệu..." />
      </div>
    );
  }

  // 1. Kiểm tra trạng thái đăng nhập
  if (!token || !user) {
    // Lưu lại location hiện tại để chuyển hướng lại sau khi đăng nhập thành công
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 2. Kiểm tra phân quyền (nếu có yêu cầu vai trò cụ thể)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 3. Nếu hợp lệ, render các route con thông qua Outlet
  return <Outlet />;
};

export default ProtectedRoute;

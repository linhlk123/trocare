import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import TenantLayout from '../components/layout/TenantLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { useAuth } from '../context/AuthContext';

// Import các trang
import LoginPage from '../pages/login/LoginPage';
import UnauthorizedPage from '../pages/unauthorized/UnauthorizedPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import RoomListPage from '../pages/rooms/RoomListPage';
import RoomFormPage from '../pages/rooms/RoomFormPage';
import TenantFormPage from '../pages/tenants/TenantFormPage';
import TenantListPage from '../pages/tenants/TenantListPage';
import ContractFormPage from '../pages/contracts/ContractFormPage';
import ContractListPage from '../pages/contracts/ContractListPage';
import UtilityReadingFormPage from '../pages/utility-readings/UtilityReadingFormPage';
import UtilityReadingListPage from '../pages/utility-readings/UtilityReadingListPage';
import InvoiceFormPage from '../pages/invoices/InvoiceFormPage';
import InvoiceListPage from '../pages/invoices/InvoiceListPage';
import PaymentFormPage from '../pages/payments/PaymentFormPage';
import PaymentListPage from '../pages/payments/PaymentListPage';
import ProfilePage from '../pages/profile/ProfilePage';

// Component điều hướng thông minh ở trang chủ "/"
const RootRedirect: React.FC = () => {
  const { token, user } = useAuth();
  
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Điều hướng người dùng về trang chủ tương ứng với vai trò của họ
  if (user.role === 'ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  } else if (user.role === 'TENANT') {
    return <Navigate to="/tenant/invoices" replace />;
  }
  
  return <Navigate to="/login" replace />;
};

const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. PUBLIC ROUTES */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      
      {/* Trang điều hướng gốc */}
      <Route path="/" element={<RootRedirect />} />

      {/* 2. ADMIN ROUTES - Chỉ cho phép role ADMIN truy cập */}
      <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        {/* Redirect mặc định /admin về /admin/dashboard */}
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        
        {/* Layout của Admin có Sidebar */}
        <Route element={<MainLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          
          {/* Module Phòng */}
          <Route path="rooms" element={<RoomListPage />} />
          <Route path="rooms/new" element={<RoomFormPage />} />
          <Route path="rooms/:id" element={<RoomFormPage />} />

          {/* Module Khách thuê */}
          <Route path="tenants" element={<TenantListPage />} />
          <Route path="tenants/new" element={<TenantFormPage />} />
          <Route path="tenants/:id" element={<TenantFormPage />} />

          {/* Module Hợp đồng */}
          <Route path="contracts" element={<ContractListPage />} />
          <Route path="contracts/new" element={<ContractFormPage />} />
          <Route path="contracts/:id" element={<ContractFormPage />} />

          {/* Module Điện Nước */}
          <Route path="utility-readings" element={<UtilityReadingListPage />} />
          <Route path="utility-readings/new" element={<UtilityReadingFormPage />} />
          <Route path="utility-readings/:id" element={<UtilityReadingFormPage />} />

          {/* Module Thanh toán */}
          <Route path="payments" element={<PaymentListPage />} />
          <Route path="payments/new" element={<PaymentFormPage />} />
        </Route>
      </Route>

      {/* Module Hóa đơn không có /admin */}
      <Route path="/" element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<MainLayout />}>
          <Route path="invoices" element={<InvoiceListPage />} />
          <Route path="invoices/new" element={<InvoiceFormPage />} />
          <Route path="invoices/:id" element={<InvoiceFormPage />} />
        </Route>
      </Route>

      {/* 3. TENANT ROUTES - Chỉ cho phép role TENANT truy cập */}
      <Route path="/tenant" element={<ProtectedRoute allowedRoles={['TENANT']} />}>
        {/* Redirect mặc định /tenant về /tenant/rooms */}
        <Route index element={<Navigate to="/tenant/rooms" replace />} />
        
        {/* Layout của Tenant tối giản, mobile-first */}
        <Route element={<TenantLayout />}>
          <Route path="contracts" element={<ContractListPage />} />
          <Route path="rooms" element={<RoomListPage />} />
          <Route path="invoices" element={<InvoiceListPage />} />
          <Route path="payments" element={<PaymentListPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* 4. FALLBACK ROUTE - Tất cả các đường dẫn khác đều đá về trang chủ */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
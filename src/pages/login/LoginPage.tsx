import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Divider, message } from 'antd';
import { UserOutlined, LockOutlined, SafetyCertificateOutlined, PhoneOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { authApi } from '../../api/authApi';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [loginType, setLoginType] = useState<'ADMIN' | 'TENANT'>('ADMIN');
  const [form] = Form.useForm();

  // Xử lý submit đăng nhập
  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      let response;

      if (loginType === 'ADMIN') {
        response = await authApi.adminLogin({
          username: values.username,
          password: values.password
        });
      } else {
        response = await authApi.tenantLogin({
          phone: values.phoneNumber
        });
      }

      const user = {
        id: response.id,
        username: response.username,
        role: response.role
      };

      message.success(`Đăng nhập thành công với vai trò ${response.role}!`);
      login(response.token, user);
    } catch (error: any) {
      console.error('Lỗi đăng nhập:', error);
      const errorMessage = error?.response?.data?.message || 'Đăng nhập thất bại, vui lòng kiểm tra lại thông tin';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Hàm tiện ích giúp điền nhanh tài khoản để test
  const quickFill = (role: 'ADMIN' | 'TENANT') => {
    setLoginType(role);
    if (role === 'ADMIN') {
      form.setFieldsValue({
        username: 'admin',
        password: 'password123'
      });
    } else {
      form.setFieldsValue({
        phoneNumber: '0912345678'
      });
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'radial-gradient(circle at 10% 20%, rgba(66, 184, 122, 0.1) 0%, rgba(255, 255, 255, 1) 90%)',
      padding: '16px'
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 420,
          borderRadius: 24,
          boxShadow: '0 8px 32px rgba(66, 184, 122, 0.08)',
          border: '1px solid rgba(66, 184, 122, 0.15)',
          background: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(20px)'
        }}
        bodyStyle={{ padding: '40px 32px' }}
      >
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{
            background: 'linear-gradient(135deg, #42b87a, #339966)',
            width: 56,
            height: 56,
            borderRadius: 16,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 16,
            boxShadow: '0 6px 20px rgba(66, 184, 122, 0.3)'
          }}>
            <SafetyCertificateOutlined style={{ fontSize: 28, color: '#fff' }} />
          </div>
          <Title level={2} style={{ margin: 0, fontWeight: 800, color: '#2c3e50' }}>TroCare</Title>
          <Text type="secondary" style={{ fontSize: 14 }}>Phần mềm quản lý phòng trọ thế hệ mới</Text>
        </div>

        <Form
          form={form}
          name="login_form"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          {loginType === 'ADMIN' ? (
            <>
              {/* Form cho Admin */}
              <Form.Item
                name="username"
                rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Tên đăng nhập"
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Mật khẩu"
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </>
          ) : (
            <>
              {/* Form cho Tenant - Chỉ có trường Số điện thoại */}
              <Form.Item
                name="phoneNumber"
                rules={[
                  { required: true, message: 'Vui lòng nhập số điện thoại!' },
                  { pattern: /^[0-9]{10}$/, message: 'Số điện thoại hợp lệ phải có 10 chữ số!' }
                ]}
              >
                <Input
                  prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Số điện thoại của khách thuê"
                  style={{ borderRadius: 8 }}
                />
              </Form.Item>
            </>
          )}

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              style={{
                borderRadius: 8,
                background: 'linear-gradient(135deg, #42b87a, #32a86c)',
                borderColor: '#42b87a',
                height: 44,
                fontWeight: 600,
                marginTop: 8
              }}
            >
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <Divider style={{ margin: '24px 0', fontSize: 13, color: '#bfbfbf' }}>
          Tài khoản demo để test phân quyền
        </Divider>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <Button
            onClick={() => quickFill('ADMIN')}
            size="middle"
            style={{ borderRadius: 8, borderColor: '#1890ff', color: '#1890ff' }}
          >
            Admin Account
          </Button>
          <Button
            onClick={() => quickFill('TENANT')}
            size="middle"
            style={{ borderRadius: 8, borderColor: '#42b87a', color: '#42b87a' }}
          >
            Tenant (SĐT)
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;

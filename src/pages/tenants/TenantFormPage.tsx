import React, { useState, useEffect } from 'react';
import { Form, Input, Select, DatePicker, Button, message, Row, Col, Typography, Card, Spin, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { tenantApi } from '../../api/tenantApi';
import type { Tenant } from '../../types/tenant.type';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const TenantFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isEdit = Boolean(id && id !== 'new');

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      tenantApi.getById(Number(id))
        .then((response: any) => {
          const data: Tenant = response.data || response;
          const formData = {
            ...data,
            dateOfBirth: data.dateOfBirth ? dayjs(data.dateOfBirth, 'YYYY-MM-DD') : null,
          };
          form.setFieldsValue(formData);
        })
        .catch((error) => {
          console.error(error);
          message.error("Lỗi khi tải thông tin khách thuê");
          navigate('/admin/tenants');
        })
        .finally(() => setLoading(false));
    }
  }, [id, form, isEdit, navigate]);

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        dateOfBirth: values.dateOfBirth ? values.dateOfBirth.format('YYYY-MM-DD') : null,
      };

      if (isEdit) {
        await tenantApi.update(Number(id), payload);
        message.success("Cập nhật thông tin khách thuê thành công!");
      } else {
        await tenantApi.create(payload);
        message.success("Thêm khách thuê mới thành công!");
      }
      navigate('/admin/tenants');
    } catch (error: any) {
      console.error(error);
      const apiError = error?.response?.data;
      if (apiError && apiError.code === 'TENANT_IDENTITY_EXISTED') {
        form.setFields([
          {
            name: 'identityNumber',
            errors: ['Số CCCD đã tồn tại'],
          },
        ]);
        message.error("Số CCCD đã tồn tại!");
      } else {
        const errMsg = apiError?.message || "Có lỗi xảy ra khi lưu dữ liệu. Vui lòng thử lại!";
        message.error(errMsg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', maxWidth: 900, margin: '0 auto' }}>
      <Spin spinning={loading} tip="Đang tải dữ liệu...">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 16 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/admin/tenants')}
            size="large"
            style={{ background: '#f5f5f5' }}
          />
          <Title level={4} style={{ margin: 0 }}>
            {isEdit ? 'Chỉnh sửa khách thuê' : 'Thêm khách thuê mới'}
          </Title>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ gender: 'MALE' }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item
                name="fullName"
                label="Họ và tên"
                rules={[{ required: true, message: 'Vui lòng nhập họ và tên khách thuê' }]}
              >
                <Input placeholder="VD: Nguyễn Văn A" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[
                  { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ (10-11 chữ số)' }
                ]}
              >
                <Input placeholder="VD: 0987654321" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ type: 'email', message: 'Email không hợp lệ' }]}
              >
                <Input placeholder="VD: user@example.com" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="identityNumber"
                label="Số CCCD/CMND"
              >
                <Input placeholder="Nhập số CCCD/CMND" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                name="dateOfBirth"
                label="Ngày sinh"
              >
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item name="gender" label="Giới tính">
                <Select size="large">
                  <Option value="MALE">Nam</Option>
                  <Option value="FEMALE">Nữ</Option>
                  <Option value="OTHER">Khác</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item name="address" label="Địa chỉ thường trú">
                <Input placeholder="Nhập địa chỉ thường trú..." size="large" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item name="note" label="Ghi chú">
                <TextArea rows={4} placeholder="Nhập ghi chú thêm nếu có..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 16, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => navigate('/admin/tenants')} size="large">
                Hủy bỏ
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SaveOutlined />}
                loading={submitting}
                size="large"
                style={{ borderRadius: 8 }}
              >
                Lưu thông tin
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default TenantFormPage;
import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Button, message, Row, Col, Typography, Card, Spin, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { roomApi } from '../../api/roomApi';
import type { Room } from '../../types/room.type';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const RoomFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Kiểm tra xem đang ở chế độ thêm mới hay chỉnh sửa
  const isEdit = Boolean(id && id !== 'new');

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      roomApi.getById(Number(id))
        .then(response => {
          form.setFieldsValue(response as unknown as Room);
        })
        .catch(() => {
          message.error("Lỗi khi tải thông tin phòng");
          navigate('/admin/rooms');
        })
        .finally(() => setLoading(false));
    }
  }, [id, form, isEdit, navigate]);

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      if (isEdit) {
        await roomApi.update(Number(id), values);
        message.success("Cập nhật thông tin phòng thành công!");
      } else {
        await roomApi.create(values);
        message.success("Thêm phòng mới thành công!");
      }
      navigate('/admin/rooms');
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || error.message || "Có lỗi xảy ra khi lưu dữ liệu. Vui lòng thử lại!";
      message.error(errMsg);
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
            onClick={() => navigate('/admin/rooms')} 
            size="large"
            style={{ background: '#f5f5f5' }}
          />
          <Title level={4} style={{ margin: 0 }}>
            {isEdit ? 'Chỉnh sửa phòng' : 'Thêm phòng mới'}
          </Title>
        </div>

        <Form 
          form={form} 
          layout="vertical" 
          onFinish={onFinish}
          initialValues={{ status: 'AVAILABLE', floorNumber: 1, area: 20 }}
        >
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item 
                name="roomCode" 
                label="Mã phòng" 
                rules={[{ required: true, message: 'Vui lòng nhập mã phòng' }]}
              >
                <Input placeholder="VD: P101" size="large" />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item 
                name="roomName" 
                label="Tên phòng" 
                rules={[{ required: true, message: 'Vui lòng nhập tên phòng' }]}
              >
                <Input placeholder="VD: Phòng 101" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item 
                name="floorNumber" 
                label="Tầng số" 
                rules={[{ required: true, message: 'Nhập tầng' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item 
                name="area" 
                label="Diện tích (m²)"
                rules={[{ required: true, message: 'Nhập diện tích' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item name="status" label="Trạng thái">
                <Select size="large">
                  <Option value="AVAILABLE">Trống</Option>
                  <Option value="OCCUPIED">Đã thuê</Option>
                  <Option value="MAINTENANCE">Bảo trì</Option>
                  <Option value="INACTIVE">Ngưng hoạt động</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item 
                name="basePrice" 
                label="Giá thuê (VNĐ)" 
                rules={[{ required: true, message: 'Nhập giá thuê' }]}
              >
                <InputNumber 
                  min={0} 
                  style={{ width: '100%' }} 
                  size="large"
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 
                  parser={value => (value ? value.replace(/\$\s?|(,*)/g, '') : '') as any} 
                  addonAfter="VNĐ"
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item 
                name="depositAmount" 
                label="Tiền cọc (VNĐ)"
                rules={[{ required: true, message: 'Nhập tiền cọc' }]}
              >
                <InputNumber 
                  min={0} 
                  style={{ width: '100%' }} 
                  size="large"
                  formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 
                  parser={value => (value ? value.replace(/\$\s?|(,*)/g, '') : '') as any} 
                  addonAfter="VNĐ"
                />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item name="description" label="Ghi chú / Mô tả">
                <TextArea rows={4} placeholder="Nhập thông tin mô tả chi tiết phòng..." />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item style={{ marginTop: 16, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => navigate('/admin/rooms')} size="large">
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

export default RoomFormPage;
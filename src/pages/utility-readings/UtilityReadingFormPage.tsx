import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, Button, message, Row, Col, Typography, Card, Spin, Space, Alert } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { utilityReadingApi } from '../../api/utilityReadingApi';
import { roomApi } from '../../api/roomApi';
import type { UtilityReading } from '../../types/utilityReading.type';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;

const UtilityReadingFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rooms, setRooms] = useState<any[]>([]);

  // State để hiển thị preview số lượng tiêu thụ (chỉ để nhìn, không submit)
  const [previewUsage, setPreviewUsage] = useState({ electric: 0, water: 0 });

  const isEdit = Boolean(id && id !== 'new');

  useEffect(() => {
    roomApi.getAll().then(res => setRooms(res as any)).catch(() => message.error("Lỗi lấy danh sách phòng"));

    if (isEdit) {
      setLoading(true);
      utilityReadingApi.getById(Number(id))
        .then(response => {
          const data = response as unknown as UtilityReading;
          form.setFieldsValue(data);
          setPreviewUsage({
            electric: data.newElectricNumber - data.oldElectricNumber,
            water: data.newWaterNumber - data.oldWaterNumber
          });
        })
        .catch(() => { message.error("Lỗi khi tải dữ liệu"); navigate('/utility-readings'); })
        .finally(() => setLoading(false));
    } else {
      // Mặc định điền tháng/năm hiện tại khi tạo mới
      form.setFieldsValue({
        readingMonth: dayjs().month() + 1,
        readingYear: dayjs().year()
      });
    }
  }, [id, form, isEdit, navigate]);

  // Xử lý tự động tính mức tiêu thụ khi người dùng gõ phím
  const handleValuesChange = (changedValues: any, allValues: any) => {
    if (changedValues.oldElectricNumber !== undefined || changedValues.newElectricNumber !== undefined) {
      const oldE = allValues.oldElectricNumber || 0;
      const newE = allValues.newElectricNumber || 0;
      setPreviewUsage(prev => ({ ...prev, electric: newE >= oldE ? newE - oldE : 0 }));
    }

    if (changedValues.oldWaterNumber !== undefined || changedValues.newWaterNumber !== undefined) {
      const oldW = allValues.oldWaterNumber || 0;
      const newW = allValues.newWaterNumber || 0;
      setPreviewUsage(prev => ({ ...prev, water: newW >= oldW ? newW - oldW : 0 }));
    }
  };

  const onFinish = async (values: any) => {
    if (values.newElectricNumber < values.oldElectricNumber) {
      return message.error("Chỉ số điện mới không được nhỏ hơn chỉ số cũ!");
    }
    if (values.newWaterNumber < values.oldWaterNumber) {
      return message.error("Chỉ số nước mới không được nhỏ hơn chỉ số cũ!");
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await utilityReadingApi.update(Number(id), values);
        message.success("Cập nhật thành công!");
      } else {
        await utilityReadingApi.create(values);
        message.success("Ghi chỉ số mới thành công!");
      }
      navigate('/utility-readings');
    } catch (error) { message.error("Có lỗi xảy ra khi lưu dữ liệu!"); }
    finally { setSubmitting(false); }
  };

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', maxWidth: 800, margin: '0 auto' }}>
      <Spin spinning={loading}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 16 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/utility-readings')} size="large" style={{ background: '#f5f5f5' }} />
          <Title level={4} style={{ margin: 0 }}>{isEdit ? 'Chỉnh sửa Điện - Nước' : 'Ghi chỉ số Điện - Nước'}</Title>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish} onValuesChange={handleValuesChange}>
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item name="roomId" label="Chọn Phòng" rules={[{ required: true, message: 'Vui lòng chọn phòng' }]}>
                <Select
                  size="large"
                  placeholder="Chọn phòng"
                  showSearch
                  filterOption={(input, option) =>
                    String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={rooms.map(r => ({
                    value: r.id,
                    label: `${r.roomCode} - ${r.roomName}`
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item name="readingMonth" label="Tháng" rules={[{ required: true }]}>
                <InputNumber min={1} max={12} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item name="readingYear" label="Năm" rules={[{ required: true }]}>
                <InputNumber min={2000} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            {/* VÙNG NHẬP ĐIỆN */}
            <Col xs={24}>
              <Alert
                message={<span>Mức tiêu thụ Điện: <strong style={{ color: '#faad14', fontSize: 18 }}>{previewUsage.electric}</strong> kWh</span>}
                type="warning" style={{ marginBottom: 16 }}
              />
            </Col>
            <Col xs={12} md={12}>
              <Form.Item name="oldElectricNumber" label="Số Điện cũ" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col xs={12} md={12}>
              <Form.Item name="newElectricNumber" label="Số Điện mới" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            {/* VÙNG NHẬP NƯỚC */}
            <Col xs={24}>
              <Alert
                message={<span>Mức tiêu thụ Nước: <strong style={{ color: '#1890ff', fontSize: 18 }}>{previewUsage.water}</strong> m³</span>}
                type="info" style={{ marginBottom: 16 }}
              />
            </Col>
            <Col xs={12} md={12}>
              <Form.Item name="oldWaterNumber" label="Số Nước cũ" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col xs={12} md={12}>
              <Form.Item name="newWaterNumber" label="Số Nước mới" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item name="note" label="Ghi chú">
                <TextArea rows={2} placeholder="Ghi chú nếu có thay đồng hồ, sửa chữa..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 8, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => navigate('/utility-readings')} size="large">Hủy bỏ</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting} size="large" style={{ borderRadius: 8 }}>
                Lưu thông tin
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default UtilityReadingFormPage;
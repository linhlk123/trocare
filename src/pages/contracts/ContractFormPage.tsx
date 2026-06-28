import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Button, message, Row, Col, Typography, Card, Spin, Space } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { contractApi } from '../../api/contractApi';
import { roomApi } from '../../api/roomApi';
import { tenantApi } from '../../api/tenantApi';
import dayjs from 'dayjs';

const { Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const ContractFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [rooms, setRooms] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [currentRoomId, setCurrentRoomId] = useState<number | undefined>(undefined);

  const isEdit = Boolean(id && id !== 'new');

  useEffect(() => {
    const fetchSelectData = async () => {
      try {
        const [roomRes, tenantRes, contractRes] = await Promise.all([
          roomApi.getAll(),
          tenantApi.getAll(),
          contractApi.getAll()
        ]);
        setRooms(roomRes as any);
        setTenants(tenantRes as any);
        setContracts(Array.isArray(contractRes) ? contractRes : ((contractRes as any).data || []));
      } catch (error) { 
        message.error("Lỗi khi tải dữ liệu phụ trợ"); 
      }
    };

    fetchSelectData();

    if (isEdit) {
      setLoading(true);
      contractApi.getById(Number(id))
        .then(response => {
          const data = response as unknown as any;
          if (data.startDate) data.startDate = dayjs(data.startDate, 'YYYY-MM-DD');
          if (data.endDate) data.endDate = dayjs(data.endDate, 'YYYY-MM-DD');
          form.setFieldsValue(data);
          setCurrentRoomId(data.roomId);
        })
        .catch(() => { 
          message.error("Lỗi khi tải Hợp đồng"); 
          navigate('/admin/contracts'); 
        })
        .finally(() => setLoading(false));
    } else {
      const randomContractCode = `HD-${dayjs().format('YYYYMMDD')}-${Math.floor(1000 + Math.random() * 9000)}`;
      form.setFieldsValue({
        contractCode: randomContractCode,
        status: 'ACTIVE'
      });
    }
  }, [id, form, isEdit, navigate]);

  const handleRoomChange = (roomId: number) => {
    const selectedRoom = rooms.find(r => r.id === roomId);
    if (selectedRoom) {
      form.setFieldsValue({
        monthlyRent: selectedRoom.basePrice,
        depositAmount: selectedRoom.depositAmount
      });
    }
  };

  const handleValuesChange = (changedValues: any) => {
    if (changedValues.startDate) {
      const newStartDate = changedValues.startDate;
      const currentEndDate = form.getFieldValue('endDate');
      if (currentEndDate && newStartDate) {
        const minEndDate = dayjs(newStartDate).add(1, 'year').startOf('day');
        if (currentEndDate.isBefore(minEndDate)) {
          form.setFieldsValue({ endDate: undefined });
          message.warning("Đã đặt lại Ngày kết thúc vì thời hạn tối thiểu phải là 1 năm từ Ngày bắt đầu mới!");
        }
      }
    }
  };

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : null,
        endDate: values.endDate ? values.endDate.format('YYYY-MM-DD') : null,
      };

      if (isEdit) {
        await contractApi.update(Number(id), payload);
        message.success("Cập nhật hợp đồng thành công!");
      } else {
        await contractApi.create(payload);
        message.success("Tạo hợp đồng mới thành công!");
      }
      navigate('/admin/contracts');
    } catch (error: any) { 
      console.error("Lỗi lưu hợp đồng:", error);
      const errMsg = error.response?.data?.message || error.message || "Có lỗi xảy ra khi lưu dữ liệu!";
      message.error(errMsg); 
    } 
    finally { setSubmitting(false); }
  };

  const startDateVal = Form.useWatch('startDate', form);

  const disabledStartDate = (current: any) => {
    if (isEdit) return false;
    return current && current < dayjs().startOf('day');
  };

  const disabledEndDate = (current: any) => {
    if (!startDateVal) {
      return current && current < dayjs().add(1, 'year').startOf('day');
    }
    const minEndDate = dayjs(startDateVal).add(1, 'year').startOf('day');
    return current && current < minEndDate;
  };

  const filteredRooms = rooms.filter(r => {
    // Luôn cho phép hiển thị phòng hiện tại của hợp đồng đang sửa
    if (r.id === currentRoomId) return true;

    // Không hiển thị phòng đang có hợp đồng khác ở trạng thái ACTIVE
    const hasActiveContract = contracts.some(c => c.roomId === r.id && c.status === 'ACTIVE' && c.id !== Number(id));
    if (hasActiveContract) return false;

    // Chỉ hiển thị các phòng có trạng thái AVAILABLE
    return r.status === 'AVAILABLE';
  });

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', maxWidth: 1000, margin: '0 auto' }}>
      <Spin spinning={loading}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 16 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/admin/contracts')} size="large" style={{ background: '#f5f5f5' }} />
          <Title level={4} style={{ margin: 0 }}>{isEdit ? 'Chỉnh sửa Hợp đồng' : 'Tạo hợp đồng mới'}</Title>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish} onValuesChange={handleValuesChange}>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item name="contractCode" label="Mã Hợp đồng" rules={[{ required: true }]}>
                <Input placeholder="Tự động tạo" size="large" readOnly />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={8}>
              <Form.Item name="roomId" label="Chọn Phòng" rules={[{ required: true }]}>
                <Select size="large" placeholder="Chọn phòng" onChange={handleRoomChange} showSearch optionFilterProp="children">
                  {filteredRooms.map(r => <Option key={r.id} value={r.id}>{r.roomCode} - {r.roomName}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item name="tenantId" label="Khách đại diện" rules={[{ required: true }]}>
                <Select size="large" placeholder="Chọn khách thuê" showSearch optionFilterProp="children">
                  {tenants.map(t => <Option key={t.id} value={t.id}>{t.fullName} - {t.phone}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item name="startDate" label="Ngày bắt đầu" rules={[{ required: true }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} size="large" disabledDate={disabledStartDate} />
              </Form.Item>
            </Col>
            
            <Col xs={24} md={12}>
              <Form.Item name="endDate" label="Ngày kết thúc" rules={[{ required: true }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} size="large" disabledDate={disabledEndDate} />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item name="monthlyRent" label="Giá thuê/Tháng" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} addonAfter="VNĐ" />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item name="depositAmount" label="Tiền cọc" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} size="large" formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} addonAfter="VNĐ" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="status" label="Trạng thái">
                <Select size="large">
                  <Option value="ACTIVE">Đang hiệu lực</Option>
                  <Option value="PENDING">Chờ duyệt</Option>
                  <Option value="ENDED">Đã kết thúc hợp lệ</Option>
                  <Option value="CANCELLED">Đã hủy / Chấm dứt</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="note" label="Ghi chú">
                <TextArea rows={3} placeholder="Điều khoản đặc biệt hoặc ghi chú khác..." />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item style={{ marginTop: 16, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => navigate('/admin/contracts')} size="large">Hủy bỏ</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting} size="large" style={{ borderRadius: 8 }}>
                Lưu Hợp đồng
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default ContractFormPage;
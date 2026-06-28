import React, { useState, useEffect } from 'react';
import { Form, Input, InputNumber, Select, DatePicker, Button, message, Row, Col, Typography, Card, Spin, Space, Alert } from 'antd';
import { ArrowLeftOutlined, SaveOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { invoiceApi } from '../../api/invoiceApi';
import { contractApi } from '../../api/contractApi';
import { utilityReadingApi } from '../../api/utilityReadingApi';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

const MoneyInput = (props: any) => (
  <InputNumber
    {...props}
    min={0}
    style={{ width: '100%', ...props.style }}
    size="large"
    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
    parser={value => value!.replace(/\$\s?|(,*)/g, '')}
    addonAfter="VNĐ"
  />
);

const InvoiceFormPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isFormDisabled, setIsFormDisabled] = useState(false);

  const [contracts, setContracts] = useState<any[]>([]);
  const [utilityReadings, setUtilityReadings] = useState<any[]>([]);
  const [usages, setUsages] = useState({ electric: 0, water: 0 });
  const [selectedContractId, setSelectedContractId] = useState<number | undefined>(undefined);

  const isEdit = Boolean(id && id !== 'new');

  useEffect(() => {
    Promise.all([contractApi.getAll(), utilityReadingApi.getAll()]).then(([contractRes, readingRes]) => {
      const listContracts = Array.isArray(contractRes) ? contractRes : ((contractRes as any).data || []);
      const listReadings = Array.isArray(readingRes) ? readingRes : ((readingRes as any).data || []);
      setContracts(listContracts);
      setUtilityReadings(listReadings);

      if (isEdit && id) {
        setLoading(true);
        invoiceApi.getByCode(id)
          .then((response: any) => {
            const data = response.data || response;
            if (data.dueDate) data.dueDate = dayjs(data.dueDate, 'YYYY-MM-DD');

            form.setFieldsValue({
              ...data,
              roomAmount: data.roomAmount || 0,
              electricUnitPrice: data.electricUnitPrice || 0,
              waterUnitPrice: data.waterUnitPrice || 0,
              serviceAmount: data.serviceAmount || 0,
              otherAmount: data.otherAmount || 0,
              discountAmount: data.discountAmount || 0,
            });

            setSelectedContractId(data.contractId);
            setUsages({
              electric: data.electricUsage || 0,
              water: data.waterUsage || 0
            });

            const isPaidOrCancelled = data.status === 'PAID' || data.status === 'CANCELLED';
            setIsFormDisabled(isPaidOrCancelled);
          })
          .catch((error: any) => {
            console.error(error);
            message.error("Lỗi tải Hóa đơn");
            navigate('/invoices');
          })
          .finally(() => setLoading(false));
      }
    });

    if (!isEdit) {
      const randomCode = `INV-${dayjs().format('YYYYMMDD')}-${Math.floor(1000 + Math.random() * 9000)}`;
      form.setFieldsValue({
        invoiceCode: randomCode,
        invoiceMonth: dayjs().month() + 1,
        invoiceYear: dayjs().year(),
        roomAmount: 0, electricUnitPrice: 4000, waterUnitPrice: 20000,
        serviceAmount: 0, otherAmount: 0, discountAmount: 0,
        amountDue: 0, amountPaid: 0, remainingAmount: 0,
        status: 'UNPAID'
      });
      setIsFormDisabled(false);
    }
  }, [id, form, isEdit, navigate]);

  const handleValuesChange = (changedValues: any, allValues: any) => {
    const paid = allValues.amountPaid || 0;
    let currentUsages = usages;

    if (!isEdit) {
      if (changedValues.contractId) {
        setSelectedContractId(changedValues.contractId);
        const c = contracts.find(x => x.id === changedValues.contractId);
        if (c) {
          allValues.roomAmount = c.monthlyRent;
          form.setFieldsValue({
            roomAmount: c.monthlyRent,
            utilityReadingId: undefined
          });
          currentUsages = { electric: 0, water: 0 };
          setUsages(currentUsages);
        } else {
          form.setFieldsValue({ utilityReadingId: undefined });
          currentUsages = { electric: 0, water: 0 };
          setUsages(currentUsages);
        }
      }

      if (changedValues.utilityReadingId) {
        const u = utilityReadings.find(x => x.id === changedValues.utilityReadingId);
        if (u) {
          const e = (u.newElectricNumber || 0) - (u.oldElectricNumber || 0);
          const w = (u.newWaterNumber || 0) - (u.oldWaterNumber || 0);
          currentUsages = { electric: e > 0 ? e : 0, water: w > 0 ? w : 0 };
          setUsages(currentUsages);
          form.setFieldsValue({
            invoiceMonth: u.readingMonth,
            invoiceYear: u.readingYear
          });
        }
      }
    }

    const room = allValues.roomAmount || 0;
    const ePrice = allValues.electricUnitPrice || 0;
    const wPrice = allValues.waterUnitPrice || 0;
    const service = allValues.serviceAmount || 0;
    const other = allValues.otherAmount || 0;
    const discount = allValues.discountAmount || 0;

    const total = room + (ePrice * currentUsages.electric) + (wPrice * currentUsages.water) + service + other - discount;
    const remaining = total - paid;

    form.setFieldsValue({
      amountDue: total > 0 ? total : 0,
      remainingAmount: remaining > 0 ? remaining : 0
    });

    form.validateFields(['discountAmount']).catch(() => {});
  };

  const onFinish = async (values: any) => {
    setSubmitting(true);
    try {
      const payload = {
        invoiceCode: values.invoiceCode,
        contractId: values.contractId,
        utilityReadingId: values.utilityReadingId,
        invoiceMonth: values.invoiceMonth,
        invoiceYear: values.invoiceYear,
        roomAmount: values.roomAmount || 0,
        electricUnitPrice: values.electricUnitPrice || 0,
        waterUnitPrice: values.waterUnitPrice || 0,
        serviceAmount: values.serviceAmount || 0,
        otherAmount: values.otherAmount || 0,
        discountAmount: values.discountAmount || 0,
        amountPaid: values.amountPaid || 0,
        status: values.status || "UNPAID",
        dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : null,
        note: values.note || ""
      };

      if (isEdit) {
        await invoiceApi.updateByCode(id!, payload);
        message.success("Cập nhật hóa đơn thành công!");
      } else {
        await invoiceApi.create(payload);
        message.success("Tạo hóa đơn thành công!");
      }
      navigate('/invoices');
    } catch (error: any) {
      console.error("Lỗi lưu:", error);
      const errMsg = error.response?.data?.message || error.message || "Lỗi lưu dữ liệu!";
      message.error(errMsg);
    }
    finally { setSubmitting(false); }
  };

  const selectedContract = contracts.find(c => c.id === selectedContractId);
  const filteredUtilityReadings = selectedContract
    ? utilityReadings.filter(u => u.roomId === selectedContract.roomId)
    : [];

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)', maxWidth: 1000, margin: '0 auto' }}>
      <Spin spinning={loading}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 16 }}>
          <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/invoices')} size="large" style={{ background: '#f5f5f5' }} />
          <Title level={4} style={{ margin: 0 }}>{isEdit ? 'Chỉnh sửa Hóa đơn' : 'Tạo hóa đơn mới'}</Title>
        </div>

        <Form form={form} layout="vertical" onFinish={onFinish} onValuesChange={handleValuesChange} disabled={isFormDisabled}>
          <Row gutter={24}>
            <Col xs={24}><Title level={5}>1. Thông tin chung</Title></Col>

            <Col xs={24} md={8}>
              <Form.Item name="invoiceCode" label="Mã Hóa đơn">
                <Input placeholder="Tự động tạo" size="large" readOnly />
              </Form.Item>
            </Col>
            <Col xs={12} md={4}>
              <Form.Item name="invoiceMonth" label="Tháng" rules={[{ required: true }]}>
                <InputNumber min={1} max={12} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col xs={12} md={4}>
              <Form.Item name="invoiceYear" label="Năm" rules={[{ required: true }]}>
                <InputNumber min={2000} style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="dueDate" label="Hạn thanh toán" rules={[{ required: true }]}>
                <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item name="contractId" label="Hợp đồng" rules={[{ required: true, message: 'Vui lòng chọn hợp đồng' }]}>
                <Select size="large" placeholder="Chọn hợp đồng" showSearch filterOption={(input, option) => String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  options={contracts.map(c => ({ value: c.id, label: `${c.contractCode} (Phòng: ${c.roomCode} - KH: ${c.tenantName})` }))}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="utilityReadingId" label="Kỳ Ghi Điện/Nước" rules={[{ required: true, message: 'Vui lòng chọn chỉ số điện nước' }]}>
                <Select size="large" placeholder={selectedContractId ? "Chọn kỳ ghi" : "Vui lòng chọn hợp đồng trước"} disabled={!selectedContractId} showSearch filterOption={(input, option) => String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                  options={filteredUtilityReadings.map(u => ({ value: u.id, label: `Kỳ T${u.readingMonth}/${u.readingYear} - Phòng: ${u.roomCode}` }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} style={{ marginTop: 16 }}><Title level={5}>2. Chi tiết khoản thu</Title></Col>

            <Col xs={24} md={8}>
              <Form.Item name="roomAmount" label="Tiền phòng">
                <MoneyInput readOnly style={{ backgroundColor: '#f5f5f5' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="electricUnitPrice" label={`Đơn giá Điện (Dùng: ${usages.electric} kWh)`}>
                <MoneyInput readOnly style={{ backgroundColor: '#f5f5f5' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="waterUnitPrice" label={`Đơn giá Nước (Dùng: ${usages.water} m³)`}>
                <MoneyInput readOnly style={{ backgroundColor: '#f5f5f5' }} />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item name="serviceAmount" label="Phí dịch vụ (Rác, Wifi...)">
                <MoneyInput />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="otherAmount" label="Phụ thu khác">
                <MoneyInput />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                name="discountAmount"
                label="Giảm trừ (Khuyến mãi)"
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const discount = value || 0;
                      const room = getFieldValue('roomAmount') || 0;
                      const ePrice = getFieldValue('electricUnitPrice') || 0;
                      const wPrice = getFieldValue('waterUnitPrice') || 0;
                      const service = getFieldValue('serviceAmount') || 0;
                      const other = getFieldValue('otherAmount') || 0;
                      
                      const subtotal = room + (ePrice * usages.electric) + (wPrice * usages.water) + service + other;
                      if (discount > subtotal) {
                        return Promise.reject(new Error('Giảm trừ không được lớn hơn tổng số tiền trước giảm trừ!'));
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <MoneyInput />
              </Form.Item>
            </Col>

            <Col xs={24} style={{ marginTop: 16 }}><Title level={5}>3. Tổng kết & Trạng thái</Title></Col>

            <Col xs={24}>
              <Alert
                type="info"
                message={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text>Tổng cộng:</Text>
                    <Form.Item name="amountDue" noStyle>
                      <InputNumber
                        readOnly
                        bordered={false}
                        style={{ width: 200, fontSize: 18, fontWeight: 'bold', color: '#1890ff', textAlign: 'right', backgroundColor: 'transparent', borderRadius: 6 }}
                        formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={v => v!.replace(/\$\s?|(,*)/g, '')}
                      />
                    </Form.Item>
                  </div>
                }
                style={{ marginBottom: 16 }}
              />
            </Col>

            <Col xs={24} md={8}><Form.Item name="amountPaid" label="Đã thanh toán (Cọc / Trả trước)"><MoneyInput /></Form.Item></Col>
            <Col xs={24} md={8}><Form.Item name="remainingAmount" label="Còn nợ"><MoneyInput readOnly style={{ fontWeight: 'bold', color: 'red', backgroundColor: '#f5f5f5' }} /></Form.Item></Col>

            <Col xs={24} md={8}>
              <Form.Item name="status" label="Trạng thái">
                <Select size="large">
                  <Select.Option value="UNPAID">Chưa thanh toán</Select.Option>
                  <Select.Option value="PARTIALLY_PAID">Thanh toán 1 phần</Select.Option>
                  <Select.Option value="PAID">Đã thanh toán</Select.Option>
                  <Select.Option value="OVERDUE">Quá hạn</Select.Option>
                  <Select.Option value="CANCELLED">Đã hủy</Select.Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24}>
              <Form.Item name="note" label="Ghi chú">
                <TextArea rows={2} placeholder="Nhập ghi chú cho hóa đơn..." />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginTop: 16, textAlign: 'right' }}>
            <Space size="middle">
              <Button onClick={() => navigate('/invoices')} size="large">Hủy bỏ</Button>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={submitting} disabled={isFormDisabled} size="large" style={{ borderRadius: 8 }}>
                Lưu Hóa đơn
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default InvoiceFormPage;
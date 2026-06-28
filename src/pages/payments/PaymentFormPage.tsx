import React, { useEffect, useState } from "react";
import {
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Button,
  message,
  Row,
  Col,
  Typography,
  Card,
  Spin,
  Space,
  Alert,
  Modal,
  Image,
} from "antd";
import {
  ArrowLeftOutlined,
  SaveOutlined,
  QrcodeOutlined,
  CreditCardOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";

import { paymentApi } from "../../api/paymentApi";
import { invoiceApi } from "../../api/invoiceApi";
import type {
  Payment,
  PaymentRequest,
  PaymentQrRequest,
} from "../../types/payment.type";
import type { Invoice } from "../../types/invoice.type";

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

type PaymentType = "CASH" | "VIETQR" | "PAYOS";

const formatVND = (value?: number | null) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
};

const MoneyInput = (props: any) => (
  <InputNumber
    {...props}
    min={0}
    style={{ width: "100%", ...props.style }}
    size="large"
    formatter={(value) =>
      `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    }
    parser={(value) => value!.replace(/\$\s?|(,*)/g, "")}
    addonAfter="VNĐ"
  />
);

const getArrayData = <T,>(response: any): T[] => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getRemainingAmount = (invoice: Invoice) => {
  const remaining =
    invoice.remainingAmount ??
    (invoice.amountDue || 0) - (invoice.amountPaid || 0);

  return remaining > 0 ? remaining : 0;
};

const PaymentFormPage: React.FC = () => {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);

  const paymentType = Form.useWatch("paymentType", form) as PaymentType;

  const fetchInvoices = async () => {
    setLoading(true);

    try {
      const response = await invoiceApi.getAll();
      const invoiceList = getArrayData<Invoice>(response);

      const unpaidInvoices = invoiceList.filter((invoice) => {
        const remaining = getRemainingAmount(invoice);

        return (
          remaining > 0 &&
          invoice.status !== "PAID" &&
          invoice.status !== "CANCELLED"
        );
      });

      setInvoices(unpaidInvoices);
    } catch (error) {
      console.error("Lỗi tải danh sách hóa đơn:", error);
      message.error("Lỗi khi tải danh sách hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();

    form.setFieldsValue({
      paymentType: "CASH",
      paymentDate: dayjs(),
      amount: 0,
      note: "",
    });
  }, [form]);

  const handleInvoiceChange = (invoiceId: number) => {
    const invoice = invoices.find((item) => item.id === invoiceId) || null;

    setSelectedInvoice(invoice);

    if (invoice) {
      form.setFieldsValue({
        amount: getRemainingAmount(invoice),
      });
    }
  };

  const handleAmountChange = (value: number | null) => {
    if (!selectedInvoice) return;

    const remainingAmount = getRemainingAmount(selectedInvoice);
    const currentAmount = value || 0;

    if (currentAmount > remainingAmount) {
      message.warning("Số tiền thanh toán không được lớn hơn số tiền còn nợ");

      form.setFieldsValue({
        amount: remainingAmount,
      });
    }
  };

  const onFinish = async (values: any) => {
    if (!selectedInvoice) {
      message.error("Vui lòng chọn hóa đơn");
      return;
    }

    const remainingAmount = getRemainingAmount(selectedInvoice);

    if (values.amount > remainingAmount) {
      message.error("Số tiền thanh toán không được lớn hơn số tiền còn nợ");
      return;
    }

    setSubmitting(true);

    try {
      let payment: Payment;

      if (values.paymentType === "CASH") {
        const payload: PaymentRequest = {
          invoiceId: values.invoiceId,
          paymentDate: values.paymentDate
            ? values.paymentDate.format("YYYY-MM-DD")
            : undefined,
          amount: values.amount,
          note: values.note || "",
        };

        payment = await paymentApi.createCash(payload);

        message.success("Ghi nhận thanh toán tiền mặt thành công!");
        navigate("/admin/payments");
        return;
      }

      if (values.paymentType === "VIETQR") {
        const payload: PaymentQrRequest = {
          invoiceId: values.invoiceId,
          amount: values.amount,
          note: values.note || "",
        };

        payment = await paymentApi.createVietQr(payload);

        setCreatedPayment(payment);
        setQrModalOpen(true);
        message.success("Tạo VietQR thành công!");
        return;
      }

      if (values.paymentType === "PAYOS") {
        const payload: PaymentQrRequest = {
          invoiceId: values.invoiceId,
          amount: values.amount,
          note: values.note || "",
        };

        payment = await paymentApi.createPayOs(payload);

        message.success("Tạo thanh toán payOS thành công!");

        if (payment.checkoutUrl) {
          window.open(payment.checkoutUrl, "_blank");
        } else {
          message.warning("Không nhận được checkoutUrl từ payOS");
        }

        navigate("/admin/payments");
        return;
      }
    } catch (error: any) {
      console.error("Lỗi tạo thanh toán:", error);
      message.error(error?.message || "Lỗi khi tạo thanh toán");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCreatedPayment = async () => {
    if (!createdPayment) return;

    try {
      await paymentApi.confirmByCode(createdPayment.paymentCode);
      message.success("Đã xác nhận thanh toán!");
      setQrModalOpen(false);
      navigate("/admin/payments");
    } catch (error: any) {
      console.error("Lỗi xác nhận thanh toán:", error);
      message.error(error?.message || "Lỗi khi xác nhận thanh toán");
    }
  };

  const getSubmitIcon = () => {
    if (paymentType === "VIETQR") return <QrcodeOutlined />;
    if (paymentType === "PAYOS") return <CreditCardOutlined />;
    return <SaveOutlined />;
  };

  const getSubmitText = () => {
    if (paymentType === "VIETQR") return "Tạo VietQR";
    if (paymentType === "PAYOS") return "Tạo thanh toán payOS";
    return "Lưu thanh toán";
  };

  return (
    <>
      <Card
        bordered={false}
        style={{
          borderRadius: 16,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
          maxWidth: 900,
          margin: "0 auto",
        }}
      >
        <Spin spinning={loading}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              marginBottom: 32,
              gap: 16,
            }}
          >
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate("/admin/payments")}
              size="large"
              style={{ background: "#f5f5f5" }}
            />

            <Title level={4} style={{ margin: 0 }}>
              Tạo thanh toán
            </Title>
          </div>

          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Row gutter={24}>
              <Col xs={24}>
                <Title level={5}>1. Chọn hóa đơn</Title>
              </Col>

              <Col xs={24}>
                <Form.Item
                  name="invoiceId"
                  label="Hóa đơn cần thanh toán"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn hóa đơn",
                    },
                  ]}
                >
                  <Select
                    size="large"
                    placeholder="Chọn hóa đơn còn nợ"
                    showSearch
                    optionFilterProp="label"
                    onChange={handleInvoiceChange}
                    options={invoices.map((invoice) => {
                      const remainingAmount = getRemainingAmount(invoice);

                      return {
                        value: invoice.id,
                        label: `${invoice.invoiceCode} - Phòng ${
                          invoice.roomCode || "-"
                        } - ${invoice.tenantName || "-"} - Còn nợ ${formatVND(
                          remainingAmount
                        )}`,
                      };
                    })}
                  />
                </Form.Item>
              </Col>

              {selectedInvoice && (
                <Col xs={24}>
                  <Alert
                    type="info"
                    showIcon
                    message="Thông tin hóa đơn"
                    description={
                      <div>
                        <div>
                          <Text strong>Mã hóa đơn: </Text>
                          {selectedInvoice.invoiceCode}
                        </div>
                        <div>
                          <Text strong>Phòng: </Text>
                          {selectedInvoice.roomCode || "-"}
                        </div>
                        <div>
                          <Text strong>Khách thuê: </Text>
                          {selectedInvoice.tenantName || "-"}
                        </div>
                        <div>
                          <Text strong>Tổng tiền: </Text>
                          {formatVND(selectedInvoice.amountDue)}
                        </div>
                        <div>
                          <Text strong>Đã trả: </Text>
                          {formatVND(selectedInvoice.amountPaid)}
                        </div>
                        <div>
                          <Text strong>Còn nợ: </Text>
                          <Text type="danger" strong>
                            {formatVND(getRemainingAmount(selectedInvoice))}
                          </Text>
                        </div>
                      </div>
                    }
                    style={{ marginBottom: 24 }}
                  />
                </Col>
              )}

              <Col xs={24}>
                <Title level={5}>2. Thông tin thanh toán</Title>
              </Col>

              <Col xs={24} md={12}>
                <Form.Item
                  name="paymentType"
                  label="Phương thức thanh toán"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng chọn phương thức thanh toán",
                    },
                  ]}
                >
                  <Select size="large">
                    <Select.Option value="CASH">Tiền mặt</Select.Option>
                    <Select.Option value="VIETQR">
                      VietQR chuyển khoản thủ công
                    </Select.Option>
                    <Select.Option value="PAYOS">
                      payOS tự động xác nhận
                    </Select.Option>
                  </Select>
                </Form.Item>
              </Col>

              {paymentType === "CASH" && (
                <Col xs={24} md={12}>
                  <Form.Item
                    name="paymentDate"
                    label="Ngày thanh toán"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng chọn ngày thanh toán",
                      },
                    ]}
                  >
                    <DatePicker
                      format="DD/MM/YYYY"
                      style={{ width: "100%" }}
                      size="large"
                    />
                  </Form.Item>
                </Col>
              )}

              <Col xs={24} md={12}>
                <Form.Item
                  name="amount"
                  label="Số tiền thanh toán"
                  rules={[
                    {
                      required: true,
                      message: "Vui lòng nhập số tiền thanh toán",
                    },
                  ]}
                >
                  <MoneyInput onChange={handleAmountChange} />
                </Form.Item>
              </Col>

              <Col xs={24}>
                <Form.Item name="note" label="Ghi chú">
                  <TextArea
                    rows={3}
                    placeholder={
                      paymentType === "PAYOS"
                        ? "VD: Thanh toán tự động qua payOS"
                        : paymentType === "VIETQR"
                        ? "VD: Tạo QR chuyển khoản tiền phòng"
                        : "VD: Khách trả tiền mặt tháng 6"
                    }
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginTop: 16, textAlign: "right" }}>
              <Space size="middle">
                <Button onClick={() => navigate("/admin/payments")} size="large">
                  Hủy bỏ
                </Button>

                <Button
                  type="primary"
                  htmlType="submit"
                  icon={getSubmitIcon()}
                  loading={submitting}
                  size="large"
                  style={{ borderRadius: 8 }}
                >
                  {getSubmitText()}
                </Button>
              </Space>
            </Form.Item>
          </Form>
        </Spin>
      </Card>

      <Modal
        title="VietQR thanh toán"
        open={qrModalOpen}
        onCancel={() => {
          setQrModalOpen(false);
          navigate("/admin/payments");
        }}
        footer={[
          <Button
            key="close"
            onClick={() => {
              setQrModalOpen(false);
              navigate("/admin/payments");
            }}
          >
            Để sau
          </Button>,
          <Button
            key="confirm"
            type="primary"
            onClick={handleConfirmCreatedPayment}
          >
            Xác nhận đã nhận tiền
          </Button>,
        ]}
        centered
      >
        {createdPayment && (
          <div style={{ textAlign: "center" }}>
            <Paragraph>
              <Text strong>Mã thanh toán: </Text>
              {createdPayment.paymentCode}
            </Paragraph>

            <Paragraph>
              <Text strong>Số tiền: </Text>
              {formatVND(createdPayment.amount)}
            </Paragraph>

            <Paragraph>
              <Text strong>Nội dung CK: </Text>
              {createdPayment.qrContent || "-"}
            </Paragraph>

            {createdPayment.qrCodeUrl && (
              <Image
                src={createdPayment.qrCodeUrl}
                alt="VietQR"
                width={280}
                style={{ borderRadius: 12 }}
              />
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

export default PaymentFormPage;
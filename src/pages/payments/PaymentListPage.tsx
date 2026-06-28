import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Space,
  Popconfirm,
  message,
  Typography,
  Card,
  Tag,
  Tooltip,
  Modal,
  Image,
} from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  QrcodeOutlined,
  CreditCardOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { paymentApi } from "../../api/paymentApi";
import type { Payment } from "../../types/payment.type";
import { useAuth } from "../../context/AuthContext";

const { Title, Text, Paragraph } = Typography;

const formatVND = (value?: number | null) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
};

const getArrayData = <T,>(response: any): T[] => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

const getPaymentMethodTag = (method?: string) => {
  if (method === "CASH") return <Tag color="green">Tiền mặt</Tag>;
  if (method === "BANK_TRANSFER") return <Tag color="blue">VietQR</Tag>;
  if (method === "PAYOS") return <Tag color="purple">payOS</Tag>;

  return <Tag>{method || "Không rõ"}</Tag>;
};

const getPaymentStatusTag = (status?: string) => {
  const normalizedStatus = status?.toUpperCase() || "";
  const map: Record<string, { color: string; text: string }> = {
    PENDING: { color: "orange", text: "Chờ thanh toán" },
    PAID: { color: "green", text: "Đã thanh toán" },
    CANCELLED: { color: "default", text: "Đã hủy" },
    FAILED: { color: "red", text: "Thất bại" },
  };

  const config = map[normalizedStatus] || {
    color: "default",
    text: status || "Không rõ",
  };

  return <Tag color={config.color}>{config.text}</Tag>;
};

const PaymentListPage: React.FC = () => {
  const [data, setData] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTenant = user?.role === 'TENANT';

  const fetchPayments = async () => {
    setLoading(true);

    try {
      const response = isTenant
        ? await paymentApi.getMyPayments()
        : await paymentApi.getAll();

      const payments = getArrayData<Payment>(response);

      if (isTenant) {
        // Chỉ hiển thị các giao dịch đã thanh toán thành công (PAID)
        const successfulPayments = payments.filter(p => p.status?.toUpperCase() === "PAID");
        setData(successfulPayments);
      } else {
        setData(payments);
      }
    } catch (error) {
      console.error("Lỗi tải danh sách thanh toán:", error);
      message.error("Lỗi khi tải danh sách thanh toán");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleOpenQr = (payment: Payment) => {
    setSelectedPayment(payment);
    setQrModalOpen(true);
  };

  const handleConfirm = async (paymentCode: string) => {
    try {
      await paymentApi.confirmByCode(paymentCode);
      message.success("Đã xác nhận thanh toán");
      fetchPayments();
    } catch (error: any) {
      console.error("Lỗi xác nhận thanh toán:", error);
      message.error(error?.message || "Lỗi khi xác nhận thanh toán");
    }
  };

  const handleCancel = async (paymentCode: string) => {
    try {
      await paymentApi.cancelByCode(paymentCode);
      message.success("Đã hủy thanh toán");
      fetchPayments();
    } catch (error: any) {
      console.error("Lỗi hủy thanh toán:", error);
      message.error(error?.message || "Lỗi khi hủy thanh toán");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await paymentApi.deletePayment(id);
      message.success("Đã xóa thanh toán");
      fetchPayments();
    } catch (error: any) {
      console.error("Lỗi xóa thanh toán:", error);
      message.error(error?.message || "Lỗi khi xóa thanh toán");
    }
  };

  const columns = [
    {
      title: "Mã thanh toán",
      dataIndex: "paymentCode",
      key: "paymentCode",
      fixed: "left" as const,
      width: 190,
      render: (value: string) => <Text strong>{value}</Text>,
    },
    {
      title: "Mã hóa đơn",
      dataIndex: "invoiceCode",
      key: "invoiceCode",
      width: 170,
      render: (value: string) => value || "-",
    },
    {
      title: "Phòng",
      dataIndex: "roomCode",
      key: "roomCode",
      width: 100,
      render: (value: string) => value || "-",
    },
    {
      title: "Khách thuê",
      dataIndex: "tenantName",
      key: "tenantName",
      width: 180,
      render: (value: string) => value || "-",
    },
    {
      title: "Ngày thanh toán",
      dataIndex: "paymentDate",
      key: "paymentDate",
      width: 150,
      render: (value: string) => value || "-",
    },
    {
      title: "Số tiền",
      dataIndex: "amount",
      key: "amount",
      align: "right" as const,
      width: 150,
      render: (value: number) => <Text strong>{formatVND(value)}</Text>,
    },
    {
      title: "Phương thức",
      dataIndex: "paymentMethod",
      key: "paymentMethod",
      width: 140,
      render: (value: string) => getPaymentMethodTag(value),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 150,
      render: (value: string) => getPaymentStatusTag(value),
    },
    {
      title: "Nội dung CK",
      dataIndex: "qrContent",
      key: "qrContent",
      width: 240,
      render: (value: string, record: Payment) => {
        if (record.paymentMethod === "PAYOS") {
          return record.qrContent || record.payosOrderCode || "-";
        }

        return value || "-";
      },
    },
    {
      title: "Ghi chú",
      dataIndex: "note",
      key: "note",
      width: 220,
      render: (value: string) => value || "-",
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center" as const,
      fixed: "right" as const,
      width: 180,
      render: (_: unknown, record: Payment) => {
        const isPending = record.status?.toUpperCase() === "PENDING";
        
        if (isTenant) {
          if (isPending) {
            return (
              <Space size="small">
                {record.paymentMethod === "BANK_TRANSFER" && (
                  <Button
                    type="primary"
                    size="small"
                    icon={<QrcodeOutlined />}
                    onClick={() => handleOpenQr(record)}
                  >
                    Xem QR
                  </Button>
                )}
                {record.paymentMethod === "PAYOS" && record.checkoutUrl && (
                  <Button
                    type="primary"
                    size="small"
                    icon={<CreditCardOutlined />}
                    onClick={() => window.open(record.checkoutUrl, "_blank")}
                  >
                    Thanh toán
                  </Button>
                )}
              </Space>
            );
          }
          return "-";
        }

        // Admin actions
        return (
          <Space size="small">
            {isPending && record.paymentMethod === "BANK_TRANSFER" && (
              <>
                <Tooltip title="Xác nhận đã nhận tiền">
                  <Button
                    type="text"
                    icon={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
                    onClick={() => handleConfirm(record.paymentCode)}
                  />
                </Tooltip>
                <Tooltip title="Hủy giao dịch">
                  <Button
                    type="text"
                    danger
                    icon={<CloseCircleOutlined />}
                    onClick={() => handleCancel(record.paymentCode)}
                  />
                </Tooltip>
              </>
            )}
            <Popconfirm
              title="Xóa giao dịch này?"
              description="Bạn có chắc muốn xóa lịch sử thanh toán này?"
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(record.id)}
            >
              <Tooltip title="Xóa thanh toán">
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      }
    }
  ];

  // Nếu là tenant và không có giao dịch pending nào cần quét QR hoặc mở checkout, có thể ẩn cột thao tác hoàn toàn
  // Tuy nhiên, vì tenant cần xem QR thanh toán (qrCodeUrl) hoặc thanh toán PAYOS (checkoutUrl) khi status là PENDING,
  // chúng ta giữ nguyên cột thao tác nhưng ẩn đi các nút hành động của Admin (Xác nhận, Hủy, Xóa).
  // Do đó không cần lọc bỏ hoàn toàn cột action để tenant vẫn có thể thanh toán online!

  return (
    <>
      <Card
        bordered={false}
        style={{
          borderRadius: 16,
          boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24,
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            {isTenant ? "Lịch sử Thanh toán" : "Quản lý Thanh toán"}
          </Title>

          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchPayments}>
              Tải lại
            </Button>

            {!isTenant && (
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate("/admin/payments/new")}
                size="large"
                style={{ borderRadius: 8 }}
              >
                Tạo thanh toán
              </Button>
            )}
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: "max-content" }}
          pagination={{
            pageSize: 8,
            showSizeChanger: true,
            pageSizeOptions: ["8", "10", "20", "50"],
          }}
        />
      </Card>

      <Modal
        title="Mã QR thanh toán"
        open={qrModalOpen}
        onCancel={() => setQrModalOpen(false)}
        footer={[
          <Button key="close" onClick={() => setQrModalOpen(false)}>
            Đóng
          </Button>,
        ]}
        centered
      >
        {selectedPayment && (
          <div style={{ textAlign: "center" }}>
            <Paragraph>
              <Text strong>Mã thanh toán: </Text>
              {selectedPayment.paymentCode}
            </Paragraph>

            <Paragraph>
              <Text strong>Số tiền: </Text>
              {formatVND(selectedPayment.amount)}
            </Paragraph>

            <Paragraph>
              <Text strong>Nội dung CK: </Text>
              {selectedPayment.qrContent || "-"}
            </Paragraph>

            {selectedPayment.qrCodeUrl && (
              <Image
                src={selectedPayment.qrCodeUrl}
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

export default PaymentListPage;
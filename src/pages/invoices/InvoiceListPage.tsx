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
  Spin,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  QrcodeOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { invoiceApi } from "../../api/invoiceApi";
import { paymentApi } from "../../api/paymentApi";
import type { Invoice } from "../../types/invoice.type";
import { useAuth } from "../../context/AuthContext";
import type { Payment } from "../../types/payment.type";

const { Title, Text, Paragraph } = Typography;

const formatVND = (value?: number | null) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
};

const getInvoiceStatusTag = (status?: string) => {
  const normalizedStatus = status?.toUpperCase() || "";
  const map: Record<string, { color: string; text: string }> = {
    UNPAID: { color: "red", text: "Chưa TT" },
    PARTIALLY_PAID: { color: "orange", text: "TT 1 phần" },
    PAID: { color: "green", text: "Đã TT" },
    OVERDUE: { color: "magenta", text: "Quá hạn" },
    CANCELLED: { color: "default", text: "Đã hủy" },
  };

  const config = map[normalizedStatus] || {
    color: "default",
    text: status || "Không rõ",
  };

  return <Tag color={config.color}>{config.text}</Tag>;
};

const InvoiceListPage: React.FC = () => {
  const [data, setData] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTenant = user?.role === 'TENANT';

  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [createdPayment, setCreatedPayment] = useState<Payment | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const fetchInvoices = async () => {
    setLoading(true);

    try {
      let response: any;
      if (isTenant) {
        response = await invoiceApi.getMyInvoices();
        const rawData = response || [];
        const allInvoices = rawData.flatMap((item: any) => item.invoices || []);
        console.log("Hóa đơn đã được làm phẳng:", allInvoices);
        setData(allInvoices);
      } else {
        response = await invoiceApi.getAll();
        const rawData = response || [];
        console.log("Hóa đơn:", rawData);
        setData(rawData);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách hóa đơn:", error);
      message.error("Lỗi khi tải danh sách hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // Polling trạng thái thanh toán VietQR tự động
  useEffect(() => {
    let intervalId: any;

    if (qrModalOpen && createdPayment) {
      const pollPaymentStatus = async () => {
        try {
          const response = await paymentApi.getByCode(createdPayment.paymentCode);
          const payment = (response as any)?.data || response;

          if (payment && payment.status?.toUpperCase() === "PAID") {
            message.success("Thanh toán thành công! Hóa đơn đã được cập nhật.");
            setQrModalOpen(false);
            fetchInvoices();
          }
        } catch (error) {
          console.error("Lỗi khi kiểm tra trạng thái thanh toán:", error);
        }
      };

      // Kiểm tra mỗi 3 giây
      intervalId = setInterval(pollPaymentStatus, 3000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [qrModalOpen, createdPayment]);

  const handleDelete = async (invoiceCode: string) => {
    try {
      await invoiceApi.deleteByCode(invoiceCode);
      message.success("Đã xóa hóa đơn!");
      fetchInvoices();
    } catch (error) {
      console.error("Lỗi khi xóa hóa đơn:", error);
      message.error("Lỗi khi xóa hóa đơn");
    }
  };

  const handlePayPayOs = async (invoice: Invoice) => {
    setPaymentLoading(true);
    const remaining = invoice.remainingAmount ?? (invoice.amountDue || 0) - (invoice.amountPaid || 0);

    try {
      const payload = {
        invoiceId: invoice.id,
        amount: remaining,
        note: `Thanh toán hóa đơn ${invoice.invoiceCode}`
      };

      const response = await paymentApi.createPayOs(payload);
      const paymentData = (response as any)?.data || response;
      setCreatedPayment(paymentData);
      setQrModalOpen(true);
      message.success("Tạo liên kết thanh toán payOS thành công!");

      if (paymentData.checkoutUrl) {
        window.open(paymentData.checkoutUrl, "_blank");
      }
    } catch (error: any) {
      console.error("Lỗi tạo thanh toán payOS:", error);
      message.error(error?.message || "Lỗi khi tạo liên kết thanh toán");
    } finally {
      setPaymentLoading(false);
    }
  };

  const columns = [
    {
      title: "Mã HĐ",
      dataIndex: "invoiceCode",
      key: "invoiceCode",
      fixed: "left" as const,
      width: 170,
      render: (text: string) => <Text strong>{text}</Text>,
    },
    {
      title: "Kỳ thu",
      key: "period",
      width: 100,
      render: (_: unknown, record: Invoice) =>
        `T${record.invoiceMonth}/${record.invoiceYear}`,
    },
    {
      title: "Phòng",
      dataIndex: "roomCode",
      key: "roomCode",
      width: 100,
      render: (roomCode: string) => roomCode || "-",
    },
    {
      title: "Khách thuê",
      dataIndex: "tenantName",
      key: "tenantName",
      width: 180,
      render: (tenantName: string) => tenantName || "-",
    },
    {
      title: "Tiền phòng",
      dataIndex: "roomAmount",
      key: "roomAmount",
      align: "right" as const,
      width: 140,
      render: (value: number) => formatVND(value),
    },
    {
      title: "Tiền điện",
      key: "electricAmount",
      align: "right" as const,
      width: 160,
      render: (_: unknown, record: Invoice) => (
        <div>
          <div>{formatVND((record.electricUnitPrice || 0) * (record.electricUsage || 0))}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.electricUsage || 0} số × {formatVND(record.electricUnitPrice)}
          </Text>
        </div>
      ),
    },
    {
      title: "Tiền nước",
      key: "waterAmount",
      align: "right" as const,
      width: 160,
      render: (_: unknown, record: Invoice) => (
        <div>
          <div>{formatVND((record.waterUnitPrice || 0) * (record.waterUsage || 0))}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {record.waterUsage || 0} m³ × {formatVND(record.waterUnitPrice)}
          </Text>
        </div>
      ),
    },
    {
      title: "Dịch vụ",
      dataIndex: "serviceAmount",
      key: "serviceAmount",
      align: "right" as const,
      width: 130,
      render: (value: number) => formatVND(value),
    },
    {
      title: "Khác",
      dataIndex: "otherAmount",
      key: "otherAmount",
      align: "right" as const,
      width: 120,
      render: (value: number) => formatVND(value),
    },
    {
      title: "Giảm giá",
      dataIndex: "discountAmount",
      key: "discountAmount",
      align: "right" as const,
      width: 120,
      render: (value: number) => (
        <Text type="danger">-{formatVND(value)}</Text>
      ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "amountDue",
      key: "amountDue",
      align: "right" as const,
      width: 150,
      render: (value: number) => <Text strong>{formatVND(value)}</Text>,
    },
    {
      title: "Đã trả",
      dataIndex: "amountPaid",
      key: "amountPaid",
      align: "right" as const,
      width: 140,
      render: (value: number) => (
        <Text type="success">{formatVND(value)}</Text>
      ),
    },
    {
      title: "Còn nợ",
      key: "remainingAmount",
      align: "right" as const,
      width: 140,
      render: (_: unknown, record: Invoice) => {
        const remaining =
          record.remainingAmount ?? (record.amountDue || 0) - (record.amountPaid || 0);

        return (
          <Text strong type={remaining > 0 ? "danger" : "success"}>
            {formatVND(remaining)}
          </Text>
        );
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status: string) => getInvoiceStatusTag(status),
    },
    {
      title: "Hạn trả",
      dataIndex: "dueDate",
      key: "dueDate",
      width: 130,
      render: (dueDate: string) => dueDate ? new Date(dueDate).toLocaleDateString("vi-VN") : "-",
    },
    {
      title: "Thao tác",
      key: "action",
      align: "center" as const,
      fixed: "right" as const,
      width: isTenant ? 150 : 120,
      render: (_: unknown, record: Invoice) => {
        if (isTenant) {
          const statusUpper = record.status?.toUpperCase() || "";
          const isPayable = statusUpper !== "PAID" && statusUpper !== "CANCELLED";
          return isPayable ? (
            <Button
              type="primary"
              size="small"
              icon={<QrcodeOutlined />}
              onClick={() => handlePayPayOs(record)}
              style={{
                borderRadius: 8,
                background: "linear-gradient(135deg, #42b87a, #339966)",
                border: "none",
                boxShadow: "0 2px 6px rgba(66, 184, 122, 0.2)",
                height: 32
              }}
            >
              Thanh toán
            </Button>
          ) : (
            <Text type="secondary" style={{ fontSize: 13 }}>-</Text>
          );
        }

        return (
          <Space size="small">
            <Tooltip title="Sửa hóa đơn">
              <Button
                type="text"
                icon={<EditOutlined style={{ color: "#1890ff" }} />}
                onClick={() => navigate(`/invoices/${record.invoiceCode}`)}
              />
            </Tooltip>

            <Popconfirm
              title="Xóa hóa đơn này?"
              description={`Bạn có chắc muốn xóa hóa đơn ${record.invoiceCode}?`}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={() => handleDelete(record.invoiceCode)}
            >
              <Tooltip title="Xóa hóa đơn">
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Tooltip>
            </Popconfirm>
          </Space>
        );
      }
    },
  ];

  // Cả admin và tenant đều có cột hành động (tenant dùng để thanh toán VietQR)
  const filteredColumns = columns;

  return (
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
          {isTenant ? "Danh sách Hóa đơn" : "Quản lý Hóa đơn"}
        </Title>

        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchInvoices}>
            Tải lại
          </Button>

          {!isTenant && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate("/invoices/new")}
              size="large"
              style={{ borderRadius: 8 }}
            >
              Tạo hóa đơn
            </Button>
          )}
        </Space>
      </div>

      <Spin spinning={paymentLoading} tip="Đang khởi tạo mã QR thanh toán...">
        <Table
          columns={filteredColumns}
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
      </Spin>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <QrcodeOutlined style={{ color: '#42b87a', fontSize: 20 }} />
            <span style={{ fontWeight: 600 }}>Thanh toán hóa đơn qua payOS</span>
          </div>
        }
        open={qrModalOpen}
        onCancel={() => {
          setQrModalOpen(false);
          fetchInvoices();
        }}
        footer={[
          createdPayment?.checkoutUrl && (
            <Button
              key="payos-link"
              type="dashed"
              onClick={() => window.open(createdPayment.checkoutUrl, "_blank")}
              style={{ borderRadius: 8, height: 38 }}
            >
              Mở trang thanh toán
            </Button>
          ),
          <Button
            key="close"
            type="primary"
            style={{ borderRadius: 8, background: '#42b87a', borderColor: '#42b87a', height: 38 }}
            onClick={() => {
              setQrModalOpen(false);
              fetchInvoices();
            }}
          >
            Đóng
          </Button>,
        ]}
        centered
        width={400}
        bodyStyle={{ padding: '20px 24px' }}
      >
        {createdPayment && (
          <div style={{ textAlign: "center" }}>
            <Paragraph>
              <Text type="secondary" style={{ fontSize: 13 }}>Quét mã QR bằng ứng dụng ngân hàng hoặc mở trang thanh toán payOS để hoàn tất</Text>
            </Paragraph>

            {createdPayment.qrCode ? (
              <div style={{
                background: '#f9f9f9',
                padding: 12,
                borderRadius: 16,
                display: 'inline-block',
                border: '1px dashed #e8e8e8',
                marginBottom: 16
              }}>
                <Image
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(createdPayment.qrCode)}`}
                  alt="payOS QR Code"
                  width={260}
                  style={{ borderRadius: 8 }}
                  preview={false}
                />
              </div>
            ) : createdPayment.qrCodeUrl ? (
              <div style={{
                background: '#f9f9f9',
                padding: 12,
                borderRadius: 16,
                display: 'inline-block',
                border: '1px dashed #e8e8e8',
                marginBottom: 16
              }}>
                <Image
                  src={createdPayment.qrCodeUrl}
                  alt="payOS QR Url"
                  width={260}
                  style={{ borderRadius: 8 }}
                  preview={false}
                />
              </div>
            ) : null}

            <div style={{ textAlign: "left", background: '#f5f7fa', padding: 16, borderRadius: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text type="secondary">Mã thanh toán:</Text>
                <Text strong>{createdPayment.paymentCode}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Text type="secondary">Số tiền:</Text>
                <Text strong type="danger" style={{ fontSize: 16 }}>{formatVND(createdPayment.amount)}</Text>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <Text type="secondary">Nội dung CK:</Text>
                <Text strong style={{ color: '#1890ff' }}>{createdPayment.qrContent || "-"}</Text>
              </div>
            </div>

            <Paragraph style={{ marginTop: 16, color: '#8c8c8c', fontSize: 12, marginBottom: 0 }}>
              * Lưu ý: Cửa sổ thanh toán payOS đã được tự động mở. Nếu bị chặn, bạn có thể click nút "Mở trang thanh toán" ở trên.
            </Paragraph>
          </div>
        )}
      </Modal>
    </Card>
  );
};

export default InvoiceListPage;
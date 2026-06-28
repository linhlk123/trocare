import React, { useState, useEffect } from 'react';
import { Typography, Card, Row, Col, Progress, Statistic, Table, Badge, Button, Space, message, Spin } from 'antd';
import {
  HomeOutlined,
  DollarOutlined,
  TeamOutlined,
  AlertOutlined,
  CalendarOutlined,
  ArrowUpOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import dayjs from 'dayjs';
import { dashboardApi } from '../../api/dashboardApi';

const { Title, Text } = Typography;

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    dashboardApi.getStatistics()
      .then((res: any) => {
        const responseData = res.data || res;
        setData(responseData);
      })
      .catch((err: any) => {
        console.error("Lỗi tải báo cáo:", err);
        message.error("Lỗi khi tải dữ liệu báo cáo thống kê từ máy chủ.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const cardStyle: React.CSSProperties = {
    borderRadius: 16,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
    border: '1px solid #f0f0f0',
    background: '#ffffff',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between'
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('vi-VN').format(val || 0);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" tip="Đang tải dữ liệu báo cáo..." />
      </div>
    );
  }

  if (!data) {
    return (
      <Card style={{ textAlign: 'center', padding: 48, borderRadius: 16, marginTop: 24 }}>
        <Text type="secondary">Không có dữ liệu báo cáo.</Text>
      </Card>
    );
  }

  // Overdue invoices table columns config
  const overdueColumns = [
    {
      title: 'Phòng',
      dataIndex: 'roomCode',
      key: 'roomCode',
      render: (text: string) => <Text style={{ fontWeight: 600 }}>{text}</Text>
    },
    {
      title: 'Khách thuê',
      dataIndex: 'tenantName',
      key: 'tenantName',
    },
    {
      title: 'Tiền nợ',
      dataIndex: 'debtAmount',
      key: 'debtAmount',
      render: (value: number) => <Text type="danger" style={{ fontWeight: 'bold' }}>{formatCurrency(value)} VNĐ</Text>
    },
    {
      title: 'Quá hạn',
      dataIndex: 'overdueDays',
      key: 'overdueDays',
      render: (days: number) => <Badge count={`${days} ngày`} style={{ backgroundColor: '#ff4d4f' }} />
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Badge status="error" text={status === 'UNPAID' ? 'CHƯA TRẢ' : 'TRẢ 1 PHẦN'} />
      )
    }
  ];

  // Expiring contracts table columns config
  const expiringColumns = [
    {
      title: 'Phòng',
      dataIndex: 'roomCode',
      key: 'roomCode',
      render: (text: string) => <Text style={{ fontWeight: 600 }}>{text}</Text>
    },
    {
      title: 'Khách thuê',
      dataIndex: 'tenantName',
      key: 'tenantName',
    },
    {
      title: 'Ngày hết hạn',
      dataIndex: 'endDate',
      key: 'endDate',
      render: (date: string) => <Text style={{ color: '#faad14', fontWeight: 500 }}>{dayjs(date).format('DD/MM/YYYY')}</Text>
    },
    {
      title: 'Còn lại',
      dataIndex: 'daysLeft',
      key: 'daysLeft',
      render: (days: number) => <Text type="warning">{days} ngày</Text>
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: any) => (
        <Button
          type="primary"
          size="small"
          onClick={() => {
            message.info(`Điều hướng đến trang hợp đồng để gia hạn phòng ${record.roomCode}`);
            navigate(`/contracts`);
          }}
          style={{ borderRadius: 6, fontSize: 12 }}
        >
          Gia hạn
        </Button>
      )
    }
  ];

  // Calculate percentage of collected revenue safely
  const collectedPercent = data.projectedRevenue > 0
    ? Math.round((data.collectedRevenue / data.projectedRevenue) * 100)
    : 0;

  return (
    <div style={{ padding: '4px 0', minHeight: '85vh' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0, fontWeight: 700, color: '#262626' }}>
          Tổng Quan Vận Hành
        </Title>
        <Text type="secondary">Cập nhật tình hình doanh thu, phòng trống và cảnh báo vận hành thời gian thực từ dữ liệu máy chủ.</Text>
      </div>

      {/* Grid 4 columns: Key Metrics */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        {/* Metric 1: Occupancy Rate */}
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 24, height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <Statistic
                title={<span style={{ fontSize: 14, color: '#8c8c8c' }}>Tỷ lệ lấp đầy</span>}
                value={`${data.occupiedRooms || 0}/${data.activeRooms || 0}`}
                suffix="phòng"
                valueStyle={{ fontSize: 26, fontWeight: 700, color: '#262626' }}
              />
              <div style={{ background: '#e6f7ff', padding: 12, borderRadius: 12 }}>
                <HomeOutlined style={{ fontSize: 20, color: '#1890ff' }} />
              </div>
            </div>
            <Progress
              percent={parseFloat((data.fillRate || 0).toFixed(1))}
              status="active"
              strokeColor="#1890ff"
              strokeWidth={8}
              style={{ marginTop: 8 }}
            />
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Tỷ lệ thuê đạt <strong style={{ color: '#1890ff' }}>{(data.fillRate || 0).toFixed(1)}%</strong>
              </Text>
            </div>
          </Card>
        </Col>

        {/* Metric 2: Projected Revenue */}
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <Statistic
                title={<span style={{ fontSize: 14, color: '#8c8c8c' }}>Doanh thu dự kiến</span>}
                value={data.projectedRevenue || 0}
                suffix="đ"
                valueStyle={{ fontSize: 26, fontWeight: 700, color: '#1890ff' }}
                formatter={(val) => formatCurrency(Number(val))}
              />
              <div style={{ background: '#f9f0ff', padding: 12, borderRadius: 12 }}>
                <DollarOutlined style={{ fontSize: 20, color: '#722ed1' }} />
              </div>
            </div>
            <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 4 }}>
              <ArrowUpOutlined style={{ color: '#52c41a', fontSize: 12 }} />
              <Text type="secondary" style={{ fontSize: 12 }}>
                Phát sinh kỳ này (tổng hóa đơn)
              </Text>
            </div>
          </Card>
        </Col>

        {/* Metric 3: Collected & Debt */}
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <span style={{ fontSize: 14, color: '#8c8c8c' }}>Thực thu & Nợ đọng</span>
              <div style={{ background: '#f6ffed', padding: 8, borderRadius: 8 }}>
                <Text style={{ color: '#52c41a', fontSize: 12, fontWeight: 600 }}>Tháng này</Text>
              </div>
            </div>
            <Row gutter={8} style={{ marginTop: 4 }}>
              <Col span={12} style={{ borderRight: '1px solid #f0f0f0' }}>
                <Statistic
                  title={<span style={{ fontSize: 11, color: '#52c41a' }}>Đã thu</span>}
                  value={data.collectedRevenue || 0}
                  valueStyle={{ fontSize: 16, fontWeight: 700, color: '#52c41a' }}
                  formatter={(val) => formatCurrency(Number(val))}
                />
              </Col>
              <Col span={12} style={{ paddingLeft: 12 }}>
                <Statistic
                  title={<span style={{ fontSize: 11, color: '#ff4d4f' }}>Công nợ lũy kế</span>}
                  value={data.debtAmount || 0}
                  valueStyle={{ fontSize: 16, fontWeight: 700, color: '#ff4d4f' }}
                  formatter={(val) => formatCurrency(Number(val))}
                />
              </Col>
            </Row>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Thực thu tháng này đạt <strong style={{ color: '#52c41a' }}>{collectedPercent}%</strong>
              </Text>
            </div>
          </Card>
        </Col>

        {/* Metric 4: Active Tenants */}
        <Col xs={24} sm={12} xl={6}>
          <Card style={cardStyle} bodyStyle={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <Statistic
                title={<span style={{ fontSize: 14, color: '#8c8c8c' }}>Khách thuê hoạt động</span>}
                value={data.activeTenants || 0}
                suffix="khách"
                valueStyle={{ fontSize: 26, fontWeight: 700, color: '#722ed1' }}
              />
              <div style={{ background: '#fff0f6', padding: 12, borderRadius: 12 }}>
                <TeamOutlined style={{ fontSize: 20, color: '#eb2f96' }} />
              </div>
            </div>
            <div style={{ marginTop: 24 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Có hợp đồng đang hiệu lực
              </Text>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Grid 2 columns: Charts */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        {/* Left Column: Stacked Bar Chart for 6 Months Revenue */}
        <Col xs={24} lg={14}>
          <Card
            title={<span style={{ fontWeight: 600, color: '#262626' }}>Doanh thu 6 tháng gần nhất</span>}
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
          >
            <div style={{ padding: '8px 0' }}>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart
                  data={data.monthlyRevenueTrend || []}
                  margin={{ top: 15, right: 10, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#8c8c8c', fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8c8c8c', fontSize: 11 }}
                    tickFormatter={(v) => `${v / 1000000}M`}
                  />
                  <Tooltip
                    formatter={(value: any, name: any) => [`${formatCurrency(value)} VNĐ`, name]}
                    contentStyle={{ borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,0.08)', border: 'none' }}
                  />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Bar dataKey="paidAmount" name="Đã thu" stackId="a" fill="#52c41a" barSize={32} />
                  <Bar dataKey="debtAmount" name="Còn nợ" stackId="a" fill="#ff4d4f" barSize={32} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        {/* Right Column: Doughnut Chart for Room Status */}
        <Col xs={24} lg={10}>
          <Card
            title={<span style={{ fontWeight: 600, color: '#262626' }}>Trạng thái phòng trọ</span>}
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.04)', height: '100%' }}
          >
            <div style={{ position: 'relative', width: '100%', height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.roomStatusDistribution || []}
                    cx="50%"
                    cy="45%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {(data.roomStatusDistribution || []).map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => [`${value} phòng`]} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
              <div style={{
                position: 'absolute',
                top: '40%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none'
              }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: '#262626', lineHeight: 1 }}>
                  {data.totalRooms || 0}
                </div>
                <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>Tổng số phòng</div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Grid 2 columns: Warning & Urgent Tasks */}
      <Row gutter={[24, 24]}>
        {/* Urgent Task 1: Overdue Invoices */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <AlertOutlined style={{ color: '#ff4d4f' }} />
                <span style={{ fontWeight: 600, color: '#262626' }}>Hóa đơn quá hạn</span>
              </Space>
            }
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}
          >
            <Table
              dataSource={data.overdueInvoices || []}
              columns={overdueColumns}
              pagination={false}
              size="middle"
              locale={{ emptyText: 'Không có hóa đơn quá hạn nào.' }}
            />
          </Card>
        </Col>

        {/* Urgent Task 2: Expiring Contracts */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <CalendarOutlined style={{ color: '#faad14' }} />
                <span style={{ fontWeight: 600, color: '#262626' }}>Hợp đồng sắp hết hạn</span>
              </Space>
            }
            bordered={false}
            style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.04)', height: '100%' }}
          >
            <Table
              dataSource={data.expiringContracts || []}
              columns={expiringColumns}
              pagination={false}
              size="middle"
              locale={{ emptyText: 'Không có hợp đồng nào sắp hết hạn.' }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default DashboardPage;
import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Typography, Card, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { utilityReadingApi } from '../../api/utilityReadingApi';
import type { UtilityReading } from '../../types/utilityReading.type';

const { Title, Text } = Typography;

const UtilityReadingListPage: React.FC = () => {
  const [data, setData] = useState<UtilityReading[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchReadings = async () => {
    setLoading(true);
    try {
      const response = await utilityReadingApi.getAll();
      setData(response as unknown as UtilityReading[]);
    } catch (error) {
      message.error("Lỗi khi tải danh sách chỉ số điện nước");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReadings(); }, []);

  const handleDelete = async (id: number) => {
    try {
      await utilityReadingApi.delete(id);
      message.success("Đã xóa bản ghi!");
      fetchReadings();
    } catch (error) { message.error("Lỗi khi xóa"); }
  };

  const columns = [
    { 
      title: 'Kỳ ghi', 
      key: 'period',
      render: (_: any, r: UtilityReading) => <Tag color="blue">{`Tháng ${r.readingMonth}/${r.readingYear}`}</Tag> 
    },
    { title: 'Phòng', dataIndex: 'roomName', key: 'roomName', render: (text: string) => <span style={{ fontWeight: 600 }}>{text}</span> },
    { 
      title: 'Chỉ số Điện (kWh)', 
      key: 'electric',
      render: (_: any, r: UtilityReading) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.oldElectricNumber} → {r.newElectricNumber}</Text>
          <Text strong style={{ color: '#faad14' }}><ThunderboltOutlined /> Dùng: {r.electricUsage || (r.newElectricNumber - r.oldElectricNumber)}</Text>
        </Space>
      )
    },
    { 
      title: 'Chỉ số Nước (m³)', 
      key: 'water',
      render: (_: any, r: UtilityReading) => (
        <Space direction="vertical" size={0}>
          <Text type="secondary" style={{ fontSize: 12 }}>{r.oldWaterNumber} → {r.newWaterNumber}</Text>
          <Text strong style={{ color: '#1890ff' }}>💧 Dùng: {r.waterUsage || (r.newWaterNumber - r.oldWaterNumber)}</Text>
        </Space>
      )
    },
    { title: 'Ghi chú', dataIndex: 'note', key: 'note', ellipsis: true },
    {
      title: 'Thao tác', key: 'action', align: 'center' as const, width: 120,
      render: (_: any, record: UtilityReading) => (
        <Space size="small">
          <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} onClick={() => navigate(`/admin/utility-readings/${record.id}`)} />
          <Popconfirm title="Xóa bản ghi này?" onConfirm={() => handleDelete(record.id)} okButtonProps={{ danger: true }}>
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Chỉ số Điện Nước</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/utility-readings/new')} size="large" style={{ borderRadius: 8 }}>
          Ghi chỉ số mới
        </Button>
      </div>
      <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 'max-content' }} />
    </Card>
  );
};

export default UtilityReadingListPage;
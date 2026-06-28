import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Popconfirm, message, Typography, Card } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { roomApi } from '../../api/roomApi';
import type { Room } from '../../types/room.type';
import { useAuth } from '../../context/AuthContext';

const { Title } = Typography;

// Hàm định dạng tiền Việt Nam
const formatVND = (value: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);

const RoomListPage: React.FC = () => {
  const [data, setData] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTenant = user?.role === 'TENANT';

  // Gọi API lấy danh sách phòng
  const fetchRooms = async () => {
    setLoading(true);
    try {
      if (isTenant) {
        const response = await roomApi.getMyRoom();
        setData((response as unknown as Room[]) || []);
      } else {
        const response = await roomApi.getAll();
        setData(response as unknown as Room[]);
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách phòng từ server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Xử lý xóa phòng
  const handleDelete = async (id: number) => {
    try {
      await roomApi.delete(id);
      message.success("Đã xóa phòng thành công!");
      fetchRooms(); // Tải lại danh sách sau khi xóa
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || error.message || "Lỗi khi xóa phòng";
      message.error(errMsg);
    }
  };

  const columns = [
    { title: 'Mã phòng', dataIndex: 'roomCode', key: 'roomCode', width: 100 },
    { title: 'Tên phòng', dataIndex: 'roomName', key: 'roomName' },
    { title: 'Tầng', dataIndex: 'floorNumber', key: 'floorNumber', align: 'center' as const, width: 80 },
    { title: 'Diện tích', dataIndex: 'area', key: 'area', render: (val: number) => `${val} m²`, width: 100 },
    {
      title: 'Giá thuê',
      dataIndex: 'basePrice',
      key: 'basePrice',
      render: (val: number) => <span style={{ fontWeight: 500 }}>{formatVND(val)}</span>
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          AVAILABLE: 'green', OCCUPIED: 'blue', MAINTENANCE: 'orange', INACTIVE: 'red'
        };
        const labelMap: Record<string, string> = {
          AVAILABLE: 'Trống', OCCUPIED: 'Đã thuê', MAINTENANCE: 'Bảo trì', INACTIVE: 'Ngưng HĐ'
        };
        return <Tag color={colorMap[status] || 'default'}>{labelMap[status] || status}</Tag>;
      }
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      width: 120,
      render: (_: any, record: Room) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined style={{ color: '#1890ff' }} />}
            onClick={() => navigate(`/admin/rooms/${record.id}`)}
          />
          <Popconfirm
            title="Xóa phòng này?"
            description="Bạn có chắc chắn muốn xóa phòng này không?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Nếu là Tenant, loại bỏ cột thao tác
  const filteredColumns = isTenant
    ? columns.filter(col => col.key !== 'action')
    : columns;

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          {isTenant ? "Thông tin phòng trọ" : "Quản lý phòng trọ"}
        </Title>
        {!isTenant && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/admin/rooms/new')}
            size="large"
            style={{ borderRadius: 8 }}
          >
            Thêm phòng mới
          </Button>
        )}
      </div>

      <Table
        columns={filteredColumns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10, position: ['bottomCenter'] }}
        scroll={{ x: 800 }}
      />
    </Card>
  );
};

export default RoomListPage;
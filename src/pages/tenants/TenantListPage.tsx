import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Typography, Card, Tag } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ManOutlined, WomanOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { tenantApi } from '../../api/tenantApi';
import type { Tenant } from '../../types/tenant.type';
import dayjs from 'dayjs';

const { Title } = Typography;

const TenantListPage: React.FC = () => {
  const [data, setData] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchTenants = async () => {
    setLoading(true);
    try {
      const response = await tenantApi.getAll();
      setData(response as unknown as Tenant[]);
    } catch (error) {
      message.error("Lỗi khi tải danh sách khách thuê");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleDelete = async (id: number) => {
    try {
      await tenantApi.delete(id);
      message.success("Đã xóa thông tin khách thuê!");
      fetchTenants();
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || "Lỗi khi xóa khách thuê";
      message.error(errMsg);
    }
  };

  const columns = [
    { 
      title: 'Họ và tên', 
      dataIndex: 'fullName', 
      key: 'fullName',
      render: (text: string) => <span style={{ fontWeight: 500 }}>{text}</span> 
    },
    { title: 'Số điện thoại', dataIndex: 'phone', key: 'phone' },
    { title: 'CCCD/CMND', dataIndex: 'identityNumber', key: 'identityNumber' },
    { 
      title: 'Giới tính', 
      dataIndex: 'gender', 
      key: 'gender',
      align: 'center' as const,
      render: (gender: string) => {
        if (gender === 'MALE') return <Tag color="blue" icon={<ManOutlined />}>Nam</Tag>;
        if (gender === 'FEMALE') return <Tag color="magenta" icon={<WomanOutlined />}>Nữ</Tag>;
        return <Tag color="default">Khác</Tag>;
      }
    },
    { 
      title: 'Ngày sinh', 
      dataIndex: 'dateOfBirth', 
      key: 'dateOfBirth',
      render: (date: string) => date ? dayjs(date).format('DD/MM/YYYY') : '---'
    },
    {
      title: 'Thao tác',
      key: 'action',
      align: 'center' as const,
      width: 120,
      render: (_: any, record: Tenant) => (
        <Space size="small">
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#1890ff' }} />} 
            onClick={() => navigate(`/admin/tenants/${record.id}`)} 
          />
          <Popconfirm 
            title="Xóa khách thuê này?" 
            description="Dữ liệu không thể khôi phục sau khi xóa."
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

  return (
    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý khách thuê</Title>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={() => navigate('/admin/tenants/new')}
          size="large"
          style={{ borderRadius: 8 }}
        >
          Thêm khách thuê
        </Button>
      </div>
      
      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="id" 
        loading={loading}
        pagination={{ pageSize: 10, position: ['bottomCenter'] }}
        scroll={{ x: 800 }} 
      />
    </Card>
  );
};

export default TenantListPage;
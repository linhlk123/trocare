import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Popconfirm, message, Typography, Card, Tag, Modal } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PrinterOutlined, StopOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { contractApi } from '../../api/contractApi';
import type { Contract } from '../../types/contract.type';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';

import './contracts.css'; 

const { Title, Text } = Typography;

const formatVND = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0);

const ContractListPage: React.FC = () => {
  const [data, setData] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(false);
  const [printingContract, setPrintingContract] = useState<Contract | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isTenant = user?.role === 'TENANT';

  const fetchContracts = async () => {
    setLoading(true);
    try {
      if (isTenant) {
        const response = await contractApi.getMyContracts();
        // Giải bọc dữ liệu: lấy trường contract từ mỗi phần tử MyContractResponse
        const mappedContracts = (response as unknown as any[] || []).map((item: any) => {
          const c = item.contract || {};
          // Đảm bảo có roomCode và roomName từ room nếu bên contract chưa có
          if (item.room) {
            if (!c.roomCode) c.roomCode = item.room.roomCode;
            if (!c.roomName) c.roomName = item.room.roomName;
          }
          return c;
        });
        setData(mappedContracts);
      } else {
        const response = await contractApi.getAll();
        setData(response as unknown as Contract[]);
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách hợp đồng");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchContracts(); }, []);

  const handleDelete = async (id: number) => {
    try {
      await contractApi.delete(id);
      message.success("Đã xóa hợp đồng!");
      fetchContracts();
    } catch (error: any) { 
      console.error(error);
      const errMsg = error.response?.data?.message || error.message || "Lỗi khi xóa";
      message.error(errMsg);
    }
  };

  const handleTerminate = async (id: number) => {
    try {
      await contractApi.terminate(id);
      message.success("Đã chấm dứt hợp đồng!");
      fetchContracts();
    } catch (error: any) {
      console.error(error);
      const errMsg = error.response?.data?.message || error.message || "Lỗi khi chấm dứt hợp đồng";
      message.error(errMsg);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    { title: 'Mã HĐ', dataIndex: 'contractCode', key: 'contractCode', render: (text: string) => <span style={{ fontWeight: 600 }}>{text}</span> },
    { title: 'Phòng', dataIndex: 'roomCode', key: 'roomCode' },
    { title: 'Khách thuê', dataIndex: 'tenantName', key: 'tenantName' },
    { 
      title: 'Thời hạn', 
      key: 'duration',
      render: (_: any, r: Contract) => (
        <Text>
          {dayjs(r.startDate).format('DD/MM/YYYY')} - {dayjs(r.endDate).format('DD/MM/YYYY')}
        </Text>
      )
    },
    { title: 'Giá thuê', dataIndex: 'monthlyRent', render: (val: number) => formatVND(val) },
    {
      title: 'Trạng thái', dataIndex: 'status', key: 'status',
      render: (status: string) => {
        const normalized = status?.toUpperCase() || "";
        const map: Record<string, any> = { 
          ACTIVE: { color: 'green', text: 'Đang hiệu lực' }, 
          ENDED: { color: 'red', text: 'Đã kết thúc hợp lệ' }, 
          CANCELLED: { color: 'orange', text: 'Đã hủy / Chấm dứt' }, 
          EXPIRED: { color: 'red', text: 'Hết hạn' }, 
          TERMINATED: { color: 'orange', text: 'Đã chấm dứt' }, 
          PENDING: { color: 'blue', text: 'Chờ duyệt' } 
        };
        const config = map[normalized] || { color: 'default', text: status };
        return <Tag color={config.color}>{config.text}</Tag>;
      }
    },
    {
      title: 'Thao tác', key: 'action', align: 'center' as const, width: 160,
      render: (_: any, record: Contract) => (
        <Space size="small">
          <Button type="text" icon={<PrinterOutlined />} onClick={() => setPrintingContract(record)} title="In/Xuất PDF" />
          {!isTenant && (
            <>
              <Button type="text" icon={<EditOutlined style={{ color: '#1890ff' }} />} onClick={() => navigate(`/admin/contracts/${record.id}`)} />
              {record.status === 'ACTIVE' && (
                <Popconfirm title="Chấm dứt HĐ này?" onConfirm={() => handleTerminate(record.id)}>
                  <Button type="text" icon={<StopOutlined style={{ color: '#faad14' }} />} title="Chấm dứt" />
                </Popconfirm>
              )}
              <Popconfirm title="Xóa HĐ này?" onConfirm={() => handleDelete(record.id)} okButtonProps={{ danger: true }}>
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="contract-table">
      <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0 }}>{isTenant ? "Hợp đồng của tôi" : "Quản lý Hợp đồng"}</Title>
          {!isTenant && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/admin/contracts/new')} size="large" style={{ borderRadius: 8 }}>
              Tạo hợp đồng mới
            </Button>
          )}
        </div>
        
        {/* Đổi x thành 'max-content' để bảng không bị ép bẹp rúm lại */}
        <Table columns={columns} dataSource={data} rowKey="id" loading={loading} scroll={{ x: 'max-content' }} />
      </Card>

      <Modal
        title="Xem trước bản in Hợp đồng"
        open={!!printingContract}
        onCancel={() => setPrintingContract(null)}
        width={800}
        centered
        footer={[
          <Button key="back" onClick={() => setPrintingContract(null)}>Đóng</Button>,
          <Button key="print" type="primary" icon={<PrinterOutlined />} onClick={handlePrint}>Xuất PDF / In</Button>,
        ]}
      >
        {printingContract && (
          <div id="contract-print-area" className="contract-document">
            {/* Quốc hiệu */}
            <div className="contract-header">
              <div className="contract-national">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </div>
              <div className="contract-slogan">
                Độc lập - Tự do - Hạnh phúc
              </div>
              <div className="contract-separator">—o0o—</div>

              <h1>HỢP ĐỒNG THUÊ PHÒNG TRỌ</h1>

              <div className="contract-code">
                (HĐ số: {printingContract.contractCode || "........./20...."})
              </div>
            </div>

            {/* Bên A */}
            <div className="contract-section">
              <h3>BÊN A: BÊN CHO THUÊ</h3>

              <p>
                Họ và Tên:
                <span className="dotted-line">
                  
                </span>
              </p>

              <p>
                Năm sinh:
                <span className="dotted-line"></span>
              </p>

              <p className="contract-row">
                <span>
                  CMND/CCCD:
                  <span className="dotted-line short"></span>
                </span>
                <span>
                  Ngày cấp:
                  <span className="dotted-line tiny"></span>
                </span>
                <span>
                  Nơi cấp:
                  <span className="dotted-line tiny"></span>
                </span>
              </p>

              <p>
                Thường Trú:
                <span className="dotted-line"></span>
              </p>
            </div>

            {/* Bên B */}
            <div className="contract-section">
              <h3>BÊN B: BÊN THUÊ</h3>

              <p>
                Họ và Tên:
                <span className="dotted-line">
                  {printingContract.tenantName || ""}
                </span>
              </p>

              <p>
                Năm sinh:
                <span className="dotted-line">
                  {printingContract.tenantDateOfBirth
                    ? dayjs(printingContract.tenantDateOfBirth).format("DD/MM/YYYY")
                    : ""}
                </span>
              </p>

              <p className="contract-row">
                <span>
                  CMND/CCCD:
                  <span className="dotted-line short">
                    {printingContract.tenantId || ""}
                  </span>
                </span>
                <span>
                  Ngày cấp:
                  <span className="dotted-line tiny"></span>
                </span>
                <span>
                  Nơi cấp:
                  <span className="dotted-line tiny"></span>
                </span>
              </p>

              <p>
                Thường Trú:
                <span className="dotted-line">
                  {printingContract.tenantAddress || ""}
                </span>
              </p>
            </div>

            <p className="contract-italic">
              Hai bên cùng thỏa thuận và đồng ý với nội dung sau:
            </p>

            {/* Điều 1 */}
            <div className="contract-article">
              <h3>ĐIỀU 1: THỎA THUẬN THUÊ.</h3>

              <p>
                Bên A đồng ý cho bên B thuê và bên B đồng ý thuê phòng trọ số
                <span className="dotted-line inline">
                  {printingContract.roomCode || ""}
                </span>
                thuộc dãy phòng trọ/căn nhà số
                <span className="dotted-line inline long">
                  {printingContract.roomName || ""}
                </span>
              </p>

              <p>
                Thời hạn hợp đồng thuê nhà trọ là
                <span className="dotted-line inline tiny">
                  {printingContract.durationMonths || ""}
                </span>
                tháng kể bắt đầu từ ngày
                <span className="dotted-line inline medium">
                  {printingContract.startDate
                    ? dayjs(printingContract.startDate).format("DD/MM/YYYY")
                    : ""}
                </span>
                đến ngày
                <span className="dotted-line inline medium">
                  {printingContract.endDate
                    ? dayjs(printingContract.endDate).format("DD/MM/YYYY")
                    : ""}
                </span>
              </p>
            </div>

            {/* Điều 2 */}
            <div className="contract-article">
              <h3>ĐIỀU 2: TIỀN THUÊ NHÀ TRỌ VÀ TIỀN ĐẶT CỌC.</h3>

              <p>
                - Giá tiền thuê nhà là:
                <span className="dotted-line inline medium">
                  {formatVND(printingContract.monthlyRent)}
                </span>
                đồng/tháng. Bằng chữ:
                <span className="dotted-line inline long"></span>
              </p>

              <p>
                - Tiền thuê nhà bên B thanh toán cho bên A từ ngày mùng
                <span className="dotted-line inline tiny"></span>
                đầu mỗi tháng.
              </p>

              <p>
                - Bên B đặt tiền cọc trước
                <span className="dotted-line inline medium">
                  {formatVND(printingContract.depositAmount)}
                </span>
                đồng. Bằng chữ:
                <span className="dotted-line inline long"></span>
              </p>

              <p>
                cho bên A. Tiền cọc sẽ được trả lại đầy đủ cho bên thuê khi hết hợp đồng
                thuê trọ và thanh toán đầy đủ tiền điện, nước, phí dịch vụ và các khoản
                khác liên quan.
              </p>

              <p>
                - Bên B ngưng hợp đồng trước thời hạn sẽ bị mất tiền cọc. Ngược lại nếu
                Bên A ngưng hợp đồng trước thời hạn thì bồi thường theo thỏa thuận của
                hai bên.
              </p>
            </div>

            {/* Điều 3 */}
            <div className="contract-article">
              <h3>ĐIỀU 3: TRÁCH NHIỆM BÊN A.</h3>

              <p>
                - Giao nhà, trang thiết bị trong nhà cho bên B đúng ngày ký hợp đồng.
              </p>

              <p>
                - Đảm bảo quyền sử dụng phòng trọ hợp pháp cho bên B trong thời hạn thuê.
              </p>

              <p>
                - Hỗ trợ bên B trong quá trình sử dụng phòng trọ khi phát sinh vấn đề
                thuộc trách nhiệm của bên cho thuê.
              </p>
            </div>

            {/* Điều 4 */}
            <div className="contract-article">
              <h3>ĐIỀU 4: TRÁCH NHIỆM BÊN B.</h3>

              <p>
                - Thanh toán đầy đủ tiền thuê phòng, tiền điện, tiền nước, phí dịch vụ
                và các khoản phát sinh đúng hạn.
              </p>

              <p>
                - Giữ gìn vệ sinh, an ninh trật tự, không tự ý sửa chữa, thay đổi kết cấu
                phòng trọ khi chưa được bên A đồng ý.
              </p>

              <p>
                - Không cho người khác thuê lại hoặc sử dụng phòng sai mục đích đã thỏa thuận.
              </p>
            </div>

            {/* Điều 5 */}
            <div className="contract-article">
              <h3>ĐIỀU 5: ĐIỀU KHOẢN CHUNG.</h3>

              <p>
                Hai bên cam kết thực hiện đúng các điều khoản đã ghi trong hợp đồng này.
                Trường hợp phát sinh tranh chấp, hai bên ưu tiên giải quyết bằng thương
                lượng. Nếu không thương lượng được, vụ việc sẽ được giải quyết theo quy
                định của pháp luật.
              </p>

              <p>
                Hợp đồng này được lập thành 02 bản có giá trị pháp lý như nhau, mỗi bên
                giữ 01 bản.
              </p>

              {printingContract.note && (
                <p>
                  - Điều khoản bổ sung:
                  <span className="dotted-line inline long">
                    {printingContract.note}
                  </span>
                </p>
              )}
            </div>

            {/* Ký tên */}
            <div className="contract-signature">
              <div>
                <strong>ĐẠI DIỆN BÊN A</strong>
                <br />
                <em>(Ký, ghi rõ họ tên)</em>
                <div className="signature-space"></div>
              </div>

              <div>
                <strong>ĐẠI DIỆN BÊN B</strong>
                <br />
                <em>(Ký, ghi rõ họ tên)</em>
                <div className="signature-space"></div>
                <strong>{printingContract.tenantName}</strong>
              </div>
            </div>

            
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ContractListPage;
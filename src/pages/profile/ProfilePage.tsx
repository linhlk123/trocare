import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  DatePicker,
  Radio,
  message,
  Spin,
  Typography,
  Row,
  Col,
  Avatar,
  Divider,
} from "antd";
import { UserOutlined, MailOutlined, PhoneOutlined, IdcardOutlined, SaveOutlined } from "@ant-design/icons";
import { tenantApi } from "../../api/tenantApi";
import type { Tenant } from "../../types/tenant.type";
import dayjs from "dayjs";

const { Title, Paragraph, Text } = Typography;

const ProfilePage: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [profile, setProfile] = useState<Tenant | null>(null);
  const [form] = Form.useForm();

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await tenantApi.getMyProfile();
      // API response might be wrapped in ApiResponse or list
      const tenantData = (response as any)?.data || response;
      setProfile(tenantData);
      
      // Khởi tạo các giá trị của form
      form.setFieldsValue({
        fullName: tenantData.fullName,
        phone: tenantData.phone,
        email: tenantData.email,
        identityNumber: tenantData.identityNumber,
        dateOfBirth: tenantData.dateOfBirth ? dayjs(tenantData.dateOfBirth) : null,
        gender: tenantData.gender || "OTHER",
        address: tenantData.address,
        note: tenantData.note,
      });
    } catch (error) {
      console.error("Lỗi khi tải thông tin cá nhân:", error);
      message.error("Lỗi khi tải thông tin cá nhân");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const onFinish = async (values: any) => {
    setSaving(true);
    try {
      const updateData: Partial<Tenant> = {
        fullName: values.fullName,
        email: values.email,
        identityNumber: values.identityNumber,
        dateOfBirth: values.dateOfBirth ? values.dateOfBirth.format("YYYY-MM-DD") : undefined,
        gender: values.gender,
        address: values.address,
        note: values.note,
      };

      await tenantApi.updateMyProfile(updateData);
      message.success("Cập nhật thông tin cá nhân thành công!");
      fetchProfile();
    } catch (error: any) {
      console.error("Lỗi khi cập nhật thông tin cá nhân:", error);
      message.error(error?.response?.data?.message || "Cập nhật thông tin thất bại");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px" }}>
        <Spin size="large" tip="Đang tải thông tin..." />
      </div>
    );
  }

  return (
    <div style={{ padding: "8px", maxWidth: "900px", margin: "0 auto" }}>
      <Row gutter={[24, 24]}>
        {/* Left Side: Avatar Card */}
        <Col xs={24} md={8}>
          <Card
            bordered={false}
            style={{
              borderRadius: 20,
              boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
              textAlign: "center",
              background: "#ffffff",
              overflow: "hidden",
            }}
            bodyStyle={{ padding: "32px 24px" }}
          >
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "100px",
                background: "linear-gradient(135deg, #42b87a 0%, #208e56 100%)",
                zIndex: 1,
              }}
            />
            
            <div style={{ position: "relative", zIndex: 2, marginBottom: 16 }}>
              <Avatar
                size={96}
                icon={<UserOutlined />}
                src={`https://api.dicebear.com/7.x/initials/svg?seed=${profile?.fullName || "Tenant"}`}
                style={{
                  border: "4px solid #ffffff",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  backgroundColor: "#e6f7ff",
                  color: "#42b87a",
                }}
              />
            </div>

            <div style={{ position: "relative", zIndex: 2 }}>
              <Title level={4} style={{ margin: "8px 0 4px 0", fontWeight: 700 }}>
                {profile?.fullName || "Khách thuê"}
              </Title>
              <Paragraph type="secondary" style={{ marginBottom: 16 }}>
                Tài khoản khách thuê
              </Paragraph>
              
              <Divider style={{ margin: "12px 0" }} />
              
              <div style={{ textAlign: "left" }}>
                <div style={{ marginBottom: 10 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>Số điện thoại</Text>
                  <div style={{ fontWeight: 600 }}><PhoneOutlined style={{ marginRight: 8, color: "#42b87a" }} />{profile?.phone || "-"}</div>
                </div>
                <div>
                  <Text type="secondary" style={{ fontSize: 12 }}>Email liên hệ</Text>
                  <div style={{ fontWeight: 600, wordBreak: "break-all" }}><MailOutlined style={{ marginRight: 8, color: "#42b87a" }} />{profile?.email || "-"}</div>
                </div>
              </div>
            </div>
          </Card>
        </Col>

        {/* Right Side: Edit Form */}
        <Col xs={24} md={16}>
          <Card
            bordered={false}
            title={
              <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                Thông tin cá nhân
              </Title>
            }
            style={{
              borderRadius: 20,
              boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
              background: "#ffffff",
            }}
            bodyStyle={{ padding: "24px 32px" }}
          >
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="fullName"
                    label="Họ tên khách thuê"
                    rules={[{ required: true, message: "Họ tên không được để trống" }]}
                  >
                    <Input prefix={<UserOutlined style={{ color: "#bfbfbf" }} />} placeholder="Họ và tên" size="large" style={{ borderRadius: 8 }} />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="phone"
                    label="Số điện thoại"
                  >
                    <Input prefix={<PhoneOutlined style={{ color: "#bfbfbf" }} />} disabled size="large" style={{ borderRadius: 8 }} title="Số điện thoại đăng nhập không thể thay đổi" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="email"
                    label="Email liên hệ"
                    rules={[
                      { type: "email", message: "Email không đúng định dạng" },
                      { required: true, message: "Email không được để trống" },
                    ]}
                  >
                    <Input prefix={<MailOutlined style={{ color: "#bfbfbf" }} />} placeholder="example@email.com" size="large" style={{ borderRadius: 8 }} />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="identityNumber"
                    label="Số CMND/CCCD"
                    rules={[{ required: true, message: "Số CMND/CCCD không được để trống" }]}
                  >
                    <Input prefix={<IdcardOutlined style={{ color: "#bfbfbf" }} />} placeholder="Số CCCD" size="large" style={{ borderRadius: 8 }} />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="dateOfBirth"
                    label="Ngày sinh"
                    rules={[{ required: true, message: "Ngày sinh không được để trống" }]}
                  >
                    <DatePicker format="DD/MM/YYYY" placeholder="Chọn ngày sinh" size="large" style={{ width: "100%", borderRadius: 8 }} />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="gender"
                    label="Giới tính"
                    rules={[{ required: true, message: "Hãy chọn giới tính" }]}
                  >
                    <Radio.Group size="large" style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                      <Radio.Button value="MALE" style={{ flex: 1, textAlign: "center", borderRadius: "8px 0 0 8px" }}>Nam</Radio.Button>
                      <Radio.Button value="FEMALE" style={{ flex: 1, textAlign: "center" }}>Nữ</Radio.Button>
                      <Radio.Button value="OTHER" style={{ flex: 1, textAlign: "center", borderRadius: "0 8px 8px 0" }}>Khác</Radio.Button>
                    </Radio.Group>
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item
                name="address"
                label="Địa chỉ thường trú"
                rules={[{ required: true, message: "Địa chỉ không được để trống" }]}
              >
                <Input.TextArea placeholder="Nhập địa chỉ" autoSize={{ minRows: 2, maxRows: 4 }} style={{ borderRadius: 8 }} />
              </Form.Item>

              <Form.Item
                name="note"
                label="Ghi chú"
              >
                <Input.TextArea placeholder="Ghi chú thêm" autoSize={{ minRows: 2, maxRows: 4 }} style={{ borderRadius: 8 }} />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0, marginTop: 12 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SaveOutlined />}
                  loading={saving}
                  size="large"
                  style={{
                    borderRadius: 8,
                    height: "45px",
                    width: "100%",
                    fontSize: "16px",
                    fontWeight: 600,
                    boxShadow: "0 4px 10px rgba(66, 184, 122, 0.3)",
                  }}
                >
                  Lưu thay đổi
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ProfilePage;

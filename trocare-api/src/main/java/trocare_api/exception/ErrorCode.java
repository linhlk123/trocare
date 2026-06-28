package trocare_api.exception;

import org.springframework.http.HttpStatus;

public enum ErrorCode {

    // Common
    UNCATEGORIZED_EXCEPTION("UNCATEGORIZED_EXCEPTION", "Lỗi không xác định", HttpStatus.INTERNAL_SERVER_ERROR),
    INVALID_REQUEST("INVALID_REQUEST", "Dữ liệu yêu cầu không hợp lệ", HttpStatus.BAD_REQUEST),

    // Room
    ROOM_NOT_FOUND("ROOM_NOT_FOUND", "Không tìm thấy phòng", HttpStatus.NOT_FOUND),
    ROOM_CODE_EXISTED("ROOM_CODE_EXISTED", "Mã phòng đã tồn tại", HttpStatus.CONFLICT),
    ROOM_CODE_REQUIRED("ROOM_CODE_REQUIRED", "Mã phòng không được để trống", HttpStatus.BAD_REQUEST),
    ROOM_HAS_CONTRACT_HISTORY("ROOM_HAS_CONTRACT_HISTORY", "Phòng đã phát sinh hợp đồng, không thể xóa cứng",
            HttpStatus.CONFLICT),
    ROOM_HAS_ACTIVE_CONTRACT("ROOM_HAS_ACTIVE_CONTRACT", "Phòng đang có hợp đồng ACTIVE", HttpStatus.CONFLICT),
    ROOM_NOT_AVAILABLE("ROOM_NOT_AVAILABLE", "Phòng không khả dụng để tạo hợp đồng", HttpStatus.CONFLICT),
    ROOM_MAINTENANCE("ROOM_MAINTENANCE", "Phòng đang bảo trì, không thể tạo hợp đồng", HttpStatus.CONFLICT),
    ROOM_INACTIVE("ROOM_INACTIVE", "Phòng đã ngừng sử dụng, không thể tạo hợp đồng", HttpStatus.CONFLICT),

    // Tenant
    TENANT_NOT_FOUND("TENANT_NOT_FOUND", "Không tìm thấy khách thuê", HttpStatus.NOT_FOUND),
    TENANT_IDENTITY_EXISTED("TENANT_IDENTITY_EXISTED", "CCCD/CMND đã tồn tại", HttpStatus.CONFLICT),
    TENANT_HAS_ACTIVE_CONTRACT("TENANT_HAS_ACTIVE_CONTRACT", "Khách thuê đang có hợp đồng ACTIVE", HttpStatus.CONFLICT),
    TENANT_HAS_CONTRACT_HISTORY("TENANT_HAS_CONTRACT_HISTORY", "Khách thuê đã phát sinh hợp đồng, không thể xóa cứng", HttpStatus.CONFLICT),

    // Contract
    CONTRACT_NOT_FOUND("CONTRACT_NOT_FOUND", "Không tìm thấy hợp đồng", HttpStatus.NOT_FOUND),
    CONTRACT_CODE_EXISTED("CONTRACT_CODE_EXISTED", "Mã hợp đồng đã tồn tại", HttpStatus.CONFLICT),
    CONTRACT_DATE_INVALID("CONTRACT_DATE_INVALID", "Ngày bắt đầu phải nhỏ hơn ngày kết thúc", HttpStatus.BAD_REQUEST),
    CONTRACT_NOT_ACTIVE("CONTRACT_NOT_ACTIVE", "Chỉ có thể thao tác với hợp đồng ACTIVE", HttpStatus.BAD_REQUEST),
    CONTRACT_HAS_PAID_INVOICE("CONTRACT_HAS_PAID_INVOICE", "Không thể hủy hoặc xóa hợp đồng đã có hóa đơn ĐÃ THANH TOÁN", HttpStatus.CONFLICT),

    // Utility Reading
    UTILITY_READING_NOT_FOUND("UTILITY_READING_NOT_FOUND", "Không tìm thấy chỉ số điện nước", HttpStatus.NOT_FOUND),
    UTILITY_READING_EXISTED("UTILITY_READING_EXISTED", "Chỉ số điện nước của phòng trong tháng/năm này đã tồn tại",
            HttpStatus.CONFLICT),
    UTILITY_READING_INVALID("UTILITY_READING_INVALID", "Chỉ số mới không được nhỏ hơn chỉ số cũ",
            HttpStatus.BAD_REQUEST),

    // Invoice
    INVOICE_NOT_FOUND("INVOICE_NOT_FOUND", "Không tìm thấy hóa đơn", HttpStatus.NOT_FOUND),
    INVOICE_EXISTED("INVOICE_EXISTED", "Hóa đơn của hợp đồng trong kỳ này đã tồn tại", HttpStatus.CONFLICT),
    INVOICE_ALREADY_PAID("INVOICE_ALREADY_PAID", "Hóa đơn đã thanh toán đủ", HttpStatus.CONFLICT),
    INVOICE_CANCELLED("INVOICE_CANCELLED", "Hóa đơn đã bị hủy", HttpStatus.CONFLICT),
    INVOICE_AMOUNT_INVALID("INVOICE_AMOUNT_INVALID", "Số tiền hóa đơn không hợp lệ", HttpStatus.BAD_REQUEST),
    INVOICE_STATUS_INVALID("INVOICE_STATUS_INVALID", "Trạng thái hóa đơn không hợp lệ", HttpStatus.BAD_REQUEST),
    // Payment
    PAYMENT_NOT_FOUND("PAYMENT_NOT_FOUND", "Không tìm thấy thanh toán", HttpStatus.NOT_FOUND),
    PAYMENT_AMOUNT_INVALID("PAYMENT_AMOUNT_INVALID", "Số tiền thanh toán không hợp lệ", HttpStatus.BAD_REQUEST),
    PAYMENT_AMOUNT_EXCEED_REMAINING("PAYMENT_AMOUNT_EXCEED_REMAINING",
            "Số tiền thanh toán không được lớn hơn số tiền còn nợ", HttpStatus.BAD_REQUEST),
    PAYMENT_ALREADY_PAID("PAYMENT_ALREADY_PAID", "Thanh toán đã được xác nhận", HttpStatus.CONFLICT),
    PAYMENT_CANCELLED("PAYMENT_CANCELLED", "Thanh toán đã bị hủy", HttpStatus.CONFLICT),
    PAYMENT_PENDING_EXISTED("PAYMENT_PENDING_EXISTED", "Hóa đơn đang có thanh toán chờ xử lý", HttpStatus.CONFLICT),
    WEBHOOK_SIGNATURE_INVALID("WEBHOOK_SIGNATURE_INVALID", "Chữ ký webhook không hợp lệ", HttpStatus.UNAUTHORIZED);

    private final String code;
    private final String message;
    private final HttpStatus status;

    ErrorCode(String code, String message, HttpStatus status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }

    public String getCode() {
        return code;
    }

    public String getMessage() {
        return message;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
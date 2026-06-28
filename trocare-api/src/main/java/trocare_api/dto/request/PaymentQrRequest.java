package trocare_api.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class PaymentQrRequest {

    @NotNull(message = "Hóa đơn không được để trống")
    private Long invoiceId;

    /**
     * Nếu không gửi amount thì backend lấy số tiền còn nợ của hóa đơn.
     */
    @DecimalMin(value = "0.01", message = "Số tiền thanh toán phải lớn hơn 0")
    private BigDecimal amount;

    private String note;
}
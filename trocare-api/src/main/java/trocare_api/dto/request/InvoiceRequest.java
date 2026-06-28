package trocare_api.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class InvoiceRequest {

    @NotBlank(message = "Mã hóa đơn không được để trống")
    private String invoiceCode;

    @NotNull(message = "Hợp đồng không được để trống")
    private Long contractId;

    private Long utilityReadingId;

    @NotNull(message = "Tháng hóa đơn không được để trống")
    @Min(value = 1, message = "Tháng phải từ 1 đến 12")
    @Max(value = 12, message = "Tháng phải từ 1 đến 12")
    private Integer invoiceMonth;

    @NotNull(message = "Năm hóa đơn không được để trống")
    @Min(value = 2020, message = "Năm phải từ 2020 trở lên")
    private Integer invoiceYear;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tiền phòng phải >= 0")
    private BigDecimal roomAmount;

    @DecimalMin(value = "0.0", inclusive = true, message = "Đơn giá điện phải >= 0")
    private BigDecimal electricUnitPrice;

    @DecimalMin(value = "0.0", inclusive = true, message = "Đơn giá nước phải >= 0")
    private BigDecimal waterUnitPrice;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tiền dịch vụ phải >= 0")
    private BigDecimal serviceAmount;

    @DecimalMin(value = "0.0", inclusive = true, message = "Tiền khác phải >= 0")
    private BigDecimal otherAmount;

    @DecimalMin(value = "0.0", inclusive = true, message = "Giảm giá phải >= 0")
    private BigDecimal discountAmount;

    private BigDecimal amountPaid;

    private String status;

    private LocalDate dueDate;

    private String note;
}
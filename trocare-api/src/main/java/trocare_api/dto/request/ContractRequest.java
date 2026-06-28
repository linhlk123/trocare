package trocare_api.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;


@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractRequest {

    @NotBlank(message = "Mã hợp đồng không được để trống")
    private String contractCode;

    @NotNull(message = "Phòng không được để trống")
    private Long roomId;

    @NotNull(message = "Khách thuê không được để trống")
    private Long tenantId;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate startDate;

    @NotNull(message = "Ngày kết thúc không được để trống")
    private LocalDate endDate;

    @NotNull(message = "Tiền thuê tháng không được để trống")
    @DecimalMin(value = "0.0", inclusive = true, message = "Tiền thuê tháng phải >= 0")
    private BigDecimal monthlyRent;

    private BigDecimal depositAmount;

    private String status;

    private String note;
}
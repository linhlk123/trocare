package trocare_api.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractResponse {

    private Long id;
    private String contractCode;

    private Long roomId;
    private String roomCode;
    private String roomName;

    private Long tenantId;
    private String tenantName;
    private String tenantPhone;
    private String tenantEmail;
    private String tenantIdentityNumber;

    private LocalDate startDate;
    private LocalDate endDate;

    private BigDecimal monthlyRent;
    private BigDecimal depositAmount;

    private String status;
    private String note;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
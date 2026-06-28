package trocare_api.dto.response;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class InvoiceResponse {

    private Long id;

    private String invoiceCode;

    private Long contractId;
    private String contractCode;

    private Long roomId;
    private String roomCode;
    private String roomName;

    private Long tenantId;
    private String tenantName;
    private String tenantPhone;

    private Long utilityReadingId;

    private Integer invoiceMonth;
    private Integer invoiceYear;

    private BigDecimal roomAmount;

    private Integer electricUsage;
    private BigDecimal electricUnitPrice;
    private BigDecimal electricAmount;

    private Integer waterUsage;
    private BigDecimal waterUnitPrice;
    private BigDecimal waterAmount;

    private BigDecimal serviceAmount;
    private BigDecimal otherAmount;
    private BigDecimal discountAmount;

    private BigDecimal amountDue;
    private BigDecimal amountPaid;
    private BigDecimal remainingAmount;

    private String status;

    private LocalDate dueDate;

    private String note;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
package trocare_api.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentResponse {

    private Long id;

    private String paymentCode;

    private Long invoiceId;
    private String invoiceCode;

    private Long contractId;
    private String contractCode;

    private Long roomId;
    private String roomCode;
    private String roomName;

    private Long tenantId;
    private String tenantName;
    private String tenantPhone;

    private LocalDate paymentDate;

    private BigDecimal amount;

    private String paymentMethod;

    private String status;

    private String transactionRef;

    private String qrContent;

    private String qrCodeUrl;
    
    private Long payosOrderCode;
    private String paymentLinkId;
    private String checkoutUrl;
    private String qrCode;
    private LocalDateTime expiredAt;

    private String note;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
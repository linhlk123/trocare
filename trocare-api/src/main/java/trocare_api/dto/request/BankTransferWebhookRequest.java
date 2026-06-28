package trocare_api.dto.request;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class BankTransferWebhookRequest {

    private BigDecimal amount;
    private String description;

    private String reference;
    private String transactionDate;
}
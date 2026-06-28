package trocare_api.dto.response;

import lombok.*;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ContractInvoicesResponse {
    private ContractResponse contract;
    private List<InvoiceResponse> invoices;
}

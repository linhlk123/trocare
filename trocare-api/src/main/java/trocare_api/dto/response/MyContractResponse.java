package trocare_api.dto.response;

import lombok.*;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MyContractResponse {
    private ContractResponse contract;
    private RoomResponse room;
    private List<PaymentResponse> payments;
}

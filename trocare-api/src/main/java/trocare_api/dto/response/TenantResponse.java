package trocare_api.dto.response;

import java.time.LocalDate;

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
public class TenantResponse {

    private Long id;

    private String userId;

    private String fullName;

    private String phone;

    private String email;

    private String identityNumber;

    private LocalDate dateOfBirth;

    private String gender;

    private String address;

    private String note;
}
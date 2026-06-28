package trocare_api.dto.request;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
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
public class TenantRequest {

    @NotBlank(message = "Họ tên khách thuê không được để trống")
    private String fullName;

    private String phone;

    @Email(message = "Email không đúng định dạng")
    private String email;

    private String identityNumber;

    private LocalDate dateOfBirth;

    private String gender;

    private String address;

    private String note;
}
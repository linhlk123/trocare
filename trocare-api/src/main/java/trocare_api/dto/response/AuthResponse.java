package trocare_api.dto.response;

import lombok.*;
import trocare_api.entity.Role;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String id;
    private String username;
    private Role role;
}

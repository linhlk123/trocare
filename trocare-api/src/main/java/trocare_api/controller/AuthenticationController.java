package trocare_api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import trocare_api.dto.request.AdminLoginRequest;
import trocare_api.dto.request.TenantLoginRequest;
import trocare_api.dto.response.ApiResponse;
import trocare_api.dto.response.AuthResponse;
import trocare_api.service.AuthenticationService;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthenticationController {

    private final AuthenticationService authenticationService;

    @PostMapping("/login/admin")
    public ApiResponse<AuthResponse> adminLogin(@Valid @RequestBody AdminLoginRequest request) {
        return ApiResponse.success("Đăng nhập Admin thành công", authenticationService.adminLogin(request));
    }

    @PostMapping("/login/tenant")
    public ApiResponse<AuthResponse> tenantLogin(@Valid @RequestBody TenantLoginRequest request) {
        return ApiResponse.success("Đăng nhập Tenant thành công", authenticationService.tenantLogin(request));
    }
}

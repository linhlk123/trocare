package trocare_api.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import trocare_api.dto.request.TenantRequest;
import trocare_api.dto.response.TenantResponse;
import trocare_api.service.TenantService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import trocare_api.dto.response.ApiResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class TenantController {

    private final TenantService tenantService;

    @GetMapping
    public ApiResponse<List<TenantResponse>> getAllTenants(
            @RequestParam(required = false) String status
    ) {
        return ApiResponse.success(tenantService.getAllTenants());
    }

    @GetMapping("/{id}")
    public ApiResponse<TenantResponse> getTenantById(@PathVariable Long id) {
        return ApiResponse.success(tenantService.getTenantById(id));
    }

    @GetMapping("/my")
    public ApiResponse<TenantResponse> getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(tenantService.getMyProfile(userDetails.getUsername()));
    }

    @PutMapping("/my")
    public ApiResponse<TenantResponse> updateMyProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TenantRequest request
    ) {
        return ApiResponse.success(tenantService.updateMyProfile(userDetails.getUsername(), request));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<TenantResponse> createTenant(@Valid @RequestBody TenantRequest request) {
        return ApiResponse.success(tenantService.createTenant(request));
    }
    

    @PutMapping("/{id}")
    public ApiResponse<TenantResponse> updateTenant(
            @PathVariable Long id,
            @Valid @RequestBody TenantRequest request
    ) {
        return ApiResponse.success(tenantService.updateTenant(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteTenant(@PathVariable Long id) {
        tenantService.deleteTenant(id);
        return ApiResponse.success("Xóa khách thuê thành công");
    }
}

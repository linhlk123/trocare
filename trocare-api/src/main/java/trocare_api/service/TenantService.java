package trocare_api.service;

import java.util.List;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import trocare_api.dto.request.TenantRequest;
import trocare_api.dto.response.TenantResponse;
import trocare_api.entity.Tenant;
import trocare_api.entity.User;
import trocare_api.entity.Role;
import trocare_api.mapper.TenantMapper;
import trocare_api.repository.TenantRepository;
import trocare_api.repository.UserRepository;
import trocare_api.repository.ContractRepository;
import trocare_api.exception.AppException;
import trocare_api.exception.ErrorCode;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final TenantMapper tenantMapper;
    private final ContractRepository contractRepository;

    public List<TenantResponse> getAllTenants() {
        return tenantRepository.findAll()
                .stream()
                .map(tenantMapper::toResponse)
                .toList();
    }

    public TenantResponse getTenantById(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy khách thuê với id: " + id));

        return tenantMapper.toResponse(tenant);
    }

    @Transactional
    public TenantResponse createTenant(TenantRequest request) {
        validateGender(request.getGender());

        if (request.getIdentityNumber() != null && !request.getIdentityNumber().isBlank()) {
            String cccd = request.getIdentityNumber().trim();
            if (tenantRepository.existsByIdentityNumber(cccd)) {
                throw new AppException(ErrorCode.TENANT_IDENTITY_EXISTED);
            }
            request.setIdentityNumber(cccd);
        } else {
            request.setIdentityNumber(null);
        }

        User user = null;
        if (request.getPhone() != null && !request.getPhone().isBlank()) {
            if (userRepository.existsByUsername(request.getPhone())) {
                throw new RuntimeException("Số điện thoại này đã được đăng ký tài khoản!");
            }
            user = User.builder()
                    .username(request.getPhone())
                    .password(null)
                    .role(Role.TENANT)
                    .build();
            user = userRepository.save(user);
        }

        Tenant tenant = tenantMapper.toEntity(request);
        tenant.setUser(user);

        Tenant savedTenant = tenantRepository.save(tenant);

        return tenantMapper.toResponse(savedTenant);
    }

    public TenantResponse updateTenant(Long id, TenantRequest request) {
        validateGender(request.getGender());

        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.TENANT_NOT_FOUND));

        if (request.getIdentityNumber() != null && !request.getIdentityNumber().isBlank()) {
            String cccd = request.getIdentityNumber().trim();
            if (tenantRepository.existsByIdentityNumberAndIdNot(cccd, id)) {
                throw new AppException(ErrorCode.TENANT_IDENTITY_EXISTED);
            }
            request.setIdentityNumber(cccd);
        } else {
            request.setIdentityNumber(null);
        }

        tenantMapper.updateEntity(tenant, request);

        Tenant updatedTenant = tenantRepository.save(tenant);

        return tenantMapper.toResponse(updatedTenant);
    }

    public void deleteTenant(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.TENANT_NOT_FOUND));

        if (contractRepository.existsByTenantId(id)) {
            throw new AppException(ErrorCode.TENANT_HAS_CONTRACT_HISTORY);
        }

        tenantRepository.delete(tenant);
    }

    @Transactional(readOnly = true)
    public TenantResponse getMyProfile(String username) {
        Tenant tenant = tenantRepository.findByPhone(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));
        return tenantMapper.toResponse(tenant);
    }

    @Transactional
    public TenantResponse updateMyProfile(String username, TenantRequest request) {
        Tenant tenant = tenantRepository.findByPhone(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));

        validateGender(request.getGender());

        if (request.getIdentityNumber() != null && !request.getIdentityNumber().isBlank()) {
            String cccd = request.getIdentityNumber().trim();
            if (tenantRepository.existsByIdentityNumberAndIdNot(cccd, tenant.getId())) {
                throw new AppException(ErrorCode.TENANT_IDENTITY_EXISTED);
            }
            request.setIdentityNumber(cccd);
        } else {
            request.setIdentityNumber(null);
        }

        // Hạn chế khách tự đổi số điện thoại để tránh lỗi đăng nhập hoặc mất liên kết
        // Tuy nhiên có thể giữ lại hoặc cập nhật nếu cần, ở đây chúng ta giữ nguyên phone của tenant khớp với username
        request.setPhone(tenant.getPhone());

        tenantMapper.updateEntity(tenant, request);

        Tenant updatedTenant = tenantRepository.save(tenant);

        return tenantMapper.toResponse(updatedTenant);
    }

    private void validateGender(String gender) {
        if (gender == null || gender.isBlank()) {
            return;
        }

        String normalizedGender = gender.trim().toUpperCase();

        List<String> validGenders = List.of(
                "MALE",
                "FEMALE",
                "OTHER");

        if (!validGenders.contains(normalizedGender)) {
            throw new RuntimeException("Giới tính không hợp lệ: " + gender);
        }
    }
}
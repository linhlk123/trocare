package trocare_api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import trocare_api.dto.request.AdminLoginRequest;
import trocare_api.dto.request.TenantLoginRequest;
import trocare_api.dto.response.AuthResponse;
import trocare_api.entity.User;
import trocare_api.entity.Role;
import trocare_api.entity.Tenant;
import trocare_api.repository.TenantRepository;
import trocare_api.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

        private final UserRepository userRepository;
        private final AuthenticationManager authenticationManager;
        private final TenantRepository tenantRepository;
        private final JwtService jwtService;

        public AuthResponse adminLogin(AdminLoginRequest request) {
                authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(
                                                request.getUsername(),
                                                request.getPassword()));

                User user = userRepository.findByUsername(request.getUsername())
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

                String token = jwtService.generateToken(user);

                return AuthResponse.builder()
                                .token(token)
                                .id(user.getId())
                                .username(user.getUsername())
                                .role(user.getRole())
                                .build();
        }

        public AuthResponse tenantLogin(TenantLoginRequest request) {
                Tenant tenant = tenantRepository.findByPhone(request.getPhone())
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

                User user = tenant.getUser();
                if (user == null) {
                        throw new RuntimeException("Tài khoản này không có quyền truy cập của khách thuê!");
                }
                String token = jwtService.generateToken(user);

                return AuthResponse.builder()
                                .token(token)
                                .id(user.getId())
                                .username(tenant.getPhone())
                                .role(user.getRole())
                                .build();
        }
}

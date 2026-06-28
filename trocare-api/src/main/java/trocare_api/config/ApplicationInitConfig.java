package trocare_api.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import trocare_api.repository.UserRepository;
import trocare_api.entity.Role;
import trocare_api.entity.User;
import lombok.extern.slf4j.Slf4j;

@Configuration
@Slf4j
public class ApplicationInitConfig {

    @Bean
    ApplicationRunner applicationRunner(PasswordEncoder passwordEncoder, UserRepository userRepository) {
        return args -> {
            String adminUsername = "admin";
            String adminPassword = "admin123";

            if (!userRepository.existsByUsername(adminUsername)) {
                User user = User.builder()
                        .username(adminUsername)
                        .password(passwordEncoder.encode(adminPassword))
                        .role(Role.ADMIN)
                        .build();
                userRepository.save(user);
                log.warn(
                        "Admin user created with username 'admin' and password 'admin123', please change the password after first login.");
            }
        };
    }
}
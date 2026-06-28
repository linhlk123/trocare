package trocare_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import trocare_api.entity.Tenant;
import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByPhone(String phone);

    boolean existsByPhone(String phone);

    boolean existsByIdentityNumber(String identityNumber);

    boolean existsByIdentityNumberAndIdNot(String identityNumber, Long id);
}

package trocare_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import trocare_api.entity.Contract;
import java.util.List;
import java.util.Optional;
@Repository
public interface ContractRepository extends JpaRepository<Contract, Long> {
    Optional<Contract> findByRoomId(Long roomId);
    List<Contract> findAllByRoomId(Long roomId);
    boolean existsByRoomId(Long roomId);
    boolean existsByRoomIdAndStatus(Long roomId, String status);
    List<Contract> findByStatus(String status);
    List<Contract> findByTenantId(Long tenantId);
    boolean existsByTenantId(Long tenantId);
}

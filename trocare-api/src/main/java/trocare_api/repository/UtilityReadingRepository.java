package trocare_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import trocare_api.entity.Room;
import trocare_api.entity.UtilityReading;

import java.util.List;
import java.util.Optional;

public interface UtilityReadingRepository extends JpaRepository<UtilityReading, Long> {

    List<UtilityReading> findByRoomId(Long roomId);

    Optional<UtilityReading> findByRoomAndReadingMonthAndReadingYear(
            Room room,
            Integer readingMonth,
            Integer readingYear
    );

    boolean existsByRoomAndReadingMonthAndReadingYear(
            Room room,
            Integer readingMonth,
            Integer readingYear
    );
}
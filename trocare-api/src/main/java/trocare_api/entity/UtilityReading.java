package trocare_api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "utility_readings",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"room_id", "reading_month", "reading_year"})
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UtilityReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Mỗi chỉ số thuộc về một phòng
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

    @Column(name = "reading_month", nullable = false)
    private Integer readingMonth;

    @Column(name = "reading_year", nullable = false)
    private Integer readingYear;

    @Column(name = "old_electric_number", nullable = false)
    private Integer oldElectricNumber;

    @Column(name = "new_electric_number", nullable = false)
    private Integer newElectricNumber;

    @Column(name = "electric_usage", nullable = false)
    private Integer electricUsage;

    @Column(name = "old_water_number", nullable = false)
    private Integer oldWaterNumber;

    @Column(name = "new_water_number", nullable = false)
    private Integer newWaterNumber;

    @Column(name = "water_usage", nullable = false)
    private Integer waterUsage;

    @Column(name = "note", columnDefinition = "TEXT")
    private String note;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        LocalDateTime now = LocalDateTime.now();

        this.createdAt = now;
        this.updatedAt = now;

        calculateUsage();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();

        calculateUsage();
    }

    private void calculateUsage() {
        this.electricUsage = this.newElectricNumber - this.oldElectricNumber;
        this.waterUsage = this.newWaterNumber - this.oldWaterNumber;
    }
}
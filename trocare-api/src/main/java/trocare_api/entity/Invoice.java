package trocare_api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "invoice_code", nullable = false, unique = true, length = 50)
    private String invoiceCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contract_id", nullable = false)
    private Contract contract;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "utility_reading_id")
    private UtilityReading utilityReading;

    @Column(name = "invoice_month", nullable = false)
    private Integer invoiceMonth;

    @Column(name = "invoice_year", nullable = false)
    private Integer invoiceYear;

    @Column(name = "room_amount", precision = 12, scale = 2)
    private BigDecimal roomAmount;

    @Column(name = "electric_usage")
    private Integer electricUsage;

    @Column(name = "electric_unit_price", precision = 12, scale = 2)
    private BigDecimal electricUnitPrice;

    @Column(name = "electric_amount", precision = 12, scale = 2)
    private BigDecimal electricAmount;

    @Column(name = "water_usage")
    private Integer waterUsage;

    @Column(name = "water_unit_price", precision = 12, scale = 2)
    private BigDecimal waterUnitPrice;

    @Column(name = "water_amount", precision = 12, scale = 2)
    private BigDecimal waterAmount;

    @Column(name = "service_amount", precision = 12, scale = 2)
    private BigDecimal serviceAmount;

    @Column(name = "other_amount", precision = 12, scale = 2)
    private BigDecimal otherAmount;

    @Column(name = "discount_amount", precision = 12, scale = 2)
    private BigDecimal discountAmount;

    // Tổng tiền cần thu
    @Column(name = "amount_due", nullable = false, precision = 12, scale = 2)
    private BigDecimal amountDue;

    // Đã thanh toán
    @Column(name = "amount_paid", precision = 12, scale = 2)
    private BigDecimal amountPaid;

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "due_date")
    private LocalDate dueDate;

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

        normalizeDefaults();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();

        normalizeDefaults();
    }

    private void normalizeDefaults() {
        if (this.status == null || this.status.isBlank()) {
            this.status = "UNPAID";
        }

        if (this.roomAmount == null) this.roomAmount = BigDecimal.ZERO;
        if (this.electricUnitPrice == null) this.electricUnitPrice = BigDecimal.ZERO;
        if (this.electricAmount == null) this.electricAmount = BigDecimal.ZERO;
        if (this.waterUnitPrice == null) this.waterUnitPrice = BigDecimal.ZERO;
        if (this.waterAmount == null) this.waterAmount = BigDecimal.ZERO;
        if (this.serviceAmount == null) this.serviceAmount = BigDecimal.ZERO;
        if (this.otherAmount == null) this.otherAmount = BigDecimal.ZERO;
        if (this.discountAmount == null) this.discountAmount = BigDecimal.ZERO;
        if (this.amountPaid == null) this.amountPaid = BigDecimal.ZERO;
        if (this.amountDue == null) this.amountDue = BigDecimal.ZERO;

        if (this.electricUsage == null) this.electricUsage = 0;
        if (this.waterUsage == null) this.waterUsage = 0;
    }
}
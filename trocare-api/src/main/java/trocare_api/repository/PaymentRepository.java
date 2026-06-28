package trocare_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import trocare_api.entity.Payment;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByPaymentCode(String paymentCode);

    boolean existsByPaymentCode(String paymentCode);

    List<Payment> findByInvoiceId(Long invoiceId);
    Optional<Payment> findByPayosOrderCode(Long payosOrderCode);

    List<Payment> findByStatus(String status);

    @Query("""
           SELECT COALESCE(SUM(p.amount), 0)
           FROM Payment p
           WHERE p.invoice.id = :invoiceId
           AND p.status = 'PAID'
           """)
    BigDecimal sumPaidAmountByInvoiceId(Long invoiceId);
}
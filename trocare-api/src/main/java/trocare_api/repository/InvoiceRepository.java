package trocare_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import trocare_api.entity.Contract;
import trocare_api.entity.Invoice;

import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    boolean existsByInvoiceCode(String invoiceCode);

    List<Invoice> findByStatus(String status);

    List<Invoice> findByContractId(Long contractId);

    Optional<Invoice> findByInvoiceCode(String invoiceCode);

    boolean existsByContractAndInvoiceMonthAndInvoiceYear(
            Contract contract,
            Integer invoiceMonth,
            Integer invoiceYear
    );
}
package trocare_api.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import trocare_api.dto.request.InvoiceRequest;
import trocare_api.dto.response.InvoiceResponse;
import trocare_api.dto.response.ContractResponse;
import trocare_api.dto.response.ContractInvoicesResponse;
import trocare_api.entity.Contract;
import trocare_api.entity.Invoice;
import trocare_api.entity.UtilityReading;
import trocare_api.entity.Tenant;
import trocare_api.mapper.InvoiceMapper;
import trocare_api.mapper.ContractMapper;
import trocare_api.repository.ContractRepository;
import trocare_api.repository.InvoiceRepository;
import trocare_api.repository.UtilityReadingRepository;
import trocare_api.repository.TenantRepository;
import trocare_api.exception.AppException;
import trocare_api.exception.ErrorCode;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final ContractRepository contractRepository;
    private final UtilityReadingRepository utilityReadingRepository;
    private final TenantRepository tenantRepository;
    private final InvoiceMapper invoiceMapper;
    private final ContractMapper contractMapper;

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getAllInvoices(String status) {
        List<Invoice> invoices;

        if (status != null && !status.isBlank()) {
            invoices = invoiceRepository.findByStatus(status.trim().toUpperCase());
        } else {
            invoices = invoiceRepository.findAll();
        }

        return invoices.stream()
                .map(invoiceMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        return invoiceMapper.toResponse(invoice);
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getInvoicesByContractId(Long contractId) {
        return invoiceRepository.findByContractId(contractId)
                .stream()
                .map(invoiceMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContractInvoicesResponse> getInvoicesByTenantId(Long tenantId) {
        List<Contract> contracts = contractRepository.findByTenantId(tenantId);
        return contracts.stream()
                .map(contract -> {
                    ContractResponse contractResp = contractMapper.toResponse(contract);
                    List<InvoiceResponse> invoices = invoiceRepository.findByContractId(contract.getId())
                            .stream()
                            .map(invoiceMapper::toResponse)
                            .toList();
                    return new ContractInvoicesResponse(contractResp, invoices);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ContractInvoicesResponse> getMyInvoices(String username) {
        Tenant tenant = tenantRepository.findByPhone(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));
        return getInvoicesByTenantId(tenant.getId());
    }

    @Transactional(readOnly = true)
    public InvoiceResponse getInvoiceByCode(String invoiceCode) {
        Invoice invoice = invoiceRepository.findByInvoiceCode(invoiceCode)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        return invoiceMapper.toResponse(invoice);
    }

    @Transactional
    public InvoiceResponse createInvoice(InvoiceRequest request) {
        validateInvoiceStatus(request.getStatus());

        if (invoiceRepository.existsByInvoiceCode(request.getInvoiceCode())) {
            throw new AppException(ErrorCode.INVOICE_EXISTED, "Mã hóa đơn đã tồn tại: " + request.getInvoiceCode());
        }

        Contract contract = contractRepository.findById(request.getContractId())
                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));

        boolean existed = invoiceRepository.existsByContractAndInvoiceMonthAndInvoiceYear(
                contract,
                request.getInvoiceMonth(),
                request.getInvoiceYear());

        if (existed) {
            throw new AppException(ErrorCode.INVOICE_EXISTED, "Hợp đồng này đã có hóa đơn tháng "
                    + request.getInvoiceMonth() + "/" + request.getInvoiceYear());
        }

        UtilityReading utilityReading = findUtilityReadingIfPresent(request.getUtilityReadingId());

        Invoice invoice = invoiceMapper.toEntity(request);
        invoice.setContract(contract);
        invoice.setUtilityReading(utilityReading);

        applyInvoiceCalculation(invoice, request, contract, utilityReading);

        Invoice savedInvoice = invoiceRepository.save(invoice);

        return invoiceMapper.toResponse(savedInvoice);
    }

    @Transactional
    public InvoiceResponse updateInvoice(String invoiceCode, InvoiceRequest request) {
        validateInvoiceStatus(request.getStatus());
        Invoice invoice = invoiceRepository.findByInvoiceCode(invoiceCode)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));
        validateInvoiceCanUpdate(invoice);

        boolean isInvoiceCodeChanged = !invoice.getInvoiceCode().equals(request.getInvoiceCode());

        if (isInvoiceCodeChanged && invoiceRepository.existsByInvoiceCode(request.getInvoiceCode())) {
            throw new AppException(ErrorCode.INVOICE_EXISTED, "Mã hóa đơn đã tồn tại: " + request.getInvoiceCode());
        }

        Contract contract = contractRepository.findById(request.getContractId())
                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));

        UtilityReading utilityReading = findUtilityReadingIfPresent(request.getUtilityReadingId());

        invoiceMapper.updateEntity(invoice, request);
        invoice.setContract(contract);
        invoice.setUtilityReading(utilityReading);

        applyInvoiceCalculation(invoice, request, contract, utilityReading);

        Invoice updatedInvoice = invoiceRepository.save(invoice);

        return invoiceMapper.toResponse(updatedInvoice);
    }

    @Transactional
    public void deleteInvoice(String invoiceCode) {
        Invoice invoice = invoiceRepository.findByInvoiceCode(invoiceCode)
                .orElseThrow(() -> new AppException(ErrorCode.INVOICE_NOT_FOUND));

        validateInvoiceCanUpdate(invoice);
        invoiceRepository.delete(invoice);
    }

    private UtilityReading findUtilityReadingIfPresent(Long utilityReadingId) {
        if (utilityReadingId == null) {
            return null;
        }

        return utilityReadingRepository.findById(utilityReadingId)
                .orElseThrow(() -> new AppException(ErrorCode.UTILITY_READING_NOT_FOUND));
    }

    private void applyInvoiceCalculation(
            Invoice invoice,
            InvoiceRequest request,
            Contract contract,
            UtilityReading utilityReading) {
        BigDecimal roomAmount = defaultZero(request.getRoomAmount());

        if (roomAmount.compareTo(BigDecimal.ZERO) == 0 && contract.getMonthlyRent() != null) {
            roomAmount = contract.getMonthlyRent();
        }

        Integer electricUsage = 0;
        Integer waterUsage = 0;

        if (utilityReading != null) {
            electricUsage = utilityReading.getElectricUsage() == null ? 0 : utilityReading.getElectricUsage();
            waterUsage = utilityReading.getWaterUsage() == null ? 0 : utilityReading.getWaterUsage();
        }

        BigDecimal electricUnitPrice = defaultZero(request.getElectricUnitPrice());
        BigDecimal waterUnitPrice = defaultZero(request.getWaterUnitPrice());

        BigDecimal electricAmount = electricUnitPrice.multiply(BigDecimal.valueOf(electricUsage));
        BigDecimal waterAmount = waterUnitPrice.multiply(BigDecimal.valueOf(waterUsage));

        BigDecimal serviceAmount = defaultZero(request.getServiceAmount());
        BigDecimal otherAmount = defaultZero(request.getOtherAmount());
        BigDecimal discountAmount = defaultZero(request.getDiscountAmount());
        BigDecimal amountPaid = defaultZero(request.getAmountPaid());

        BigDecimal amountDue = roomAmount
                .add(electricAmount)
                .add(waterAmount)
                .add(serviceAmount)
                .add(otherAmount)
                .subtract(discountAmount);

        if (amountDue.compareTo(BigDecimal.ZERO) < 0) {
            throw new AppException(ErrorCode.INVOICE_AMOUNT_INVALID, "Số tiền hóa đơn không được âm");
        }

        invoice.setRoomAmount(roomAmount);

        invoice.setElectricUsage(electricUsage);
        invoice.setElectricUnitPrice(electricUnitPrice);
        invoice.setElectricAmount(electricAmount);

        invoice.setWaterUsage(waterUsage);
        invoice.setWaterUnitPrice(waterUnitPrice);
        invoice.setWaterAmount(waterAmount);

        invoice.setServiceAmount(serviceAmount);
        invoice.setOtherAmount(otherAmount);
        invoice.setDiscountAmount(discountAmount);

        invoice.setAmountDue(amountDue);
        invoice.setAmountPaid(amountPaid);

        invoice.setStatus(normalizeStatus(request.getStatus()));
        updateStatusByAmount(invoice);
    }

    private void updateStatusByAmount(Invoice invoice) {
        if ("CANCELLED".equalsIgnoreCase(invoice.getStatus())) {
            return;
        }

        BigDecimal amountDue = defaultZero(invoice.getAmountDue());
        BigDecimal amountPaid = defaultZero(invoice.getAmountPaid());

        if (amountPaid.compareTo(BigDecimal.ZERO) == 0) {
            invoice.setStatus("UNPAID");
        } else if (amountPaid.compareTo(amountDue) < 0) {
            invoice.setStatus("PARTIALLY_PAID");
        } else {
            invoice.setStatus("PAID");
        }
    }

    private BigDecimal defaultZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "UNPAID";
        }

        return status.trim().toUpperCase();
    }

    private void validateInvoiceCanUpdate(Invoice invoice) {
        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new AppException(ErrorCode.INVOICE_ALREADY_PAID);
        }

        if ("CANCELLED".equalsIgnoreCase(invoice.getStatus())) {
            throw new AppException(ErrorCode.INVOICE_CANCELLED);
        }
    }

    private void validateInvoiceStatus(String status) {
        if (status == null || status.isBlank()) {
            return;
        }

        List<String> validStatuses = List.of(
                "UNPAID",
                "PARTIALLY_PAID",
                "PAID",
                "OVERDUE",
                "CANCELLED");

        String normalizedStatus = status.trim().toUpperCase();

        if (!validStatuses.contains(normalizedStatus)) {
            throw new AppException(ErrorCode.INVOICE_STATUS_INVALID, "Trạng thái hóa đơn không hợp lệ: " + status);
        }
    }
}
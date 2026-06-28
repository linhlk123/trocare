package trocare_api.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import trocare_api.dto.request.PaymentQrRequest;
import trocare_api.dto.request.PaymentRequest;
import trocare_api.dto.response.PaymentResponse;
import trocare_api.entity.Invoice;
import trocare_api.entity.Payment;
import trocare_api.entity.Tenant;
import trocare_api.entity.Contract;
import trocare_api.mapper.PaymentMapper;
import trocare_api.repository.InvoiceRepository;
import trocare_api.repository.PaymentRepository;
import trocare_api.repository.TenantRepository;
import trocare_api.repository.ContractRepository;
import org.springframework.beans.factory.annotation.Value;
import trocare_api.dto.request.BankTransferWebhookRequest;
import trocare_api.dto.request.PayOSWebhookRequest;

import java.time.Instant;
import java.time.ZoneId;
import java.util.Map;


import java.util.regex.Matcher;
import java.util.regex.Pattern;


@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final TenantRepository tenantRepository;
    private final ContractRepository contractRepository;
    private final PaymentMapper paymentMapper;
    private final QrPaymentService qrPaymentService;
    private final PayOsService payOsService;


    @Value("${trocare.payment.webhook.secret}")
    private String webhookSecret;

    //Webhook secret validation
    private void validateWebhookSecret(String requestSecret) {
    if (webhookSecret == null || webhookSecret.isBlank()) {
        throw new RuntimeException("Webhook secret chưa được cấu hình");
    }

    if (requestSecret == null || requestSecret.isBlank()) {
        throw new RuntimeException("Thiếu webhook secret");
    }

    if (!webhookSecret.equals(requestSecret)) {
        throw new RuntimeException("Webhook secret không hợp lệ");
    }
    
    }

    // Extract paymentCode from description using regex
    private String extractPaymentCode(String description) {
    Pattern pattern = Pattern.compile("PAY-\\d{17}");
    Matcher matcher = pattern.matcher(description);

    if (!matcher.find()) {
        throw new RuntimeException("Không tìm thấy paymentCode trong nội dung chuyển khoản: " + description);
    }

    return matcher.group();
    }

    @Transactional
    public PaymentResponse handleBankTransferWebhook(
            BankTransferWebhookRequest request,
            String requestSecret
    ) {
        validateWebhookSecret(requestSecret);

        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw new RuntimeException("Webhook thiếu nội dung chuyển khoản");
        }

        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Webhook thiếu số tiền giao dịch hợp lệ");
        }

        String paymentCode = extractPaymentCode(request.getDescription());

        Payment payment = paymentRepository.findByPaymentCode(paymentCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với mã: " + paymentCode));

        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            return paymentMapper.toResponse(payment);
        }

        if ("CANCELLED".equalsIgnoreCase(payment.getStatus())) {
            throw new RuntimeException("Thanh toán đã bị hủy, không thể xác nhận webhook");
        }

        if (!"PENDING".equalsIgnoreCase(payment.getStatus())) {
            throw new RuntimeException("Chỉ có thể xác nhận payment đang PENDING");
        }

        if (!"BANK_TRANSFER".equalsIgnoreCase(payment.getPaymentMethod())) {
            throw new RuntimeException("Webhook chỉ áp dụng cho thanh toán VietQR/BANK_TRANSFER");
        }

        if (payment.getAmount().compareTo(request.getAmount()) != 0) {
            throw new RuntimeException(
                    "Số tiền webhook không khớp. Payment cần: "
                            + payment.getAmount()
                            + ", webhook gửi: "
                            + request.getAmount()
            );
        }

        payment.setStatus("PAID");
        payment.setPaymentDate(LocalDate.now());

        if (request.getReference() != null && !request.getReference().isBlank()) {
            payment.setTransactionRef(request.getReference());
        }

        Payment updatedPayment = paymentRepository.save(payment);

        updateInvoicePaymentStatus(updatedPayment.getInvoice());

        return paymentMapper.toResponse(updatedPayment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments(String status) {
        List<Payment> payments;

        if (status != null && !status.isBlank()) {
            payments = paymentRepository.findByStatus(status.trim().toUpperCase());
        } else {
            payments = paymentRepository.findAll();
        }

        return payments.stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    @Transactional
    public PaymentResponse getPaymentById(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với ID: " + id));

        if ("PAYOS".equalsIgnoreCase(payment.getPaymentMethod()) && "PENDING".equalsIgnoreCase(payment.getStatus())) {
            checkAndUpdatePayOsStatus(payment);
        }

        return paymentMapper.toResponse(payment);
    }

    @Transactional
    public PaymentResponse getPaymentByCode(String paymentCode) {
        Payment payment = paymentRepository.findByPaymentCode(paymentCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với mã: " + paymentCode));

        if ("PAYOS".equalsIgnoreCase(payment.getPaymentMethod()) && "PENDING".equalsIgnoreCase(payment.getStatus())) {
            checkAndUpdatePayOsStatus(payment);
        }

        return paymentMapper.toResponse(payment);
    }

    private void checkAndUpdatePayOsStatus(Payment payment) {
        if (payment.getPayosOrderCode() == null) {
            return;
        }
        try {
            Map<?, ?> payosData = payOsService.getPaymentLinkInformation(payment.getPayosOrderCode());
            if (payosData != null) {
                String payosStatus = String.valueOf(payosData.get("status"));
                if ("PAID".equalsIgnoreCase(payosStatus)) {
                    payment.setStatus("PAID");
                    payment.setPaymentDate(LocalDate.now());

                    Object transactionObj = payosData.get("transactions");
                    if (transactionObj instanceof List) {
                        List<?> transactions = (List<?>) transactionObj;
                        if (!transactions.isEmpty()) {
                            Map<?, ?> latestTx = (Map<?, ?>) transactions.get(transactions.size() - 1);
                            Object reference = latestTx.get("reference");
                            if (reference != null && !"null".equalsIgnoreCase(String.valueOf(reference))) {
                                payment.setTransactionRef(String.valueOf(reference));
                            }
                        }
                    }

                    paymentRepository.save(payment);
                    updateInvoicePaymentStatus(payment.getInvoice());
                } else if ("CANCELLED".equalsIgnoreCase(payosStatus)) {
                    payment.setStatus("CANCELLED");
                    paymentRepository.save(payment);
                    updateInvoicePaymentStatus(payment.getInvoice());
                }
            }
        } catch (Exception e) {
            System.err.println("Không thể đồng bộ trạng thái payOS: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsByInvoiceId(Long invoiceId) {
        return paymentRepository.findByInvoiceId(invoiceId)
                .stream()
                .map(paymentMapper::toResponse)
                .toList();
    }

    // BANK TRANSFER (VietQR)
    @Transactional
    public PaymentResponse createVietQrPayment(PaymentQrRequest request) {
        Invoice invoice = getInvoice(request.getInvoiceId());

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new RuntimeException("Hóa đơn này đã thanh toán đủ");
        }

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            amount = calculateRemainingAmount(invoice);
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Hóa đơn không còn số tiền cần thanh toán");
        }

        BigDecimal remainingAmount = calculateRemainingAmount(invoice);

        if (amount.compareTo(remainingAmount) > 0) {
            throw new RuntimeException("Số tiền thanh toán không được lớn hơn số tiền còn nợ");
        }

        String paymentCode = generatePaymentCode();
        String qrContent = qrPaymentService.generateQrContent(paymentCode, invoice.getInvoiceCode());
        String qrCodeUrl = qrPaymentService.generateVietQrUrl(amount, qrContent);

        Payment payment = Payment.builder()
                .paymentCode(paymentCode)
                .invoice(invoice)
                .paymentDate(LocalDate.now())
                .amount(amount)
                .paymentMethod("BANK_TRANSFER")
                .status("PENDING")
                .transactionRef(paymentCode)
                .qrContent(qrContent)
                .qrCodeUrl(qrCodeUrl)
                .note(request.getNote())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        return paymentMapper.toResponse(savedPayment);
    }

    @Transactional
    public PaymentResponse confirmPayment(String paymentCode) {
        Payment payment = paymentRepository.findByPaymentCode(paymentCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với mã: " + paymentCode));

        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            return paymentMapper.toResponse(payment);
        }

        if ("CANCELLED".equalsIgnoreCase(payment.getStatus())) {
            throw new RuntimeException("Không thể xác nhận thanh toán đã hủy");
        }

        payment.setStatus("PAID");
        payment.setPaymentDate(LocalDate.now());

        Payment updatedPayment = paymentRepository.save(payment);

        updateInvoicePaymentStatus(updatedPayment.getInvoice());

        return paymentMapper.toResponse(updatedPayment);
    }

    @Transactional
    public PaymentResponse cancelPayment(String paymentCode) {
        Payment payment = paymentRepository.findByPaymentCode(paymentCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với mã: " + paymentCode));

        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            throw new RuntimeException("Không thể hủy thanh toán đã xác nhận PAID");
        }

        payment.setStatus("CANCELLED");

        Payment updatedPayment = paymentRepository.save(payment);

        updateInvoicePaymentStatus(updatedPayment.getInvoice());

        return paymentMapper.toResponse(updatedPayment);
    }

    // CASH PAYMENT
    @Transactional
    public PaymentResponse createCashPayment(PaymentRequest request) {
        Invoice invoice = getInvoice(request.getInvoiceId());

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new RuntimeException("Hóa đơn này đã thanh toán đủ");
        }

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Số tiền thanh toán phải lớn hơn 0");
        }

        BigDecimal remainingAmount = calculateRemainingAmount(invoice);

        if (remainingAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Hóa đơn không còn số tiền cần thanh toán");
        }

        if (amount.compareTo(remainingAmount) > 0) {
            throw new RuntimeException("Số tiền thanh toán không được lớn hơn số tiền còn nợ");
        }

        Payment payment = Payment.builder()
                .paymentCode(generatePaymentCode())
                .invoice(invoice)
                .paymentDate(request.getPaymentDate() == null ? LocalDate.now() : request.getPaymentDate())
                .amount(amount)
                .paymentMethod("CASH")
                .status("PAID")
                .note(request.getNote())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        updateInvoicePaymentStatus(invoice);

        return paymentMapper.toResponse(savedPayment);
    }

    @Transactional
    public void deletePayment(Long id) {
        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thanh toán với ID: " + id));

        Invoice invoice = payment.getInvoice();

        paymentRepository.delete(payment);

        updateInvoicePaymentStatus(invoice);
    }

    private Invoice getInvoice(Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy hóa đơn với ID: " + invoiceId));

        if ("CANCELLED".equalsIgnoreCase(invoice.getStatus())) {
            throw new RuntimeException("Không thể thanh toán hóa đơn đã hủy");
        }

        return invoice;
    }

    private void updateInvoicePaymentStatus(Invoice invoice) {
        BigDecimal paidAmount = paymentRepository.sumPaidAmountByInvoiceId(invoice.getId());

        if (paidAmount == null) {
            paidAmount = BigDecimal.ZERO;
        }

        BigDecimal amountDue = invoice.getAmountDue();

        if (amountDue == null) {
            amountDue = BigDecimal.ZERO;
        }

        invoice.setAmountPaid(paidAmount);

        if ("CANCELLED".equalsIgnoreCase(invoice.getStatus())) {
            invoiceRepository.save(invoice);
            return;
        }

        if (paidAmount.compareTo(BigDecimal.ZERO) == 0) {
            invoice.setStatus("UNPAID");
        } else if (paidAmount.compareTo(amountDue) < 0) {
            invoice.setStatus("PARTIALLY_PAID");
        } else {
            invoice.setStatus("PAID");
        }

        invoiceRepository.save(invoice);
    }

    private BigDecimal calculateRemainingAmount(Invoice invoice) {
        BigDecimal amountDue = invoice.getAmountDue() == null ? BigDecimal.ZERO : invoice.getAmountDue();
        BigDecimal amountPaid = invoice.getAmountPaid() == null ? BigDecimal.ZERO : invoice.getAmountPaid();

        BigDecimal remaining = amountDue.subtract(amountPaid);

        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO;
        }

        return remaining;
    }

    private String generatePaymentCode() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmssSSS"));
        return "PAY-" + timestamp;
    }


    //Payment Link (PayOS)
    @Transactional
    public PaymentResponse createPayOsPayment(PaymentQrRequest request) {
        Invoice invoice = getInvoice(request.getInvoiceId());

        if ("PAID".equalsIgnoreCase(invoice.getStatus())) {
            throw new RuntimeException("Hóa đơn này đã thanh toán đủ");
        }

        BigDecimal amount = request.getAmount();

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            amount = calculateRemainingAmount(invoice);
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Hóa đơn không còn số tiền cần thanh toán");
        }

        BigDecimal remainingAmount = calculateRemainingAmount(invoice);

        if (amount.compareTo(remainingAmount) > 0) {
            throw new RuntimeException("Số tiền thanh toán không được lớn hơn số tiền còn nợ");
        }

        String paymentCode = generatePaymentCode();

        Long orderCode = System.currentTimeMillis();

        /*
        * payOS description nên ngắn. Một số trường hợp bị giới hạn 9 ký tự.
        * TC + 7 số cuối của orderCode = 9 ký tự.
        */
        String orderCodeText = String.valueOf(orderCode);
        String description = "TC" + orderCodeText.substring(Math.max(0, orderCodeText.length() - 7));

        PayOsService.PayOsPaymentLinkResult result = payOsService.createPaymentLink(
                orderCode,
                amount,
                description
        );

        Payment payment = Payment.builder()
                .paymentCode(paymentCode)
                .payosOrderCode(orderCode)
                .invoice(invoice)
                .paymentDate(LocalDate.now())
                .amount(amount)
                .paymentMethod("PAYOS")
                .status("PENDING")
                .transactionRef(String.valueOf(orderCode))
                .qrContent(description)
                .paymentLinkId(result.paymentLinkId())
                .checkoutUrl(result.checkoutUrl())
                .qrCode(result.qrCode())
                .expiredAt(
                        Instant.ofEpochSecond(result.expiredAt())
                                .atZone(ZoneId.systemDefault())
                                .toLocalDateTime()
                )
                .note(request.getNote())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        return paymentMapper.toResponse(savedPayment);
    }

    //handle PayOS webhook
    @Transactional
    public void handlePayOsWebhook(PayOSWebhookRequest request) {
        boolean validSignature = payOsService.isValidWebhookSignature(
                request.getData(),
                request.getSignature()
        );

        if (!validSignature) {
            throw new RuntimeException("payOS webhook signature không hợp lệ");
        }

        if (!Boolean.TRUE.equals(request.getSuccess())) {
            return;
        }

        Map<String, Object> data = request.getData();

        if (data == null) {
            throw new RuntimeException("Webhook payOS thiếu data");
        }

        Long orderCode = Long.valueOf(String.valueOf(data.get("orderCode")));
        BigDecimal paidAmount = new BigDecimal(String.valueOf(data.get("amount")));
        String reference = String.valueOf(data.get("reference"));

        Payment payment = paymentRepository.findByPayosOrderCode(orderCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy payment với orderCode: " + orderCode));

        if ("PAID".equalsIgnoreCase(payment.getStatus())) {
            return;
        }

        if ("CANCELLED".equalsIgnoreCase(payment.getStatus())) {
            throw new RuntimeException("Payment đã bị hủy");
        }

        if (payment.getAmount().compareTo(paidAmount) != 0) {
            throw new RuntimeException(
                    "Số tiền payOS webhook không khớp. Payment cần: "
                            + payment.getAmount()
                            + ", webhook gửi: "
                            + paidAmount
            );
        }

        payment.setStatus("PAID");
        payment.setPaymentDate(LocalDate.now());

        if (reference != null && !"null".equalsIgnoreCase(reference)) {
            payment.setTransactionRef(reference);
        }

        Payment updatedPayment = paymentRepository.save(payment);

        updateInvoicePaymentStatus(updatedPayment.getInvoice());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getMyPayments(String username) {
        Tenant tenant = tenantRepository.findByPhone(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));

        List<Contract> contracts = contractRepository.findByTenantId(tenant.getId());

        return contracts.stream()
                .flatMap(contract -> invoiceRepository.findByContractId(contract.getId()).stream())
                .flatMap(invoice -> paymentRepository.findByInvoiceId(invoice.getId()).stream())
                .map(paymentMapper::toResponse)
                .toList();
    }
}
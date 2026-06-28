package trocare_api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import trocare_api.dto.request.BankTransferWebhookRequest;
import trocare_api.dto.request.PaymentRequest;
import trocare_api.dto.response.PaymentResponse;
import trocare_api.service.PaymentService;
import trocare_api.dto.request.PaymentQrRequest;
import trocare_api.dto.request.PayOSWebhookRequest;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.List;
import trocare_api.dto.response.ApiResponse;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PaymentController {

    private final PaymentService paymentService;

    @GetMapping
    public ApiResponse<List<PaymentResponse>> getAllPayments(
            @RequestParam(required = false) String status
    ) {
        return ApiResponse.success(paymentService.getAllPayments(status));
    }

    @GetMapping("/my")
    public ApiResponse<List<PaymentResponse>> getMyPayments(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(paymentService.getMyPayments(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ApiResponse<PaymentResponse> getPaymentById(@PathVariable Long id) {
        return ApiResponse.success(paymentService.getPaymentById(id));
    }

    @GetMapping("/code/{paymentCode}")
    public ApiResponse<PaymentResponse> getPaymentByCode(@PathVariable String paymentCode) {
        return ApiResponse.success(paymentService.getPaymentByCode(paymentCode));
    }

    @GetMapping("/invoice/{invoiceId}")
    public ApiResponse<List<PaymentResponse>> getPaymentsByInvoiceId(@PathVariable Long invoiceId) {
        return ApiResponse.success(paymentService.getPaymentsByInvoiceId(invoiceId));
    }

    @PostMapping("/cash")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PaymentResponse> createCashPayment(@Valid @RequestBody PaymentRequest request) {
        return ApiResponse.success(paymentService.createCashPayment(request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deletePayment(@PathVariable Long id) {
        paymentService.deletePayment(id);
        return ApiResponse.success("Xóa thanh toán thành công");
    }

    //BANK TRANSFER (VietQR)
    @PostMapping("/vietqr")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PaymentResponse> createVietQrPayment(@Valid @RequestBody PaymentQrRequest request) {
        return ApiResponse.success(paymentService.createVietQrPayment(request));
    }

    @PutMapping("/code/{paymentCode}/confirm")
    public ApiResponse<PaymentResponse> confirmPayment(@PathVariable String paymentCode) {
        return ApiResponse.success(paymentService.confirmPayment(paymentCode));
    }

    @PutMapping("/code/{paymentCode}/cancel")
    public ApiResponse<PaymentResponse> cancelPayment(@PathVariable String paymentCode) {
        return ApiResponse.success(paymentService.cancelPayment(paymentCode));
    }

    @PostMapping("/webhook/bank-transfer")
    public ApiResponse<PaymentResponse> handleBankTransferWebhook(
            @RequestHeader(value = "X-Webhook-Secret", required = false) String secret,
            @RequestBody BankTransferWebhookRequest request
    ) {
        return ApiResponse.success(paymentService.handleBankTransferWebhook(request, secret));
    }

    @PostMapping("/payos")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<PaymentResponse> createPayOsPayment(@Valid @RequestBody PaymentQrRequest request) {
        return ApiResponse.success(paymentService.createPayOsPayment(request));
    }

    @PostMapping("/payos-webhook")
    public ApiResponse<String> handlePayOsWebhook(@RequestBody PayOSWebhookRequest request) {
        paymentService.handlePayOsWebhook(request);
        return ApiResponse.success("OK");
    }
}
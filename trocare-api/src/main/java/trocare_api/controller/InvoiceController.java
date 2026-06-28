package trocare_api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import trocare_api.dto.request.InvoiceRequest;
import trocare_api.dto.response.ApiResponse;
import trocare_api.dto.response.InvoiceResponse;
import trocare_api.dto.response.ContractInvoicesResponse;
import trocare_api.service.InvoiceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    public ApiResponse<List<InvoiceResponse>> getAllInvoices(
            @RequestParam(required = false) String status
    ) {
        return ApiResponse.success(invoiceService.getAllInvoices(status));
    }

    @GetMapping("/id/{id}")
    public ApiResponse<InvoiceResponse> getInvoiceById(@PathVariable Long id) {
        return ApiResponse.success(invoiceService.getInvoiceById(id));
    }

    @GetMapping("/contract/{contractId}")
    public ApiResponse<List<InvoiceResponse>> getInvoicesByContractId(@PathVariable Long contractId) {
        return ApiResponse.success(invoiceService.getInvoicesByContractId(contractId));
    }

    @GetMapping("/tenant/{tenantId}")
    public ApiResponse<List<ContractInvoicesResponse>> getInvoicesByTenantId(@PathVariable Long tenantId) {
        return ApiResponse.success(invoiceService.getInvoicesByTenantId(tenantId));
    }

    @GetMapping("/my")
    public ApiResponse<List<ContractInvoicesResponse>> getMyInvoices(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(invoiceService.getMyInvoices(userDetails.getUsername()));
    }

    @GetMapping("/code/{invoiceCode}")
    public ApiResponse<InvoiceResponse> getInvoiceByCode(@PathVariable String invoiceCode) {
        return ApiResponse.success(invoiceService.getInvoiceByCode(invoiceCode));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<InvoiceResponse> createInvoice(@Valid @RequestBody InvoiceRequest request) {
        return ApiResponse.success(invoiceService.createInvoice(request));
    }

    @PutMapping("/code/{invoiceCode}")
    public ApiResponse<InvoiceResponse> updateInvoice(
            @PathVariable String invoiceCode,
            @Valid @RequestBody InvoiceRequest request
    ) {
        return ApiResponse.success(invoiceService.updateInvoice(invoiceCode, request));
    }

    @DeleteMapping("/code/{invoiceCode}")
    public ApiResponse<String> deleteInvoice(@PathVariable String invoiceCode) {
        invoiceService.deleteInvoice(invoiceCode);
        return ApiResponse.success("Xóa hóa đơn thành công");
    }
}
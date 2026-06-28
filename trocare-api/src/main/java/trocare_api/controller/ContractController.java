package trocare_api.controller;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import trocare_api.dto.request.ContractRequest;
import trocare_api.dto.response.ContractResponse;
import trocare_api.dto.response.MyContractResponse;
import trocare_api.service.ContractService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.List;
import trocare_api.dto.response.ApiResponse;

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ContractController {

    private final ContractService contractService;

    @GetMapping
    public ApiResponse<List<ContractResponse>> getAllContracts() {
        return ApiResponse.success(contractService.getAllContracts());
    }

    @GetMapping("/my")
    public ApiResponse<List<MyContractResponse>> getMyContracts(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(contractService.getMyContracts(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ApiResponse<ContractResponse> getContractById(@PathVariable Long id) {
        return ApiResponse.success(contractService.getContractById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ContractResponse> createContract(@Valid @RequestBody ContractRequest request) {
        return ApiResponse.success(contractService.createContract(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ContractResponse> updateContract(
            @PathVariable Long id,
            @Valid @RequestBody ContractRequest request) {
        return ApiResponse.success(contractService.updateContract(id, request));
    }

    @PutMapping("/{id}/terminate")
    public ApiResponse<ContractResponse> terminateContract(@PathVariable Long id) {
        return ApiResponse.success(contractService.terminateContract(id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteContract(@PathVariable Long id) {
        contractService.deleteContract(id);
        return ApiResponse.success("Xóa hợp đồng thành công");
    }
}

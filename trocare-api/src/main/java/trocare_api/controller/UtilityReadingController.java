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
import trocare_api.dto.request.UtilityReadingRequest;
import trocare_api.dto.response.ApiResponse;
import trocare_api.dto.response.UtilityReadingResponse;
import trocare_api.service.UtilityReadingService;
import java.util.List;

@RestController
@RequestMapping("/api/utility-readings")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class UtilityReadingController {

    private final UtilityReadingService utilityReadingService;

    @GetMapping
    public ApiResponse<List<UtilityReadingResponse>> getAllUtilityReadings() {
        return ApiResponse.success(utilityReadingService.getAllUtilityReadings());
    }

    @GetMapping("/{id}")
    public ApiResponse<UtilityReadingResponse> getUtilityReadingById(@PathVariable Long id) {
        return ApiResponse.success(utilityReadingService.getUtilityReadingById(id));
    }

    @GetMapping("/room/{roomId}")
    public ApiResponse<List<UtilityReadingResponse>> getUtilityReadingsByRoomId(@PathVariable Long roomId) {
        return ApiResponse.success(utilityReadingService.getUtilityReadingsByRoomId(roomId));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UtilityReadingResponse> createUtilityReading(@Valid @RequestBody UtilityReadingRequest request) {
        return ApiResponse.success(utilityReadingService.createUtilityReading(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<UtilityReadingResponse> updateUtilityReading(
            @PathVariable Long id,
            @Valid @RequestBody UtilityReadingRequest request) {
        return ApiResponse.success(utilityReadingService.updateUtilityReading(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteUtilityReading(@PathVariable Long id) {
        utilityReadingService.deleteUtilityReading(id);
        return ApiResponse.success("Xóa chỉ số điện nước thành công");
    }
}

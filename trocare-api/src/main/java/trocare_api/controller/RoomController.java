package trocare_api.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import trocare_api.dto.request.RoomRequest;
import trocare_api.dto.response.ApiResponse;
import trocare_api.dto.response.RoomResponse;
import trocare_api.service.RoomService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class RoomController {

    private final RoomService roomService;

    @GetMapping
    public ApiResponse<List<RoomResponse>> getAllRooms(
            @RequestParam(required = false) String status
    ) {
        return ApiResponse.success(roomService.getAllRooms(status));
    }

    @GetMapping("/my")
    public ApiResponse<List<RoomResponse>> getMyRoom(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ApiResponse.success(roomService.getMyRooms(userDetails.getUsername()));
    }

    @GetMapping("/{id}")
    public ApiResponse<RoomResponse> getRoomById(@PathVariable Long id) {
        return ApiResponse.success(roomService.getRoomById(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RoomResponse> createRoom(@Valid @RequestBody RoomRequest request) {
        return ApiResponse.success(roomService.createRoom(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<RoomResponse> updateRoom(
            @PathVariable Long id,
            @Valid @RequestBody RoomRequest request
    ) {
        return ApiResponse.success(roomService.updateRoom(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ApiResponse.success("Xóa phòng thành công");
    }
}
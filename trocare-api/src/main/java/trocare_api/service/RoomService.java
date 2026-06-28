package trocare_api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import trocare_api.dto.request.RoomRequest;
import trocare_api.dto.response.RoomResponse;
import trocare_api.entity.Room;
import trocare_api.entity.Tenant;
import trocare_api.entity.Contract;
import trocare_api.exception.ErrorCode;
import trocare_api.repository.ContractRepository;
import trocare_api.repository.RoomRepository;
import trocare_api.repository.TenantRepository;
import trocare_api.exception.AppException;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final ContractRepository contractRepository;
    private final TenantRepository tenantRepository;

    public List<RoomResponse> getAllRooms(String status) {
        List<Room> rooms;

        if (status != null && !status.isBlank()) {
            rooms = roomRepository.findByStatus(status);
        } else {
            rooms = roomRepository.findAll();
        }

        return rooms.stream()
                .map(this::toResponse)
                .toList();
    }

    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND, "Không tìm thấy phòng với id: " + id));

        return toResponse(room);
    }

    public RoomResponse createRoom(RoomRequest request) {
        if (roomRepository.existsByRoomCode(request.getRoomCode())) {
            throw new AppException(ErrorCode.ROOM_CODE_EXISTED, "Mã phòng đã tồn tại: " + request.getRoomCode());
        }

        Room room = Room.builder()
                .roomCode(request.getRoomCode())
                .roomName(request.getRoomName())
                .floorNumber(request.getFloorNumber())
                .area(request.getArea())
                .basePrice(request.getBasePrice())
                .depositAmount(request.getDepositAmount() == null ? BigDecimal.ZERO : request.getDepositAmount())
                .status(normalizeStatus(request.getStatus()))
                .description(request.getDescription())
                .build();

        Room savedRoom = roomRepository.save(room);

        return toResponse(savedRoom);
    }

    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND, "Không tìm thấy phòng với id: " + id));

        boolean isRoomCodeChanged = !room.getRoomCode().equals(request.getRoomCode());

        if (isRoomCodeChanged && roomRepository.existsByRoomCode(request.getRoomCode())) {
            throw new AppException(ErrorCode.ROOM_CODE_EXISTED, "Mã phòng đã tồn tại: " + request.getRoomCode());
        }

        String newStatus = normalizeStatus(request.getStatus());
        boolean hasActiveContract = contractRepository.existsByRoomIdAndStatus(id, "ACTIVE");

        if (hasActiveContract && !"OCCUPIED".equalsIgnoreCase(newStatus)) {
            throw new AppException(ErrorCode.ROOM_HAS_ACTIVE_CONTRACT, 
                    "Không thể đổi trạng thái phòng sang " + newStatus + " khi phòng đang có hợp đồng ĐANG HOẠT ĐỘNG.");
        }

        room.setRoomCode(request.getRoomCode());
        room.setRoomName(request.getRoomName());
        room.setFloorNumber(request.getFloorNumber());
        room.setArea(request.getArea());
        room.setBasePrice(request.getBasePrice());
        room.setDepositAmount(request.getDepositAmount() == null ? BigDecimal.ZERO : request.getDepositAmount());
        room.setStatus(newStatus);
        room.setDescription(request.getDescription());

        Room updatedRoom = roomRepository.save(room);

        return toResponse(updatedRoom);
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND, "Không tìm thấy phòng với id: " + id));

        boolean hasContractHistory = contractRepository.existsByRoomId(id);

        if (hasContractHistory) {
            // Không xóa cứng, chuyển trạng thái sang INACTIVE để giữ lại lịch sử
            room.setStatus("INACTIVE");
            roomRepository.save(room);
        } else {
            roomRepository.delete(room);
        }
    }

    private RoomResponse toResponse(Room room) {
        return RoomResponse.builder()
                .id(room.getId())
                .roomCode(room.getRoomCode())
                .roomName(room.getRoomName())
                .floorNumber(room.getFloorNumber())
                .area(room.getArea())
                .basePrice(room.getBasePrice())
                .depositAmount(room.getDepositAmount())
                .status(room.getStatus())
                .description(room.getDescription())
                .createdAt(room.getCreatedAt())
                .updatedAt(room.getUpdatedAt())
                .build();
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "AVAILABLE";
        }

        String normalizedStatus = status.trim().toUpperCase();

        List<String> validStatuses = List.of(
                "AVAILABLE",
                "OCCUPIED",
                "MAINTENANCE",
                "INACTIVE"
        );

        if (!validStatuses.contains(normalizedStatus)) {
            throw new RuntimeException("Trạng thái phòng không hợp lệ: " + status);
        }

        return normalizedStatus;
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getMyRooms(String username) {
        Tenant tenant = tenantRepository.findByPhone(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));

        List<Contract> contracts = contractRepository.findByTenantId(tenant.getId());
        
        return contracts.stream()
                .filter(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()))
                .map(Contract::getRoom)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .map(this::toResponse)
                .toList();
    }
}
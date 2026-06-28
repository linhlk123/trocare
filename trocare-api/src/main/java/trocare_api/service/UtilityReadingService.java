package trocare_api.service;

import java.util.List;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import trocare_api.dto.request.UtilityReadingRequest;
import trocare_api.dto.response.UtilityReadingResponse;
import trocare_api.entity.UtilityReading;
import trocare_api.repository.UtilityReadingRepository;
import trocare_api.repository.RoomRepository;
import trocare_api.mapper.UtilityReadingMapper;
import trocare_api.exception.AppException;
import trocare_api.exception.ErrorCode;
@Service
@RequiredArgsConstructor
public class UtilityReadingService {
    private final UtilityReadingRepository utilityReadingRepository;
    private final RoomRepository roomRepository;
    private final UtilityReadingMapper utilityReadingMapper;

    @Transactional(readOnly = true)
    public List<UtilityReadingResponse> getAllUtilityReadings() {
        return utilityReadingRepository.findAll()
                .stream()
                .map(utilityReadingMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UtilityReadingResponse getUtilityReadingById(Long id) {
        UtilityReading utilityReading = utilityReadingRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UTILITY_READING_NOT_FOUND));
        return utilityReadingMapper.toResponse(utilityReading);
    }

    @Transactional(readOnly = true)
    public List<UtilityReadingResponse> getUtilityReadingsByRoomId(Long roomId) {
        return utilityReadingRepository.findByRoomId(roomId)
                .stream()
                .map(utilityReadingMapper::toResponse)
                .toList();
    }

    @Transactional
    public UtilityReadingResponse createUtilityReading(UtilityReadingRequest request) {
        // Validate room exists
        var room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));

        // Check if reading already exists for this month and year
        if (utilityReadingRepository.existsByRoomAndReadingMonthAndReadingYear(
                room,
                request.getReadingMonth(),
                request.getReadingYear())) {
            throw new AppException(ErrorCode.UTILITY_READING_EXISTED, "Chỉ số tiện ích đã tồn tại cho phòng này trong tháng và năm đã chọn");
        }

        UtilityReading utilityReading = UtilityReading.builder()
                .room(room)
                .readingMonth(request.getReadingMonth())
                .readingYear(request.getReadingYear())
                .oldElectricNumber(request.getOldElectricNumber())
                .newElectricNumber(request.getNewElectricNumber())
                .oldWaterNumber(request.getOldWaterNumber())
                .newWaterNumber(request.getNewWaterNumber())
                .note(request.getNote())
                .build();

        UtilityReading saved = utilityReadingRepository.save(utilityReading);
        return utilityReadingMapper.toResponse(saved);
    }

    @Transactional
    public UtilityReadingResponse updateUtilityReading(Long id, UtilityReadingRequest request) {
        UtilityReading utilityReading = utilityReadingRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.UTILITY_READING_NOT_FOUND));

        // Validate room exists
        var room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));

        utilityReading.setRoom(room);
        utilityReading.setReadingMonth(request.getReadingMonth());
        utilityReading.setReadingYear(request.getReadingYear());
        utilityReading.setOldElectricNumber(request.getOldElectricNumber());
        utilityReading.setNewElectricNumber(request.getNewElectricNumber());
        utilityReading.setOldWaterNumber(request.getOldWaterNumber());
        utilityReading.setNewWaterNumber(request.getNewWaterNumber());
        utilityReading.setNote(request.getNote());

        UtilityReading updated = utilityReadingRepository.save(utilityReading);
        return utilityReadingMapper.toResponse(updated);
    }

    @Transactional
    public void deleteUtilityReading(Long id) {
        UtilityReading utilityReading = utilityReadingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy chỉ số tiện ích với ID: " + id));
        utilityReadingRepository.delete(utilityReading);
    }

}

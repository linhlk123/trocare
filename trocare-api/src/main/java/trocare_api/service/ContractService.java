package trocare_api.service;

import java.util.List;

import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;
import trocare_api.dto.request.ContractRequest;
import trocare_api.dto.response.ContractResponse;
import trocare_api.dto.response.MyContractResponse;
import trocare_api.dto.response.RoomResponse;
import trocare_api.dto.response.PaymentResponse;
import trocare_api.entity.Contract;
import trocare_api.entity.Room;
import trocare_api.entity.Tenant;
import trocare_api.entity.Invoice;
import trocare_api.mapper.ContractMapper;
import trocare_api.mapper.RoomMapper;
import trocare_api.mapper.PaymentMapper;
import trocare_api.repository.ContractRepository;
import trocare_api.repository.RoomRepository;
import trocare_api.repository.TenantRepository;
import trocare_api.repository.InvoiceRepository;
import trocare_api.repository.PaymentRepository;
import trocare_api.exception.ErrorCode;
import trocare_api.exception.AppException;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContractService {
        private final ContractRepository contractRepository;
        private final ContractMapper contractMapper;
        private final RoomRepository roomRepository;
        private final TenantRepository tenantRepository;
        private final InvoiceRepository invoiceRepository;
        private final PaymentRepository paymentRepository;
        private final RoomMapper roomMapper;
        private final PaymentMapper paymentMapper;

        @Transactional(readOnly = true)
        public List<ContractResponse> getAllContracts() {
                List<Contract> contracts = contractRepository.findAll();
                return contracts.stream()
                                .map(contractMapper::toResponse)
                                .toList();
        }

        @Transactional(readOnly = true)
        public ContractResponse getContractById(Long id) {
                Contract contract = contractRepository.findById(id)
                                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));
                return contractMapper.toResponse(contract);
        }

        private void validateRoomForContract(Long contractId, Room room, String requestStatus) {
                if (room == null) {
                        throw new AppException(ErrorCode.ROOM_NOT_FOUND);
                }

                String currentRoomStatus = room.getStatus();

                if ("MAINTENANCE".equalsIgnoreCase(currentRoomStatus)) {
                        throw new AppException(ErrorCode.ROOM_MAINTENANCE);
                }

                if ("INACTIVE".equalsIgnoreCase(currentRoomStatus)) {
                        throw new AppException(ErrorCode.ROOM_INACTIVE);
                }

                // Check if there is another ACTIVE contract for this room (excluding current contract)
                boolean hasOtherActiveContract = contractRepository.findAllByRoomId(room.getId()).stream()
                                .anyMatch(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()) && (contractId == null || !c.getId().equals(contractId)));

                if (hasOtherActiveContract) {
                        throw new AppException(ErrorCode.ROOM_HAS_ACTIVE_CONTRACT);
                }

                // If creating a new contract, or changing to a new room, check if the room status is OCCUPIED
                if ("OCCUPIED".equalsIgnoreCase(currentRoomStatus)) {
                        boolean isOccupyingThisRoom = contractId != null && contractRepository.findAllByRoomId(room.getId()).stream()
                                        .anyMatch(c -> c.getId().equals(contractId) && "ACTIVE".equalsIgnoreCase(c.getStatus()));
                        if (!isOccupyingThisRoom) {
                                throw new AppException(ErrorCode.ROOM_HAS_ACTIVE_CONTRACT);
                        }
                }

                // We only allow AVAILABLE or already OCCUPIED by this contract
                if (!"AVAILABLE".equalsIgnoreCase(currentRoomStatus) && !"OCCUPIED".equalsIgnoreCase(currentRoomStatus)) {
                        throw new AppException(
                                        ErrorCode.ROOM_NOT_AVAILABLE,
                                        "Phòng không khả dụng để tạo hợp đồng. Trạng thái hiện tại: " + currentRoomStatus);
                }
        }

        private void validateNoOverlappingContracts(Long contractId, Long roomId, java.time.LocalDate startDate, java.time.LocalDate endDate) {
                if (startDate == null || endDate == null) {
                        return;
                }
                if (startDate.isAfter(endDate)) {
                        throw new AppException(ErrorCode.CONTRACT_DATE_INVALID, "Ngày bắt đầu không được sau ngày kết thúc.");
                }

                List<Contract> existingContracts = contractRepository.findAllByRoomId(roomId);
                for (Contract c : existingContracts) {
                        if (contractId != null && c.getId().equals(contractId)) {
                                continue;
                        }

                        if ("CANCELLED".equalsIgnoreCase(c.getStatus())) {
                                continue;
                        }

                        java.time.LocalDate s1 = c.getStartDate();
                        java.time.LocalDate e1 = c.getEndDate();

                        if (s1 != null && e1 != null) {
                                if (s1.compareTo(endDate) <= 0 && startDate.compareTo(e1) <= 0) {
                                        throw new AppException(ErrorCode.CONTRACT_DATE_INVALID,
                                                        String.format("Thời gian hợp đồng trùng lặp với hợp đồng %s (%s đến %s) của phòng này.",
                                                                        c.getContractCode(), s1.toString(), e1.toString()));
                                }
                        }
                }
        }

        private void updateRoomStatusBasedOnActiveContracts(Room room) {
                if (room == null) return;

                boolean hasActiveContract = contractRepository.findAllByRoomId(room.getId()).stream()
                                .anyMatch(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()));

                if (hasActiveContract) {
                        room.setStatus("OCCUPIED");
                } else {
                        if ("OCCUPIED".equalsIgnoreCase(room.getStatus())) {
                                room.setStatus("AVAILABLE");
                        }
                }
                roomRepository.save(room);
        }

        @Transactional
        public ContractResponse createContract(ContractRequest request) {
                var room = roomRepository.findById(request.getRoomId())
                                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));

                var tenant = tenantRepository.findById(request.getTenantId())
                                .orElseThrow(() -> new AppException(ErrorCode.TENANT_NOT_FOUND));

                validateRoomForContract(null, room, request.getStatus());
                validateNoOverlappingContracts(null, room.getId(), request.getStartDate(), request.getEndDate());

                if ("ACTIVE".equalsIgnoreCase(request.getStatus())) {
                        boolean hasActiveContract = contractRepository.findByTenantId(tenant.getId()).stream()
                                        .anyMatch(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()));
                        if (hasActiveContract) {
                                throw new AppException(ErrorCode.TENANT_HAS_ACTIVE_CONTRACT);
                        }
                }

                Contract contract = Contract.builder()
                                .contractCode(request.getContractCode())
                                .room(room)
                                .tenant(tenant)
                                .startDate(request.getStartDate())
                                .endDate(request.getEndDate())
                                .monthlyRent(request.getMonthlyRent())
                                .depositAmount(request.getDepositAmount())
                                .status(request.getStatus())
                                .note(request.getNote())
                                .build();

                Contract saved = contractRepository.save(contract);
                updateRoomStatusBasedOnActiveContracts(room);

                return contractMapper.toResponse(saved);
        }

        @Transactional
        public ContractResponse updateContract(Long id, ContractRequest request) {
                Contract contract = contractRepository.findById(id)
                                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));

                var room = roomRepository.findById(request.getRoomId())
                                .orElseThrow(() -> new AppException(ErrorCode.ROOM_NOT_FOUND));

                var tenant = tenantRepository.findById(request.getTenantId())
                                .orElseThrow(() -> new AppException(ErrorCode.TENANT_NOT_FOUND));

                validateRoomForContract(id, room, request.getStatus());
                validateNoOverlappingContracts(id, room.getId(), request.getStartDate(), request.getEndDate());

                if ("ACTIVE".equalsIgnoreCase(request.getStatus())) {
                        boolean hasActiveContract = contractRepository.findByTenantId(tenant.getId()).stream()
                                        .anyMatch(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()) && !c.getId().equals(id));
                        if (hasActiveContract) {
                                throw new AppException(ErrorCode.TENANT_HAS_ACTIVE_CONTRACT);
                        }
                }

                Room oldRoom = contract.getRoom();

                contract.setContractCode(request.getContractCode());
                contract.setRoom(room);
                contract.setTenant(tenant);
                contract.setStartDate(request.getStartDate());
                contract.setEndDate(request.getEndDate());
                contract.setMonthlyRent(request.getMonthlyRent());
                contract.setDepositAmount(request.getDepositAmount());
                if (request.getStatus() != null && !request.getStatus().isBlank()) {
                        contract.setStatus(request.getStatus());
                }
                contract.setNote(request.getNote());

                Contract updated = contractRepository.save(contract);

                updateRoomStatusBasedOnActiveContracts(room);
                if (oldRoom != null && !oldRoom.getId().equals(room.getId())) {
                        updateRoomStatusBasedOnActiveContracts(oldRoom);
                }

                return contractMapper.toResponse(updated);
        }

        @Transactional
        public ContractResponse terminateContract(Long id) {
                Contract contract = contractRepository.findById(id)
                                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));

                if (!"ACTIVE".equalsIgnoreCase(contract.getStatus()) && !"PENDING".equalsIgnoreCase(contract.getStatus())) {
                        throw new AppException(ErrorCode.CONTRACT_NOT_ACTIVE, "Chỉ có thể chấm dứt hợp đồng đang hoạt động hoặc chờ duyệt.");
                }

                // Chặn chấm dứt nếu có hóa đơn ĐÃ THANH TOÁN
                boolean hasPaidInvoice = invoiceRepository.findByContractId(contract.getId()).stream()
                                .anyMatch(invoice -> "PAID".equalsIgnoreCase(invoice.getStatus()));

                if (hasPaidInvoice) {
                        throw new AppException(ErrorCode.CONTRACT_HAS_PAID_INVOICE);
                }

                contract.setStatus("CANCELLED");
                Contract updated = contractRepository.save(contract);

                updateRoomStatusBasedOnActiveContracts(contract.getRoom());

                return contractMapper.toResponse(updated);
        }

        @Transactional
        public void deleteContract(Long id) {
                Contract contract = contractRepository.findById(id)
                                .orElseThrow(() -> new AppException(ErrorCode.CONTRACT_NOT_FOUND));

                // Chặn xóa nếu có hóa đơn ĐÃ THANH TOÁN
                boolean hasPaidInvoice = invoiceRepository.findByContractId(contract.getId()).stream()
                                .anyMatch(invoice -> "PAID".equalsIgnoreCase(invoice.getStatus()));

                if (hasPaidInvoice) {
                        throw new AppException(ErrorCode.CONTRACT_HAS_PAID_INVOICE);
                }

                Room room = contract.getRoom();
                contractRepository.delete(contract);
                if (room != null) {
                        updateRoomStatusBasedOnActiveContracts(room);
                }
        }

        @Transactional(readOnly = true)
        public List<MyContractResponse> getMyContracts(String username) {
                Tenant tenant = tenantRepository.findByPhone(username)
                                .orElseThrow(() -> new RuntimeException(
                                                "Không tìm thấy thông tin khách thuê liên kết với tài khoản này."));

                List<Contract> contracts = contractRepository.findByTenantId(tenant.getId());

                return contracts.stream()
                                .map(contract -> {
                                         ContractResponse contractResp = contractMapper.toResponse(contract);
                                         RoomResponse roomResp = contract.getRoom() != null
                                                         ? roomMapper.toResponse(contract.getRoom())
                                                         : null;

                                         List<Invoice> invoices = invoiceRepository.findByContractId(contract.getId());

                                         List<PaymentResponse> paymentResponses = invoices.stream()
                                                         .flatMap(invoice -> paymentRepository
                                                                         .findByInvoiceId(invoice.getId()).stream())
                                                         .map(paymentMapper::toResponse)
                                                         .toList();

                                         return MyContractResponse.builder()
                                                         .contract(contractResp)
                                                         .room(roomResp)
                                                         .payments(paymentResponses)
                                                         .build();
                                 })
                                 .toList();
        }
}

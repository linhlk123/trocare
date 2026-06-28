package trocare_api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import trocare_api.dto.response.DashboardResponse;
import trocare_api.entity.Contract;
import trocare_api.entity.Invoice;
import trocare_api.entity.Payment;
import trocare_api.entity.Room;
import trocare_api.repository.ContractRepository;
import trocare_api.repository.InvoiceRepository;
import trocare_api.repository.PaymentRepository;
import trocare_api.repository.RoomRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RoomRepository roomRepository;
    private final ContractRepository contractRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;

    @Transactional(readOnly = true)
    public DashboardResponse getDashboardStatistics() {
        LocalDate today = LocalDate.now();
        int currentMonth = today.getMonthValue();
        int currentYear = today.getYear();

        // 1. Tỷ lệ lấp đầy
        List<Room> allRooms = roomRepository.findAll();
        List<Room> activeRooms = allRooms.stream()
                .filter(r -> !"INACTIVE".equalsIgnoreCase(r.getStatus()))
                .toList();

        int totalRooms = activeRooms.size();
        int occupiedRooms = (int) activeRooms.stream()
                .filter(r -> "OCCUPIED".equalsIgnoreCase(r.getStatus()))
                .count();
        double fillRate = totalRooms > 0 ? (occupiedRooms * 100.0) / totalRooms : 0.0;

        // 2. Doanh thu dự kiến tháng này (invoice.amountDue WHERE status != CANCELLED)
        List<Invoice> allInvoices = invoiceRepository.findAll();
        BigDecimal projectedRevenue = allInvoices.stream()
                .filter(inv -> inv.getInvoiceMonth() == currentMonth
                        && inv.getInvoiceYear() == currentYear
                        && !"CANCELLED".equalsIgnoreCase(inv.getStatus()))
                .map(Invoice::getAmountDue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 3. Thực thu tháng này (payment.amount WHERE status = PAID and Month/Year = currentMonth/Year)
        List<Payment> allPayments = paymentRepository.findAll();
        BigDecimal collectedRevenue = allPayments.stream()
                .filter(p -> "PAID".equalsIgnoreCase(p.getStatus())
                        && p.getPaymentDate() != null
                        && p.getPaymentDate().getMonthValue() == currentMonth
                        && p.getPaymentDate().getYear() == currentYear)
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 4. Công nợ lũy kế (Invoice.amountDue - Invoice.amountPaid WHERE status != PAID/CANCELLED)
        BigDecimal debtAmount = allInvoices.stream()
                .filter(inv -> !"PAID".equalsIgnoreCase(inv.getStatus())
                        && !"CANCELLED".equalsIgnoreCase(inv.getStatus()))
                .map(inv -> inv.getAmountDue().subtract(inv.getAmountPaid()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 5. Khách thuê hoạt động (Hợp đồng ACTIVE)
        List<Contract> activeContracts = contractRepository.findByStatus("ACTIVE");
        int activeTenants = activeContracts.size();

        // 6. Doanh thu 6 tháng gần nhất (Phân bổ Đã thu vs Còn nợ của Invoices)
        List<DashboardResponse.RevenueTrendDto> monthlyTrend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate targetDate = today.minusMonths(i);
            int m = targetDate.getMonthValue();
            int y = targetDate.getYear();
            String name = "Tháng " + m;

            BigDecimal paid = allInvoices.stream()
                    .filter(inv -> inv.getInvoiceMonth() == m
                            && inv.getInvoiceYear() == y
                            && !"CANCELLED".equalsIgnoreCase(inv.getStatus()))
                    .map(Invoice::getAmountPaid)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal debt = allInvoices.stream()
                    .filter(inv -> inv.getInvoiceMonth() == m
                            && inv.getInvoiceYear() == y
                            && !"CANCELLED".equalsIgnoreCase(inv.getStatus()))
                    .map(inv -> inv.getAmountDue().subtract(inv.getAmountPaid()))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            monthlyTrend.add(new DashboardResponse.RevenueTrendDto(name, paid, debt));
        }

        // 7. Trạng thái phòng trọ
        int countOccupied = occupiedRooms;
        int countAvailable = (int) activeRooms.stream()
                .filter(r -> "AVAILABLE".equalsIgnoreCase(r.getStatus()))
                .count();
        int countMaintenance = (int) activeRooms.stream()
                .filter(r -> "MAINTENANCE".equalsIgnoreCase(r.getStatus()))
                .count();

        List<DashboardResponse.RoomStatusDto> roomDistribution = List.of(
                new DashboardResponse.RoomStatusDto("Đang thuê", countOccupied, "#52c41a"),
                new DashboardResponse.RoomStatusDto("Trống", countAvailable, "#1890ff"),
                new DashboardResponse.RoomStatusDto("Đang sửa", countMaintenance, "#faad14")
        );

        // 8. Hóa đơn quá hạn (dueDate < today AND status != PAID/CANCELLED)
        List<DashboardResponse.OverdueInvoiceDto> overdueInvoices = allInvoices.stream()
                .filter(inv -> inv.getDueDate() != null
                        && inv.getDueDate().isBefore(today)
                        && ("UNPAID".equalsIgnoreCase(inv.getStatus()) || "PARTIALLY_PAID".equalsIgnoreCase(inv.getStatus())))
                .map(inv -> {
                    String roomCode = inv.getContract() != null && inv.getContract().getRoom() != null
                            ? inv.getContract().getRoom().getRoomCode()
                            : "N/A";
                    String tenantName = inv.getContract() != null && inv.getContract().getTenant() != null
                            ? inv.getContract().getTenant().getFullName()
                            : "N/A";
                    BigDecimal debt = inv.getAmountDue().subtract(inv.getAmountPaid());
                    long overdueDays = ChronoUnit.DAYS.between(inv.getDueDate(), today);

                    return DashboardResponse.OverdueInvoiceDto.builder()
                            .key(String.valueOf(inv.getId()))
                            .roomCode(roomCode)
                            .tenantName(tenantName)
                            .debtAmount(debt)
                            .overdueDays(overdueDays)
                            .status(inv.getStatus())
                            .build();
                })
                .sorted(Comparator.comparing(DashboardResponse.OverdueInvoiceDto::getOverdueDays).reversed())
                .toList();

        // 9. Hợp đồng sắp hết hạn (ACTIVE, endDate >= today, sắp xếp tăng dần)
        List<DashboardResponse.ExpiringContractDto> expiringContracts = activeContracts.stream()
                .filter(c -> c.getEndDate() != null && !c.getEndDate().isBefore(today))
                .sorted(Comparator.comparing(Contract::getEndDate))
                .limit(5)
                .map(c -> {
                    String roomCode = c.getRoom() != null ? c.getRoom().getRoomCode() : "N/A";
                    String tenantName = c.getTenant() != null ? c.getTenant().getFullName() : "N/A";
                    long daysLeft = ChronoUnit.DAYS.between(today, c.getEndDate());

                    return DashboardResponse.ExpiringContractDto.builder()
                            .key(String.valueOf(c.getId()))
                            .contractId(c.getId())
                            .roomCode(roomCode)
                            .tenantName(tenantName)
                            .endDate(c.getEndDate())
                            .daysLeft(daysLeft)
                            .build();
                })
                .toList();

        return DashboardResponse.builder()
                .occupiedRooms(occupiedRooms)
                .totalRooms(totalRooms)
                .activeRooms(totalRooms)
                .fillRate(fillRate)
                .projectedRevenue(projectedRevenue)
                .collectedRevenue(collectedRevenue)
                .debtAmount(debtAmount)
                .activeTenants(activeTenants)
                .monthlyRevenueTrend(monthlyTrend)
                .roomStatusDistribution(roomDistribution)
                .overdueInvoices(overdueInvoices)
                .expiringContracts(expiringContracts)
                .build();
    }
}

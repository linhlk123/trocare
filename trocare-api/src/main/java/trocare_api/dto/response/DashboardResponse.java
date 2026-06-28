package trocare_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private Integer occupiedRooms;
    private Integer totalRooms;
    private Integer activeRooms;
    private Double fillRate;

    private BigDecimal projectedRevenue; // Doanh thu dự kiến tháng này
    private BigDecimal collectedRevenue; // Thực thu tháng này (từ payments)
    private BigDecimal debtAmount;       // Công nợ lũy kế (chưa trả)
    private Integer activeTenants;       // Số lượng khách thuê hoạt động

    private List<RevenueTrendDto> monthlyRevenueTrend;
    private List<RoomStatusDto> roomStatusDistribution;
    private List<OverdueInvoiceDto> overdueInvoices;
    private List<ExpiringContractDto> expiringContracts;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenueTrendDto {
        private String name; // Ví dụ: "Tháng 6"
        private BigDecimal paidAmount; // Đã thu
        private BigDecimal debtAmount; // Còn nợ
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RoomStatusDto {
        private String name; // "Đang thuê", "Trống", "Đang sửa"
        private Integer value;
        private String color;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OverdueInvoiceDto {
        private String key;
        private String roomCode;
        private String tenantName;
        private BigDecimal debtAmount;
        private Long overdueDays;
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExpiringContractDto {
        private String key;
        private Long contractId;
        private String roomCode;
        private String tenantName;
        private LocalDate endDate;
        private Long daysLeft;
    }
}

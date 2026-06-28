package trocare_api.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomRequest {

    @NotBlank(message = "Mã phòng không được để trống")
    private String roomCode;

    private String roomName;

    private Integer floorNumber;

    private Double area;

    @NotNull(message = "Giá phòng không được để trống")
    @DecimalMin(value = "0.0", inclusive = true, message = "Giá phòng phải >= 0")
    private BigDecimal basePrice;

    private BigDecimal depositAmount;

    private String status;

    private String description;
}
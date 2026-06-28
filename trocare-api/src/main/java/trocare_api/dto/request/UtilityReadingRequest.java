package trocare_api.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UtilityReadingRequest {

    @NotNull(message = "Phòng không được để trống")
    private Long roomId;

    @NotNull(message = "Tháng không được để trống")
    @Min(value = 1, message = "Tháng phải từ 1 đến 12")
    @Max(value = 12, message = "Tháng phải từ 1 đến 12")
    private Integer readingMonth;

    @NotNull(message = "Năm không được để trống")
    @Min(value = 2020, message = "Năm phải từ 2020 trở lên")
    private Integer readingYear;

    @NotNull(message = "Chỉ số điện cũ không được để trống")
    @Min(value = 0, message = "Chỉ số điện cũ phải >= 0")
    private Integer oldElectricNumber;

    @NotNull(message = "Chỉ số điện mới không được để trống")
    @Min(value = 0, message = "Chỉ số điện mới phải >= 0")
    private Integer newElectricNumber;

    @NotNull(message = "Chỉ số nước cũ không được để trống")
    @Min(value = 0, message = "Chỉ số nước cũ phải >= 0")
    private Integer oldWaterNumber;

    @NotNull(message = "Chỉ số nước mới không được để trống")
    @Min(value = 0, message = "Chỉ số nước mới phải >= 0")
    private Integer newWaterNumber;

    private String note;
}
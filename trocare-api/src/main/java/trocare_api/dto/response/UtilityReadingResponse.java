package trocare_api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UtilityReadingResponse {

    private Long id;

    private Long roomId;
    private String roomCode;
    private String roomName;

    private Integer readingMonth;
    private Integer readingYear;

    private Integer oldElectricNumber;
    private Integer newElectricNumber;
    private Integer electricUsage;

    private Integer oldWaterNumber;
    private Integer newWaterNumber;
    private Integer waterUsage;

    private String note;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
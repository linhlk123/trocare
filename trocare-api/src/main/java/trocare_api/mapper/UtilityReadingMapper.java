package trocare_api.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import trocare_api.dto.request.UtilityReadingRequest;
import trocare_api.dto.response.UtilityReadingResponse;
import trocare_api.entity.UtilityReading;

@Mapper(componentModel = "spring")
public interface UtilityReadingMapper {
    @Mapping(source = "room.id", target = "roomId")
    @Mapping(source = "room.roomCode", target = "roomCode")
    @Mapping(source = "room.roomName", target = "roomName")
    UtilityReadingResponse toResponse(UtilityReading utilityReading);

    @Mapping(source = "roomId", target = "room.id")
    UtilityReading toEntity(UtilityReadingRequest request);
}

package trocare_api.mapper;

import org.mapstruct.Mapper;

import trocare_api.dto.request.RoomRequest;
import trocare_api.dto.response.RoomResponse;
import trocare_api.entity.Room;

@Mapper(componentModel = "spring")
public interface RoomMapper {
    RoomResponse toResponse(Room room);
    Room toEntity(RoomRequest request);
}


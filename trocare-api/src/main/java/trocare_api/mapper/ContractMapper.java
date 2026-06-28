package trocare_api.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import trocare_api.dto.request.ContractRequest;
import trocare_api.dto.response.ContractResponse;
import trocare_api.entity.Contract;

@Mapper(componentModel = "spring")
public interface ContractMapper {
    
    @Mapping(target = "roomId", source = "room.id")
    @Mapping(target = "roomCode", source = "room.roomCode")
    @Mapping(target = "roomName", source = "room.roomName")
    @Mapping(target = "tenantId", source = "tenant.id")
    @Mapping(target = "tenantName", source = "tenant.fullName")
    @Mapping(target = "tenantPhone", source = "tenant.phone")
    @Mapping(target = "tenantEmail", source = "tenant.email")
    @Mapping(target = "tenantIdentityNumber", source = "tenant.identityNumber")
    ContractResponse toResponse(Contract contract);

    Contract toEntity(ContractRequest request);
}

package trocare_api.mapper;

import trocare_api.dto.request.TenantRequest;
import trocare_api.dto.response.TenantResponse;
import trocare_api.entity.Tenant;
import org.mapstruct.Mapper;
import org.mapstruct.MappingTarget;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface TenantMapper {

    public Tenant toEntity(TenantRequest request);

    @Mapping(target = "userId", source = "user.id")
    public TenantResponse toResponse(Tenant tenant);

    public void updateEntity(@MappingTarget Tenant tenant, TenantRequest request);
}
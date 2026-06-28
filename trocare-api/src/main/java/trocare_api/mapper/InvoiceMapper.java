package trocare_api.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import trocare_api.dto.request.InvoiceRequest;
import trocare_api.dto.response.InvoiceResponse;
import trocare_api.entity.Invoice;

import java.math.BigDecimal;

@Mapper(componentModel = "spring")
public interface InvoiceMapper {

    @Mapping(source = "contract.id", target = "contractId")
    @Mapping(source = "contract.contractCode", target = "contractCode")

    @Mapping(source = "contract.room.id", target = "roomId")
    @Mapping(source = "contract.room.roomCode", target = "roomCode")
    @Mapping(source = "contract.room.roomName", target = "roomName")

    @Mapping(source = "contract.tenant.id", target = "tenantId")
    @Mapping(source = "contract.tenant.fullName", target = "tenantName")
    @Mapping(source = "contract.tenant.phone", target = "tenantPhone")

    @Mapping(source = "utilityReading.id", target = "utilityReadingId")

    @Mapping(target = "remainingAmount", expression = "java(calculateRemainingAmount(invoice))")
    InvoiceResponse toResponse(Invoice invoice);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "contract", ignore = true)
    @Mapping(target = "utilityReading", ignore = true)
    @Mapping(target = "electricUsage", ignore = true)
    @Mapping(target = "electricAmount", ignore = true)
    @Mapping(target = "waterUsage", ignore = true)
    @Mapping(target = "waterAmount", ignore = true)
    @Mapping(target = "amountDue", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Invoice toEntity(InvoiceRequest request);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "contract", ignore = true)
    @Mapping(target = "utilityReading", ignore = true)
    @Mapping(target = "electricUsage", ignore = true)
    @Mapping(target = "electricAmount", ignore = true)
    @Mapping(target = "waterUsage", ignore = true)
    @Mapping(target = "waterAmount", ignore = true)
    @Mapping(target = "amountDue", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(@MappingTarget Invoice invoice, InvoiceRequest request);

    default BigDecimal calculateRemainingAmount(Invoice invoice) {
        if (invoice == null || invoice.getAmountDue() == null) {
            return BigDecimal.ZERO;
        }

        BigDecimal amountPaid = invoice.getAmountPaid();

        if (amountPaid == null) {
            amountPaid = BigDecimal.ZERO;
        }

        BigDecimal remaining = invoice.getAmountDue().subtract(amountPaid);

        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO;
        }

        return remaining;
    }
}
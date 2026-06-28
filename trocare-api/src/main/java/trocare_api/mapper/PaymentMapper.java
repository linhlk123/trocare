package trocare_api.mapper;

import org.springframework.stereotype.Component;

import trocare_api.dto.response.PaymentResponse;
import trocare_api.entity.Invoice;
import trocare_api.entity.Payment;

@Component
public class PaymentMapper {

    public PaymentResponse toResponse(Payment payment) {
        if (payment == null) {
            return null;
        }

        PaymentResponse response = new PaymentResponse();

        response.setId(payment.getId());
        response.setPaymentCode(payment.getPaymentCode());

        response.setPaymentDate(payment.getPaymentDate());
        response.setAmount(payment.getAmount());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setStatus(payment.getStatus());
        response.setNote(payment.getNote());
        response.setCreatedAt(payment.getCreatedAt());
        response.setUpdatedAt(payment.getUpdatedAt());
        response.setPayosOrderCode(payment.getPayosOrderCode());
        response.setPaymentLinkId(payment.getPaymentLinkId());
        response.setCheckoutUrl(payment.getCheckoutUrl());
        response.setQrCode(payment.getQrCode());
        response.setExpiredAt(payment.getExpiredAt());

        response.setTransactionRef(payment.getTransactionRef());
        response.setQrContent(payment.getQrContent());
        response.setQrCodeUrl(payment.getQrCodeUrl());

        Invoice invoice = payment.getInvoice();

        if (invoice != null) {
            response.setInvoiceId(invoice.getId());
            response.setInvoiceCode(invoice.getInvoiceCode());

            if (invoice.getContract() != null) {
                response.setContractId(invoice.getContract().getId());
                response.setContractCode(invoice.getContract().getContractCode());

                if (invoice.getContract().getRoom() != null) {
                    response.setRoomId(invoice.getContract().getRoom().getId());
                    response.setRoomCode(invoice.getContract().getRoom().getRoomCode());
                    response.setRoomName(invoice.getContract().getRoom().getRoomName());
                }

                if (invoice.getContract().getTenant() != null) {
                    response.setTenantId(invoice.getContract().getTenant().getId());
                    response.setTenantName(invoice.getContract().getTenant().getFullName());
                    response.setTenantPhone(invoice.getContract().getTenant().getPhone());
                }
            }
        }

        return response;
    }
}
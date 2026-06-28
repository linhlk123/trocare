package trocare_api.service;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class QrPaymentService {

    @Value("${trocare.payment.bank.bin:970436}")
    private String bankBin;

    @Value("${trocare.payment.bank.account-number:0000000000}")
    private String accountNumber;

    @Value("${trocare.payment.bank.account-name:TROCARE}")
    private String accountName;

    public String generateVietQrUrl(BigDecimal amount, String content) {
        String encodedContent = encode(content);
        String encodedAccountName = encode(accountName);

        return "https://img.vietqr.io/image/"
                + bankBin
                + "-"
                + accountNumber
                + "-compact2.png"
                + "?amount=" + amount.toBigInteger()
                + "&addInfo=" + encodedContent
                + "&accountName=" + encodedAccountName;
    }

    public String generateQrContent(String paymentCode, String invoiceCode) {
        return "TROCARE " + invoiceCode + " " + paymentCode;
    }

    private String encode(String value) {
        if (value == null) {
            return "";
        }

        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }
}
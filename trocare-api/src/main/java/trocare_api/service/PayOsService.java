package trocare_api.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class PayOsService {

    @Value("${trocare.payos.client-id}")
    private String clientId;

    @Value("${trocare.payos.api-key}")
    private String apiKey;

    @Value("${trocare.payos.checksum-key}")
    private String checksumKey;

    @Value("${trocare.payos.api-url}")
    private String apiUrl;

    @Value("${trocare.payos.return-url}")
    private String returnUrl;

    @Value("${trocare.payos.cancel-url}")
    private String cancelUrl;

    @Value("${trocare.payos.expired-minutes:5}")
    private Integer expiredMinutes;

    private final RestClient restClient = RestClient.create();

    public PayOsPaymentLinkResult createPaymentLink(
            Long orderCode,
            BigDecimal amount,
            String description) {
        int amountInt = amount.toBigInteger().intValue();

        long expiredAt = Instant.now()
                .plusSeconds(expiredMinutes * 60L)
                .getEpochSecond();

        String rawSignature = "amount=" + amountInt
                + "&cancelUrl=" + cancelUrl
                + "&description=" + description
                + "&orderCode=" + orderCode
                + "&returnUrl=" + returnUrl;

        String signature = hmacSha256(rawSignature, checksumKey);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("orderCode", orderCode);
        body.put("amount", amountInt);
        body.put("description", description);
        body.put("returnUrl", returnUrl);
        body.put("cancelUrl", cancelUrl);
        body.put("expiredAt", expiredAt);
        body.put("signature", signature);

        Map<?, ?> response = restClient.post()
                .uri(apiUrl + "/v2/payment-requests")
                .header("x-client-id", clientId)
                .header("x-api-key", apiKey)
                .header("Content-Type", "application/json")
                .body(body)
                .retrieve()
                .body(Map.class);

        if (response == null) {
            throw new RuntimeException("payOS không trả response");
        }

        String code = String.valueOf(response.get("code"));

        if (!"00".equals(code)) {
            throw new RuntimeException("Tạo link payOS thất bại: " + response);
        }

        Map<?, ?> data = (Map<?, ?>) response.get("data");

        if (data == null) {
            throw new RuntimeException("payOS response thiếu data: " + response);
        }

        return new PayOsPaymentLinkResult(
                String.valueOf(data.get("paymentLinkId")),
                String.valueOf(data.get("checkoutUrl")),
                String.valueOf(data.get("qrCode")),
                String.valueOf(data.get("status")),
                expiredAt);
    }

    public boolean isValidWebhookSignature(Map<String, Object> data, String signature) {
        if (data == null || signature == null || signature.isBlank()) {
            return false;
        }

        String rawData = buildSortedQueryString(data);
        String expectedSignature = hmacSha256(rawData, checksumKey);

        return expectedSignature.equals(signature);
    }

    private String buildSortedQueryString(Map<String, Object> data) {
        return new TreeMap<>(data)
                .entrySet()
                .stream()
                .map(entry -> {
                    Object value = entry.getValue();

                    if (value == null || "null".equals(value) || "undefined".equals(value)) {
                        value = "";
                    }

                    return entry.getKey() + "=" + value;
                })
                .collect(Collectors.joining("&"));
    }

    private String hmacSha256(String data, String key) {
        try {
            Mac hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(
                    key.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256");

            hmac.init(secretKey);

            byte[] hash = hmac.doFinal(data.getBytes(StandardCharsets.UTF_8));

            StringBuilder hexString = new StringBuilder();

            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);

                if (hex.length() == 1) {
                    hexString.append('0');
                }

                hexString.append(hex);
            }

            return hexString.toString();
        } catch (Exception e) {
            throw new RuntimeException("Không thể tạo HMAC SHA256", e);
        }
    }

    public Map<?, ?> getPaymentLinkInformation(Long orderCode) {
        try {
            Map<?, ?> response = restClient.get()
                    .uri(apiUrl + "/v2/payment-requests/" + orderCode)
                    .header("x-client-id", clientId)
                    .header("x-api-key", apiKey)
                    .retrieve()
                    .body(Map.class);

            if (response == null) {
                throw new RuntimeException("payOS không trả response khi check status");
            }

            String code = String.valueOf(response.get("code"));
            if (!"00".equals(code)) {
                throw new RuntimeException("Lấy thông tin thanh toán payOS thất bại: " + response.get("desc"));
            }

            return (Map<?, ?>) response.get("data");
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi kết nối payOS để kiểm tra trạng thái: " + e.getMessage(), e);
        }
    }

    public record PayOsPaymentLinkResult(
            String paymentLinkId,
            String checkoutUrl,
            String qrCode,
            String status,
            Long expiredAt) {
    }
}
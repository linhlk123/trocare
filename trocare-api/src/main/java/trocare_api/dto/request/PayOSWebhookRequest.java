package trocare_api.dto.request;

import lombok.Getter;
import lombok.Setter;

import java.util.Map;

@Getter
@Setter
public class PayOSWebhookRequest {

    private String code;

    private String desc;

    private Boolean success;

    private Map<String, Object> data;

    private String signature;
}
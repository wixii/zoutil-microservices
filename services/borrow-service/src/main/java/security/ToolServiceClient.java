package security;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
public class ToolServiceClient {

    private final RestTemplate restTemplate = new RestTemplate();

    public Map<String, Object> getToolStatus(Long toolId) {
        try {
            String url = "http://tool-service:2022/api-tools/outil/" + toolId + "/status";
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);
            return response.getBody();
        } catch (Exception e) {
            return null;
        }
    }

    public boolean markUnavailable(Long toolId) {
        try {
            String url = "http://tool-service:2022/api-tools/outil/" + toolId + "/mark-unavailable";
            restTemplate.postForEntity(url, null, Void.class);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public boolean markAvailable(Long toolId) {
        try {
            String url = "http://tool-service:2022/api-tools/outil/" + toolId + "/mark-available";
            restTemplate.postForEntity(url, null, Void.class);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    public List<Long> getOwnerToolIds(Long ownerId) {
        try {
            String url = "http://tool-service:2022/api-tools/outil/internal/owner/" + ownerId + "/tool-ids";
            ResponseEntity<List> response = restTemplate.getForEntity(url, List.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                return Collections.emptyList();
            }

            return (List<Long>) response.getBody().stream()
                    .map(id -> Long.valueOf(id.toString()))
                    .toList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
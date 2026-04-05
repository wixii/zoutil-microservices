package security;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;

@Component
public class BorrowServiceClient {

    private final RestTemplate restTemplate = new RestTemplate();

    public List<Long> getToolIdsWithPendingRequests(Long ownerId) {
        try {
            String url = "http://borrow-service:2023/api-borrows/emprunt/proprietaire/" + ownerId + "/outils-avec-demandes";
            ResponseEntity<List> response = restTemplate.getForEntity(url, List.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                return Collections.emptyList();
            }

            return response.getBody().stream()
                    .map(id -> Long.valueOf(id.toString()))
                    .toList();
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
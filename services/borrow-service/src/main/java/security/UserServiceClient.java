package security;

import api.rest.dto.BorrowerSummaryDto;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class UserServiceClient {

    private final RestTemplate restTemplate = new RestTemplate();

    public boolean userExists(Long userId) {
        try {
            String url = "http://user-service:2021/api-users/utilisateur/" + userId;
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            return false;
        }
    }

    public BorrowerSummaryDto getUserById(Long userId) {
        try {
            String url = "http://user-service:2021/api-users/utilisateur/" + userId;
            ResponseEntity<Map> response = restTemplate.getForEntity(url, Map.class);

            if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
                return null;
            }

            Map body = response.getBody();

            Long id = body.get("id") == null ? null : Long.valueOf(body.get("id").toString());
            String pseudo = body.get("pseudo") == null ? null : body.get("pseudo").toString();
            String email = body.get("email") == null ? null : body.get("email").toString();
            String adresse = body.get("adresse") == null ? null : body.get("adresse").toString();

            return new BorrowerSummaryDto(id, pseudo, email, adresse);
        } catch (Exception e) {
            return null;
        }
    }
}
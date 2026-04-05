package security;

import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;

import java.util.logging.Logger;

@Service
public class AuthenticationService {

    private static final Logger logger = Logger.getLogger(AuthenticationService.class.getName());

    public boolean isAuthenticated(HttpSession session) {
        Object userId = session.getAttribute("userId");

        boolean result = userId != null;
        return result;
    }

    public Long getCurrentUserId(HttpSession session) {
        Long userId = (Long) session.getAttribute("userId");
        return userId;
    }

    public boolean isUserAuthorized(HttpSession session, Long resourceUserId) {
        Long currentUserId = getCurrentUserId(session);
        boolean authorized = currentUserId != null && currentUserId.equals(resourceUserId);
        return authorized;
    }
}
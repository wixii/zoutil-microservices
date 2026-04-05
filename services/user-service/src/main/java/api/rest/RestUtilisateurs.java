package api.rest;

import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import entity.Utilisateur;
import repository.UtilisateurRepository;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.logging.Logger;

@RestController
@RequestMapping("/utilisateur")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class RestUtilisateurs {

    private static final Logger logger = Logger.getLogger(RestUtilisateurs.class.getName());

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping
    public Utilisateur creationUser(@RequestParam("pPseudo") String pseudoP,
                                    @RequestParam("pEmail") String emailP,
                                    @RequestParam("pAdresse") String adresseP,
                                    @RequestParam("pMdp") String mdpP) {
        if (utilisateurRepository.findByPseudo(pseudoP).isPresent()) {
            throw new RuntimeException("Ce pseudo est déjà utilisé");
        }

        Utilisateur user = new Utilisateur(pseudoP, passwordEncoder.encode(mdpP), emailP, adresseP);
        utilisateurRepository.save(user);
        return user;
    }

    @PostMapping("/connexion")
    public ResponseEntity<?> connexionUtilisateur(
            @RequestParam("pPseudo") String pseudoP,
            @RequestParam("pMdp") String mdpP,
            HttpSession session) {

        Optional<Utilisateur> utilisateurOpt = utilisateurRepository.findByPseudo(pseudoP);

        if (utilisateurOpt.isPresent()) {
            Utilisateur utilisateur = utilisateurOpt.get();

            if (passwordEncoder.matches(mdpP, utilisateur.getMdp())) {
                session.setAttribute("userId", utilisateur.getId());

                Utilisateur utilisateurSansMotDePasse = new Utilisateur();
                utilisateurSansMotDePasse.setId(utilisateur.getId());
                utilisateurSansMotDePasse.setPseudo(utilisateur.getPseudo());
                utilisateurSansMotDePasse.setEmail(utilisateur.getEmail());
                utilisateurSansMotDePasse.setAdresse(utilisateur.getAdresse());

                return ResponseEntity.ok(utilisateurSansMotDePasse);
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body("Identifiants incorrects: mot de passe invalide");
            }
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Identifiants incorrects: utilisateur inconnu");
        }
    }

    private boolean isAuthenticated(HttpSession session) {
        return session.getAttribute("userId") != null;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getUtilisateur(@PathVariable Long userId) {
        try {
            Optional<Utilisateur> utilisateurOptional = utilisateurRepository.findById(userId);

            if (utilisateurOptional.isEmpty()) {
                logger.info("Utilisateur non trouvé avec l'ID : " + userId);
                return ResponseEntity.notFound().build();
            }

            Utilisateur utilisateur = utilisateurOptional.get();

            Map<String, Object> response = new HashMap<>();
            response.put("id", utilisateur.getId());
            response.put("pseudo", utilisateur.getPseudo());
            response.put("email", utilisateur.getEmail());
            response.put("adresse", utilisateur.getAdresse());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération de l'utilisateur : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/protege/user")
    public ResponseEntity<?> ressourceProtegee(HttpSession session) {
        if (isAuthenticated(session)) {
            return ResponseEntity.ok("Contenu protégé accessible");
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Votre session a expiré");
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUtilisateur(HttpSession session) {
        try {
            session.invalidate();
            return ResponseEntity.ok("Déconnexion réussie");
        } catch (Exception e) {
            logger.severe("Erreur lors de la déconnexion: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur: " + e.getMessage());
        }
    }

    @GetMapping("/pseudo/{pPseudo}/existe")
    public ResponseEntity<?> userExistPseudo(@PathVariable String pPseudo) {
        try {
            if (pPseudo == null || pPseudo.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(false);
            }
            Optional<Utilisateur> user = utilisateurRepository.findByPseudo(pPseudo);
            boolean exists = user.isPresent();

            return ResponseEntity.ok(exists);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(false);
        }
    }

    @GetMapping("/email/existe")
    public ResponseEntity<Boolean> userExistEmail(@RequestParam("pEmail") String pEmail) {
        try {
            if (pEmail == null || pEmail.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(false);
            }

            Optional<Utilisateur> user = utilisateurRepository.findByEmail(pEmail.trim());
            boolean exists = user.isPresent();

            return ResponseEntity.ok(exists);
        } catch (Exception e) {
            System.err.println("Error checking email '" + pEmail + "': " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(false);
        }
    }

    @PutMapping
    public ResponseEntity<?> mettreAJourUtilisateur(
            @RequestParam("pPseudo") String pseudoP,
            @RequestParam("pEmail") String emailP,
            @RequestParam("pAdresse") String adresseP,
            @RequestParam(value = "pCurrentMdp", required = false) String currentMdpP,
            @RequestParam(value = "pNewMdp", required = false) String newMdpP,
            HttpSession session) {

        try {
            if (!isAuthenticated(session)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentification requise");
            }

            Long userId = (Long) session.getAttribute("userId");

            Optional<Utilisateur> utilisateurOpt = utilisateurRepository.findById(userId);
            if (utilisateurOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Utilisateur non trouvé");
            }

            Utilisateur utilisateur = utilisateurOpt.get();

            if (pseudoP == null || pseudoP.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Le pseudo est requis");
            }
            if (emailP == null || emailP.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("L'email est requis");
            }
            if (adresseP == null || adresseP.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("L'adresse est requise");
            }

            if (!pseudoP.equals(utilisateur.getPseudo())) {
                Optional<Utilisateur> existingUserByPseudo = utilisateurRepository.findByPseudo(pseudoP);
                if (existingUserByPseudo.isPresent()) {
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("Ce pseudo est déjà utilisé");
                }
            }

            if (!emailP.equals(utilisateur.getEmail())) {
                Optional<Utilisateur> existingUserByEmail = utilisateurRepository.findByEmail(emailP);
                if (existingUserByEmail.isPresent()) {
                    return ResponseEntity.status(HttpStatus.CONFLICT).body("Cet email est déjà utilisé");
                }
            }

            if (currentMdpP != null && !currentMdpP.trim().isEmpty() &&
                    newMdpP != null && !newMdpP.trim().isEmpty()) {

                if (!passwordEncoder.matches(currentMdpP, utilisateur.getMdp())) {
                    return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Mot de passe actuel incorrect");
                }

                if (newMdpP.length() < 6) {
                    return ResponseEntity.badRequest().body("Le nouveau mot de passe doit contenir au moins 6 caractères");
                }

                utilisateur.setMdp(passwordEncoder.encode(newMdpP));
            }

            utilisateur.setPseudo(pseudoP);
            utilisateur.setEmail(emailP);
            utilisateur.setAdresse(adresseP);

            Utilisateur utilisateurMisAJour = utilisateurRepository.save(utilisateur);

            Utilisateur utilisateurSansMotDePasse = new Utilisateur();
            utilisateurSansMotDePasse.setId(utilisateurMisAJour.getId());
            utilisateurSansMotDePasse.setPseudo(utilisateurMisAJour.getPseudo());
            utilisateurSansMotDePasse.setEmail(utilisateurMisAJour.getEmail());
            utilisateurSansMotDePasse.setAdresse(utilisateurMisAJour.getAdresse());

            return ResponseEntity.ok(utilisateurSansMotDePasse);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erreur serveur lors de la mise à jour");
        }
    }

    @GetMapping("/session/status")
    public ResponseEntity<?> verifierStatutSession(HttpSession session) {
        try {
            if (isAuthenticated(session)) {
                Long userId = (Long) session.getAttribute("userId");
                Optional<Utilisateur> utilisateurOpt = utilisateurRepository.findById(userId);

                if (utilisateurOpt.isPresent()) {
                    Utilisateur utilisateur = utilisateurOpt.get();

                    Utilisateur utilisateurSansMotDePasse = new Utilisateur();
                    utilisateurSansMotDePasse.setId(utilisateur.getId());
                    utilisateurSansMotDePasse.setPseudo(utilisateur.getPseudo());
                    utilisateurSansMotDePasse.setEmail(utilisateur.getEmail());
                    utilisateurSansMotDePasse.setAdresse(utilisateur.getAdresse());

                    return ResponseEntity.ok(utilisateurSansMotDePasse);
                }
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Session non valide");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur serveur");
        }
    }
}
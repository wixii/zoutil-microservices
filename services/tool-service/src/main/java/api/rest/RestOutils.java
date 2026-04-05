package api.rest;

import entity.Outils;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import repository.OutilsRepository;
import security.AuthenticationService;
import security.BorrowServiceClient;
import security.UserServiceClient;

import java.io.IOException;
import java.util.*;
import java.util.logging.Logger;

@RestController
@RequestMapping("/outil")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class RestOutils {

    private static final Logger logger = Logger.getLogger(RestOutils.class.getName());

    @Autowired
    private OutilsRepository outilsRepository;

    @Autowired
    private UserServiceClient userServiceClient;

    @Autowired
    private BorrowServiceClient borrowServiceClient;

    @Autowired
    private AuthenticationService authService;

    @PostMapping
    public ResponseEntity<Outils> creerOutil(
            @RequestParam("pNom") String nom,
            @RequestParam("pDesc") String description,
            @RequestParam(value = "pImage", required = false) MultipartFile imageFile,
            @RequestParam("pUserId") Long utilisateurId) {

        try {
            if (!userServiceClient.userExists(utilisateurId)) {
                return ResponseEntity.badRequest().build();
            }

            String imageBase64 = null;
            if (imageFile != null && !imageFile.isEmpty()) {
                byte[] imageBytes = imageFile.getBytes();
                imageBase64 = Base64.getEncoder().encodeToString(imageBytes);
            }

            Outils outil = new Outils(nom, description, utilisateurId);
            if (imageBase64 != null) {
                outil.setImage(imageBase64);
            }

            Outils savedOutil = outilsRepository.save(outil);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedOutil);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (Exception e) {
            logger.severe("Erreur creerOutil: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<Optional<Outils>>> outilsUser(@PathVariable Long utilisateurId) {
        try {
            if (!userServiceClient.userExists(utilisateurId)) {
                return ResponseEntity.notFound().build();
            }

            List<Optional<Outils>> outils = outilsRepository.findByOwnerIdAndSupprimer(utilisateurId, false);
            return ResponseEntity.ok(outils);

        } catch (Exception e) {
            logger.severe("Erreur dans outilsUser: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/internal/owner/{ownerId}/tool-ids")
    public ResponseEntity<List<Long>> getToolIdsByOwner(@PathVariable Long ownerId) {
        try {
            List<Long> toolIds = outilsRepository.findIdsByOwnerIdAndSupprimerFalse(ownerId);
            return ResponseEntity.ok(toolIds);
        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération des IDs d'outils du propriétaire: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping
    public List<Optional<Outils>> outilsAll() {
        try {
            return outilsRepository.findBySupprimer(false);
        } catch (Exception e) {
            logger.severe("Erreur outilsAll: " + e.getMessage());
            return List.of();
        }
    }

    @GetMapping("/recherche")
    public List<Outils> rechercherOutils(@RequestParam("keyword") String keyword) {
        try {
            if (keyword == null || keyword.trim().isEmpty()) {
                return outilsRepository.findBySupprimer(false)
                        .stream()
                        .filter(Optional::isPresent)
                        .map(Optional::get)
                        .toList();
            }

            List<Outils> outils = outilsRepository.findByKeyword(keyword.trim());
            logger.info("Recherche effectuée pour: " + keyword + ", résultats: " + outils.size());
            return outils;
        } catch (Exception e) {
            logger.severe("Erreur lors de la recherche: " + e.getMessage());
            return List.of();
        }
    }

    @GetMapping("/utilisateur/{utilisateurId}/nombre")
    public ResponseEntity<Integer> nbOutilsUser(@PathVariable Long utilisateurId) {
        try {
            if (!userServiceClient.userExists(utilisateurId)) {
                return ResponseEntity.notFound().build();
            }

            List<Optional<Outils>> outils = outilsRepository.findByOwnerIdAndSupprimer(utilisateurId, false);
            return ResponseEntity.ok(outils.size());

        } catch (Exception e) {
            logger.severe("Erreur lors du comptage des outils: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Outils> modifierOutil(
            @PathVariable Long id,
            @RequestBody Outils outilModifie) {

        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);

            if (outilOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Outils outilExistant = outilOptional.get();

            if (outilExistant.getSupprimer() != null && outilExistant.getSupprimer()) {
                return ResponseEntity.notFound().build();
            }

            if (outilModifie.getNom() != null && !outilModifie.getNom().trim().isEmpty()) {
                outilExistant.setNom(outilModifie.getNom().trim());
            }

            if (outilModifie.getDescription() != null) {
                outilExistant.setDescription(outilModifie.getDescription().trim());
            }

            if (outilModifie.getImage() != null) {
                outilExistant.setImage(outilModifie.getImage());
            }

            Outils outilSauvegarde = outilsRepository.save(outilExistant);
            return ResponseEntity.ok(outilSauvegarde);

        } catch (Exception e) {
            logger.severe("Erreur lors de la modification de l'outil: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Outils> getOutilById(@PathVariable Long id) {
        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);

            if (outilOptional.isPresent()) {
                Outils outil = outilOptional.get();

                if (outil.getSupprimer() != null && outil.getSupprimer()) {
                    return ResponseEntity.notFound().build();
                }

                return ResponseEntity.ok(outil);
            } else {
                return ResponseEntity.notFound().build();
            }

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération de l'outil: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> supprimerOutil(@PathVariable Long id) {
        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);

            if (outilOptional.isEmpty()) {
                Map<String, String> response = new HashMap<>();
                response.put("error", "Outil non trouvé");
                return ResponseEntity.status(404).body(response);
            }

            Outils outil = outilOptional.get();

            if (outil.getSupprimer() != null && outil.getSupprimer()) {
                Map<String, String> response = new HashMap<>();
                response.put("error", "Outil déjà supprimé");
                return ResponseEntity.status(400).body(response);
            }

            outil.setSupprimer(true);
            outil.setDisponible(false);
            outilsRepository.save(outil);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Outil supprimé avec succès");
            response.put("id", id.toString());
            response.put("nom", outil.getNom());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erreur interne du serveur");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @GetMapping("/{id}/owner/{userId}")
    public ResponseEntity<Map<String, Boolean>> verifierProprietaire(
            @PathVariable Long id,
            @PathVariable Long userId) {

        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);
            Map<String, Boolean> response = new HashMap<>();

            if (outilOptional.isPresent()) {
                Outils outil = outilOptional.get();
                boolean isOwner = outil.getOwnerId() != null && outil.getOwnerId().equals(userId);
                response.put("isOwner", isOwner);
            } else {
                response.put("isOwner", false);
            }

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.severe("Erreur lors de la vérification du propriétaire: " + e.getMessage());
            Map<String, Boolean> errorResponse = new HashMap<>();
            errorResponse.put("isOwner", false);
            return ResponseEntity.status(500).body(errorResponse);
        }
    }

    @GetMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> getOutilStatus(@PathVariable Long id) {
        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);

            Map<String, Object> response = new HashMap<>();
            response.put("id", id);

            if (outilOptional.isEmpty()) {
                response.put("exists", false);
                return ResponseEntity.ok(response);
            }

            Outils outil = outilOptional.get();
            response.put("exists", true);
            response.put("available", Boolean.TRUE.equals(outil.getDisponible()));
            response.put("deleted", Boolean.TRUE.equals(outil.getSupprimer()));
            response.put("ownerId", outil.getOwnerId());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.severe("Erreur getOutilStatus: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{id}/mark-unavailable")
    public ResponseEntity<?> markUnavailable(@PathVariable Long id) {
        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);
            if (outilOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Outils outil = outilOptional.get();
            outil.setDisponible(false);
            outilsRepository.save(outil);

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur serveur");
        }
    }

    @PostMapping("/{id}/mark-available")
    public ResponseEntity<?> markAvailable(@PathVariable Long id) {
        try {
            Optional<Outils> outilOptional = outilsRepository.findById(id);
            if (outilOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Outils outil = outilOptional.get();
            outil.setDisponible(true);
            outilsRepository.save(outil);

            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur serveur");
        }
    }

    @GetMapping("/utilisateur/{userId}/statut/{statut}")
    public ResponseEntity<List<Outils>> getOutilsByStatut(
            @PathVariable Long userId,
            @PathVariable String statut) {

        try {
            if (!"EN_ATTENTE".equalsIgnoreCase(statut)) {
                return ResponseEntity.badRequest().build();
            }

            List<Long> toolIds = borrowServiceClient.getToolIdsWithPendingRequests(userId);

            if (toolIds.isEmpty()) {
                return ResponseEntity.ok(Collections.emptyList());
            }

            List<Outils> outils = outilsRepository.findByIdInAndSupprimerFalse(toolIds);

            return ResponseEntity.ok(outils);

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération des outils avec demandes en attente: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
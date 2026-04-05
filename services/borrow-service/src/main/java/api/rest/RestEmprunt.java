package api.rest;

import api.rest.dto.BorrowerSummaryDto;
import api.rest.dto.EmpruntDetailsDto;
import entity.Emprunt;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import repository.EmpruntRepository;
import repository.StatutEmprunt;
import security.ToolServiceClient;
import security.UserServiceClient;

import java.text.SimpleDateFormat;
import java.util.*;
import java.util.logging.Logger;

@RestController
@RequestMapping("/emprunt")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "true")
public class RestEmprunt {

    private static final Logger logger = Logger.getLogger(RestEmprunt.class.getName());

    @Autowired
    private EmpruntRepository empruntRepository;

    @Autowired
    private UserServiceClient userServiceClient;

    @Autowired
    private ToolServiceClient toolServiceClient;

    private EmpruntDetailsDto toDetailsDto(Emprunt e) {
        EmpruntDetailsDto dto = new EmpruntDetailsDto();
        dto.setId(e.getId());
        dto.setToolId(e.getToolId());
        dto.setBorrowerId(e.getBorrowerId());
        dto.setDateDemandeEmprunt(e.getDateDemandeEmprunt());
        dto.setDateValidation(e.getDateValidation());
        dto.setDateRetour(e.getDateRetour());
        dto.setRaisonRefus(e.getRaisonRefus());
        dto.setStatut(e.getStatut());

        BorrowerSummaryDto borrower = userServiceClient.getUserById(e.getBorrowerId());
        dto.setEmprunteur(borrower);

        return dto;
    }

    @PostMapping
    public ResponseEntity<Emprunt> creerEmprunt(
            @RequestParam("pOutilId") Long outilId,
            @RequestParam("pUserId") Long userId,
            @RequestParam("pDateRetour") String dateRetourStr) {

        try {
            if (!userServiceClient.userExists(userId)) {
                return ResponseEntity.badRequest().build();
            }

            Map<String, Object> toolStatus = toolServiceClient.getToolStatus(outilId);
            if (toolStatus == null || !Boolean.TRUE.equals(toolStatus.get("exists"))) {
                return ResponseEntity.badRequest().build();
            }

            Boolean available = (Boolean) toolStatus.getOrDefault("available", false);
            Boolean deleted = (Boolean) toolStatus.getOrDefault("deleted", false);

            if (Boolean.FALSE.equals(available) || Boolean.TRUE.equals(deleted)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).build();
            }

            Optional<Emprunt> existing = empruntRepository
                    .findByBorrowerIdAndToolIdAndStatut(userId, outilId, StatutEmprunt.EN_ATTENTE);

            if (existing.isPresent()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body(existing.get());
            }

            SimpleDateFormat formatter = new SimpleDateFormat("dd/MM/yyyy");
            Date dateRetour = formatter.parse(dateRetourStr);

            Emprunt emprunt = new Emprunt(outilId, userId, dateRetour);
            Emprunt saved = empruntRepository.save(emprunt);

            return ResponseEntity.status(HttpStatus.CREATED).body(saved);

        } catch (Exception e) {
            logger.severe("Problème lors de la création de l'emprunt : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/emprunter")
    public ResponseEntity<Boolean> outilEmprunteUser(
            @RequestParam("pUserId") Long userId,
            @RequestParam("pOutilId") Long outilId) {
        try {
            if (!userServiceClient.userExists(userId)) {
                return ResponseEntity.ok(false);
            }

            Map<String, Object> toolStatus = toolServiceClient.getToolStatus(outilId);
            if (toolStatus == null || !Boolean.TRUE.equals(toolStatus.get("exists"))) {
                return ResponseEntity.ok(false);
            }

            Optional<Emprunt> emprunt = empruntRepository
                    .findByBorrowerIdAndToolIdAndStatut(userId, outilId, StatutEmprunt.EN_ATTENTE);

            return ResponseEntity.ok(emprunt.isPresent());

        } catch (Exception e) {
            logger.severe("Erreur lors de la vérification : " + e.getMessage());
            return ResponseEntity.ok(false);
        }
    }

    @GetMapping("/outil/{outilId}/date-emprunt")
    public ResponseEntity<Emprunt> dateEmpruntOutil(@PathVariable Long outilId) {
        try {
            Optional<Emprunt> emprunt = empruntRepository.findFirstByToolIdAndStatut(outilId, StatutEmprunt.EN_COURS);
            return emprunt.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération de l'emprunt en cours : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/outil/{outilId}/date-emprunt-full")
    public ResponseEntity<EmpruntDetailsDto> dateEmpruntOutilFull(@PathVariable Long outilId) {
        try {
            Optional<Emprunt> emprunt = empruntRepository.findFirstByToolIdAndStatut(outilId, StatutEmprunt.EN_COURS);

            if (emprunt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            return ResponseEntity.ok(toDetailsDto(emprunt.get()));

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération détaillée : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/outil/{outilId}/en-attente-full")
    public ResponseEntity<List<EmpruntDetailsDto>> empruntsEnAttenteParOutil(@PathVariable Long outilId) {
        try {
            Map<String, Object> toolStatus = toolServiceClient.getToolStatus(outilId);
            if (toolStatus == null || !Boolean.TRUE.equals(toolStatus.get("exists"))) {
                return ResponseEntity.notFound().build();
            }

            List<Emprunt> emprunts = empruntRepository.findByToolIdAndStatut(outilId, StatutEmprunt.EN_ATTENTE);
            List<EmpruntDetailsDto> result = emprunts.stream().map(this::toDetailsDto).toList();

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération des demandes en attente : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/utilisateur/{userId}/en-attente")
    public ResponseEntity<List<Emprunt>> empruntEnAttenteUtilisateur(@PathVariable Long userId) {
        try {
            if (!userServiceClient.userExists(userId)) {
                return ResponseEntity.notFound().build();
            }

            List<Emprunt> emprunts = empruntRepository.findByBorrowerIdAndStatut(userId, StatutEmprunt.EN_ATTENTE);
            return ResponseEntity.ok(emprunts);

        } catch (Exception e) {
            logger.severe("Erreur emprunts en attente : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/utilisateur/{userId}/en-cours")
    public ResponseEntity<List<Emprunt>> empruntEnCoursUtilisateur(@PathVariable Long userId) {
        try {
            if (!userServiceClient.userExists(userId)) {
                return ResponseEntity.notFound().build();
            }

            List<Emprunt> emprunts = empruntRepository.findByBorrowerIdAndStatut(userId, StatutEmprunt.EN_COURS);
            return ResponseEntity.ok(emprunts);

        } catch (Exception e) {
            logger.severe("Erreur emprunts en cours : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{empruntId}/refus")
    public ResponseEntity<Emprunt> setRefus(
            @PathVariable Long empruntId,
            @RequestParam("pTexteRefus") String texteRefus) {
        try {
            Optional<Emprunt> empruntOptional = empruntRepository.findById(empruntId);

            if (empruntOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Emprunt emprunt = empruntOptional.get();
            emprunt.setRaisonRefus(texteRefus);
            emprunt.setStatut(StatutEmprunt.REFUS);

            Emprunt saved = empruntRepository.save(emprunt);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            logger.severe("Erreur lors du refus de l'emprunt : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{empruntId}/accepter")
    public ResponseEntity<?> setAccepter(@PathVariable Long empruntId) {
        try {
            Optional<Emprunt> empruntOptional = empruntRepository.findById(empruntId);

            if (empruntOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Emprunt emprunt = empruntOptional.get();

            Map<String, Object> toolStatus = toolServiceClient.getToolStatus(emprunt.getToolId());
            if (toolStatus == null || !Boolean.TRUE.equals(toolStatus.get("exists"))) {
                return ResponseEntity.badRequest().body("Outil introuvable");
            }

            Boolean available = (Boolean) toolStatus.getOrDefault("available", false);
            if (Boolean.FALSE.equals(available)) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("Outil indisponible");
            }

            List<Emprunt> autresEmpruntsEnAttente =
                    empruntRepository.findByToolIdAndStatut(emprunt.getToolId(), StatutEmprunt.EN_ATTENTE);

            for (Emprunt autre : autresEmpruntsEnAttente) {
                if (!autre.getId().equals(empruntId)) {
                    autre.setRaisonRefus("Une autre demande a été acceptée. Veuillez refaire votre demande ultérieurement.");
                    autre.setStatut(StatutEmprunt.REFUS);
                    empruntRepository.save(autre);
                }
            }

            emprunt.setStatut(StatutEmprunt.EN_COURS);
            emprunt.setDateValidation(new Date());
            empruntRepository.save(emprunt);

            toolServiceClient.markUnavailable(emprunt.getToolId());

            return ResponseEntity.ok(emprunt);

        } catch (Exception e) {
            logger.severe("Erreur lors de l'acceptation de l'emprunt : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur serveur");
        }
    }

    @PostMapping("/finaliser/{empruntId}")
    public ResponseEntity<String> finaliserEmprunt(@PathVariable Long empruntId) {
        try {
            Optional<Emprunt> empruntOptional = empruntRepository.findById(empruntId);

            if (empruntOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            Emprunt emprunt = empruntOptional.get();

            if (emprunt.getStatut() != StatutEmprunt.EN_COURS) {
                return ResponseEntity.badRequest().body("L'emprunt n'est pas en cours");
            }

            emprunt.setStatut(StatutEmprunt.FINIS);
            emprunt.setDateRetour(new Date());
            empruntRepository.save(emprunt);

            toolServiceClient.markAvailable(emprunt.getToolId());

            return ResponseEntity.ok("Emprunt finalisé avec succès");

        } catch (Exception e) {
            logger.severe("Erreur lors de la finalisation de l'emprunt : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Erreur interne du serveur");
        }
    }

    @GetMapping("/proprietaire/{ownerId}/outils-avec-demandes")
    public ResponseEntity<List<Long>> outilsAvecDemandesEnAttentePourProprietaire(@PathVariable Long ownerId) {
        try {
            List<Long> toolIds = toolServiceClient.getOwnerToolIds(ownerId);

            if (toolIds == null || toolIds.isEmpty()) {
                return ResponseEntity.ok(Collections.emptyList());
            }

            List<Long> toolIdsAvecDemandes = empruntRepository.findDistinctToolIdsByToolIdInAndStatut(
                    toolIds,
                    StatutEmprunt.EN_ATTENTE
            );

            return ResponseEntity.ok(toolIdsAvecDemandes);

        } catch (Exception e) {
            logger.severe("Erreur lors de la récupération des outils avec demandes : " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
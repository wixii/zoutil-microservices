package repository;

import entity.Outils;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface OutilsRepository extends JpaRepository<Outils, Long> {
    Optional<Outils> findById(Long id);
    List<Optional<Outils>> findByOwnerIdAndSupprimer(Long ownerId, Boolean supp);
    List<Optional<Outils>> findBySupprimer(Boolean supprimer);
    List<Outils> findByIdInAndSupprimerFalse(List<Long> ids);

    @Query("SELECT o.id FROM Outils o WHERE o.ownerId = :ownerId AND o.supprimer = false")
    List<Long> findIdsByOwnerIdAndSupprimerFalse(@Param("ownerId") Long ownerId);

    @Query("SELECT o FROM Outils o WHERE o.supprimer = false AND " +
            "(LOWER(o.nom) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(o.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY o.nom")
    List<Outils> findByKeyword(@Param("keyword") String keyword);
}
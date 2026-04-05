package repository;

import entity.Emprunt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmpruntRepository extends JpaRepository<Emprunt, Long> {

    Optional<Emprunt> findById(Long id);

    List<Emprunt> findByBorrowerIdAndStatut(Long borrowerId, StatutEmprunt statut);

    Optional<Emprunt> findByBorrowerIdAndToolIdAndStatut(Long borrowerId, Long toolId, StatutEmprunt statut);

    Optional<Emprunt> findFirstByToolIdAndStatut(Long toolId, StatutEmprunt statut);

    List<Emprunt> findByToolIdAndStatut(Long toolId, StatutEmprunt statut);

    @Query("SELECT DISTINCT e.toolId FROM Emprunt e WHERE e.toolId IN :toolIds AND e.statut = :statut")
    List<Long> findDistinctToolIdsByToolIdInAndStatut(@Param("toolIds") List<Long> toolIds,
                                                      @Param("statut") StatutEmprunt statut);
}
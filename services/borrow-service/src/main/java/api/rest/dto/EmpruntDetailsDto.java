package api.rest.dto;

import repository.StatutEmprunt;

import java.util.Date;

public class EmpruntDetailsDto {
    private Long id;
    private Long toolId;
    private Long borrowerId;
    private Date dateDemandeEmprunt;
    private Date dateValidation;
    private Date dateRetour;
    private String raisonRefus;
    private StatutEmprunt statut;
    private BorrowerSummaryDto emprunteur;

    public EmpruntDetailsDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getToolId() {
        return toolId;
    }

    public void setToolId(Long toolId) {
        this.toolId = toolId;
    }

    public Long getBorrowerId() {
        return borrowerId;
    }

    public void setBorrowerId(Long borrowerId) {
        this.borrowerId = borrowerId;
    }

    public Date getDateDemandeEmprunt() {
        return dateDemandeEmprunt;
    }

    public void setDateDemandeEmprunt(Date dateDemandeEmprunt) {
        this.dateDemandeEmprunt = dateDemandeEmprunt;
    }

    public Date getDateValidation() {
        return dateValidation;
    }

    public void setDateValidation(Date dateValidation) {
        this.dateValidation = dateValidation;
    }

    public Date getDateRetour() {
        return dateRetour;
    }

    public void setDateRetour(Date dateRetour) {
        this.dateRetour = dateRetour;
    }

    public String getRaisonRefus() {
        return raisonRefus;
    }

    public void setRaisonRefus(String raisonRefus) {
        this.raisonRefus = raisonRefus;
    }

    public StatutEmprunt getStatut() {
        return statut;
    }

    public void setStatut(StatutEmprunt statut) {
        this.statut = statut;
    }

    public BorrowerSummaryDto getEmprunteur() {
        return emprunteur;
    }

    public void setEmprunteur(BorrowerSummaryDto emprunteur) {
        this.emprunteur = emprunteur;
    }
}
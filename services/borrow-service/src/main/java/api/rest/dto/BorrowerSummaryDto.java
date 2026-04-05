package api.rest.dto;

public class BorrowerSummaryDto {
    private Long id;
    private String pseudo;
    private String email;
    private String adresse;

    public BorrowerSummaryDto() {
    }

    public BorrowerSummaryDto(Long id, String pseudo, String email, String adresse) {
        this.id = id;
        this.pseudo = pseudo;
        this.email = email;
        this.adresse = adresse;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPseudo() {
        return pseudo;
    }

    public void setPseudo(String pseudo) {
        this.pseudo = pseudo;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }
}
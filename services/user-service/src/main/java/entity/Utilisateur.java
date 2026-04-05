package entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "utilisateurs")
public class Utilisateur {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String pseudo;
    private String mdp;
    private String email;
    private String adresse;
    
    public Utilisateur() {
    }
    
    public Utilisateur(String username, String password, String mail, String adr) {
        this.pseudo = username;
        this.mdp = password;
        this.email = mail;
        this.adresse = adr;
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
    
    public void setPseudo(String username) {
        this.pseudo = username;
    }
    
    public String getMdp() {
        return mdp;
    }
    
    public void setMdp(String password) {
        this.mdp = password;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String role) {
        this.email = role;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

}
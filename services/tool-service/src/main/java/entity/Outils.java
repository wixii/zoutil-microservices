package entity;

import jakarta.persistence.*;

@Entity
@Table(name = "outils")
public class Outils {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nom;
    private String description;
    private String utilite;
    private Boolean disponible;
    private Boolean supprimer;
    private Long ownerId;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String image;

    public Outils() {
    }

    public Outils(String nomOutil, String descOutil, Long ownerId) {
        this.nom = nomOutil;
        this.description = descOutil;
        this.disponible = true;
        this.supprimer = false;
        this.ownerId = ownerId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getUtilite() {
        return utilite;
    }

    public void setUtilite(String utilite) {
        this.utilite = utilite;
    }

    public Boolean getDisponible() {
        return disponible;
    }

    public void setDisponible(Boolean disponible) {
        this.disponible = disponible;
    }

    public Boolean getSupprimer() {
        return supprimer;
    }

    public void setSupprimer(Boolean supprimer) {
        this.supprimer = supprimer;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String imageBase) {
        this.image = imageBase;
    }
}
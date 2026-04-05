package repository;

public enum StatutEmprunt {
    EN_ATTENTE(0L, "En attente"),
    EN_COURS(1L, "En cours"),
    FINIS(2L, "Finis"),
    REFUS(3L, "Refus"),
    VALIDE(4L, "Valide");

    private final Long id;
    private final String libelle;

    StatutEmprunt(Long id, String libelle) {
        this.id = id;
        this.libelle = libelle;
    }

    public Long getId() {
        return id;
    }

    public String getLibelle() {
        return libelle;
    }

    public static StatutEmprunt fromId(Long id) {
        for (StatutEmprunt statut : StatutEmprunt.values()) {
            if (statut.getId().equals(id)) {
                return statut;
            }
        }
        throw new IllegalArgumentException("Aucun statut trouvé pour l'ID : " + id);
    }

    public static StatutEmprunt fromLibelle(String libelle) {
        for (StatutEmprunt statut : StatutEmprunt.values()) {
            if (statut.getLibelle().equalsIgnoreCase(libelle)) {
                return statut;
            }
        }
        throw new IllegalArgumentException("Aucun statut trouvé pour le libellé : " + libelle);
    }

    @Override
    public String toString() {
        return this.libelle;
    }
}
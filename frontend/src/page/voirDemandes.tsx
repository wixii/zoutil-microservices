import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, MapPinHouse, User, Check, X } from "lucide-react";

import "../css/enSavoirPlus.css";
import "../css/voirDemandes.css";
import MenuPrincipal from "../compoments/menuPrincipal";
import { API_ENDPOINTS } from "../config/api";

interface Utilisateur {
    id: number;
    pseudo: string;
    email: string;
    adresse: string;
}

interface Tool {
    id: number;
    nom: string;
    description?: string;
    image?: string;
    disponible: boolean;
    ownerId?: number;
}

interface EmpruntData {
    id: number;
    toolId: number;
    borrowerId: number;
    dateDemandeEmprunt: string;
    dateValidation?: string;
    dateRetour: string;
    raisonRefus?: string;
    statut: string;
    emprunteur?: Utilisateur | null;
}

interface LocationState {
    tool?: Tool;
}

function VoirDemandes() {
    const router = useNavigate();
    const { toolId } = useParams<{ toolId: string }>();
    const location = useLocation() as { state: LocationState };

    const [currentTool, setCurrentTool] = useState<Tool | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [demandesEnAttente, setDemandesEnAttente] = useState<EmpruntData[]>([]);
    const [loadingDemandes, setLoadingDemandes] = useState<boolean>(false);

    const [showPopupRefus, setShowPopupRefus] = useState<boolean>(false);
    const [empruntRefus, setEmpruntRefus] = useState<EmpruntData | null>(null);
    const [raisonRefus, setRaisonRefus] = useState<string>("");

    useEffect(() => {
        if (location.state && location.state.tool) {
            setCurrentTool(location.state.tool);
            setLoading(false);
        } else if (toolId) {
            fetchToolById(toolId);
        } else {
            setLoading(false);
        }
    }, [toolId, location.state]);

    useEffect(() => {
        if (currentTool && currentTool.id) {
            fetchDemandesEnAttente(currentTool.id);
        }
    }, [currentTool]);

    const fetchToolById = async (id: string): Promise<void> => {
        try {
            const response = await fetch(`${API_ENDPOINTS.tools}/outil/${id}`, {
                credentials: "include",
            });

            if (response.ok) {
                const tool: Tool = await response.json();
                setCurrentTool(tool);
            } else {
                console.error("Outil non trouvé");
            }
        } catch (error) {
            console.error("Erreur lors de la récupération de l'outil:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDemandesEnAttente = async (outilId: number): Promise<void> => {
        setLoadingDemandes(true);
        try {
            const response = await fetch(
                `${API_ENDPOINTS.borrows}/emprunt/outil/${outilId}/en-attente-full`,
                {
                    credentials: "include",
                }
            );

            if (response.ok) {
                const data: EmpruntData[] = await response.json();
                setDemandesEnAttente(data);
            } else {
                const errorText = await response.text();
                console.error("Erreur lors de la récupération des demandes:", errorText);
                setDemandesEnAttente([]);
            }
        } catch (error) {
            console.error("Erreur réseau:", error);
            setDemandesEnAttente([]);
        } finally {
            setLoadingDemandes(false);
        }
    };

    const getImageUrl = (imageData: string): string | null => {
        if (!imageData) return null;

        if (imageData.startsWith("http") || imageData.startsWith("/assets")) {
            return imageData;
        }

        if (imageData.startsWith("/9j/")) {
            return `data:image/jpeg;base64,${imageData}`;
        }

        if (imageData.startsWith("data:image")) {
            return imageData;
        }

        try {
            return `data:image/jpeg;base64,${imageData}`;
        } catch (e) {
            console.error("Erreur de traitement d'image:", e);
            return null;
        }
    };

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
        });
    };

    const closeEmpruntPopup = (): void => {
        setShowPopupRefus(false);
        setEmpruntRefus(null);
        setRaisonRefus("");
    };

    const accepterDemande = async (empruntId: number): Promise<void> => {
        try {
            const response = await fetch(`${API_ENDPOINTS.borrows}/emprunt/${empruntId}/accepter`, {
                method: "POST",
                credentials: "include",
            });

            if (response.ok) {
                if (currentTool) {
                    fetchDemandesEnAttente(currentTool.id);
                }
            } else {
                console.error("Erreur lors de l'acceptation");
            }
        } catch (error) {
            console.error("Erreur réseau:", error);
        }
    };

    const refuserDemande = async (demande: EmpruntData): Promise<void> => {
        setShowPopupRefus(true);
        setEmpruntRefus(demande);
    };

    const confirmerRefus = async () => {
        if (!empruntRefus) return;

        try {
            const url = `${API_ENDPOINTS.borrows}/emprunt/${empruntRefus.id}/refus`;

            const params = new URLSearchParams();
            params.append("pTexteRefus", raisonRefus || "");

            const response = await fetch(url, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: params,
            });

            if (response.ok) {
                await response.json();
                closeEmpruntPopup();

                if (currentTool) {
                    fetchDemandesEnAttente(currentTool.id);
                }
            } else {
                const errorText = await response.text();
                console.error("Erreur lors du refus:", errorText);
            }
        } catch (error) {
            console.error("Erreur réseau lors du refus:", error);
        }
    };

    const goAccueilPreter = () => {
        sessionStorage.setItem("scrollToPretOutil", "true");
        router("/");
    };

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="voir-demande-outils">
            <MenuPrincipal />

            <div className="body">
                <div className="retour" onClick={goAccueilPreter}>
                    <ArrowLeft size={25} style={{ fontWeight: "bold" }} />
                    <p>Retour à Mes Prêts</p>
                </div>

                <p className="titre-demande">Demande(s) d'emprunt en attente</p>

                <div className="tool-card-demande">
                    <div className="tool-card-image">
                        {currentTool?.image && (
                            <div>
                                <img
                                    src={getImageUrl(currentTool.image) || ""}
                                    alt={currentTool.nom}
                                    style={{ width: "200px", height: "235px", borderRadius: "25px" }}
                                />
                            </div>
                        )}
                    </div>
                    <div className="tool-card-texte">
                        <p className="tool-card-titre">{currentTool?.nom}</p>
                        <p className="tool-card-sous-titre">{currentTool?.description}</p>
                    </div>
                </div>

                <div className="demande-outils-courant">
                    <p className="titre-demande-recu">
                        {demandesEnAttente.length} demande{demandesEnAttente.length > 1 ? "s" : ""} reçue
                        {demandesEnAttente.length > 1 ? "s" : ""}
                    </p>

                    {loadingDemandes ? (
                        <div className="loading-demandes">
                            <p>Chargement des demandes...</p>
                        </div>
                    ) : demandesEnAttente.length === 0 ? (
                        <div className="no-demandes">
                            <p>Aucune demande en attente pour cet outil</p>
                        </div>
                    ) : (
                        <div className="demandes-list">
                            {demandesEnAttente.map((demande) => (
                                <div key={demande.id} className="demande-card">
                                    <div className="demande-header">
                                        <div className="emprunteur-info">
                                            <User size={20} className="user-icon" />
                                            <div>
                                                <p className="emprunteur-pseudo">{demande.emprunteur?.pseudo}</p>
                                                <p className="emprunteur-email">{demande.emprunteur?.email}</p>
                                            </div>
                                        </div>
                                        <div className="demande-date">
                                            <Clock size={16} />
                                            <span>Demandé le {formatDate(demande.dateDemandeEmprunt)}</span>
                                        </div>
                                    </div>

                                    <div className="demande-details">
                                        <div className="adresse-info">
                                            <MapPinHouse size={16} />
                                            <span>{demande.emprunteur?.adresse}</span>
                                        </div>
                                        <div className="date-retour-info">
                                            <Calendar size={16} />
                                            <span>Retour prévu le {formatDate(demande.dateRetour)}</span>
                                        </div>
                                    </div>

                                    <div className="demande-actions">
                                        <button
                                            className="btn-refuser"
                                            onClick={() => refuserDemande(demande)}
                                        >
                                            <X size={16} />
                                            Refuser
                                        </button>
                                        <button
                                            className="btn-accepter"
                                            onClick={() => accepterDemande(demande.id)}
                                        >
                                            <Check size={16} />
                                            Accepter
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {showPopupRefus && (
                    <div className="popup-overlay" onClick={closeEmpruntPopup}>
                        <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                            <div className="popup-header">
                                <h2>Refuser la demande</h2>
                                <button className="close-btn" onClick={closeEmpruntPopup}>
                                    ×
                                </button>
                            </div>

                            <div className="popup-body">
                                <div className="emprunteur-summary">
                                    <p><strong>Emprunteur:</strong> {empruntRefus?.emprunteur?.pseudo}</p>
                                    <p><strong>Adresse:</strong> {empruntRefus?.emprunteur?.adresse}</p>
                                    <p>
                                        <strong>Date de retour prévue:</strong>{" "}
                                        {empruntRefus ? formatDate(empruntRefus.dateRetour) : ""}
                                    </p>
                                </div>

                                <div className="raison-input-section">
                                    <label htmlFor="raisonRefus">Indiquez une raison (optionnel) :</label>
                                    <textarea
                                        id="raisonRefus"
                                        value={raisonRefus}
                                        onChange={(e) => setRaisonRefus(e.target.value)}
                                        placeholder="Expliquez pourquoi vous refusez cette demande..."
                                        className="raison-textarea"
                                        rows={2}
                                        maxLength={100}
                                    />
                                    <div className="character-count">{raisonRefus.length}/100 caractères</div>
                                </div>
                            </div>

                            <div className="popup-footer">
                                <button className="btn-cancel" onClick={closeEmpruntPopup}>
                                    Annuler
                                </button>
                                <button
                                    className="btn-confirm btn-refuser-confirm"
                                    onClick={confirmerRefus}
                                >
                                    Confirmer le refus
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default VoirDemandes;
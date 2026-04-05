import {useAuth} from "../context/AuthContext";
import React, {useState, useEffect} from "react";
import {useNavigate, useParams, useLocation} from "react-router-dom";
import {ArrowLeft, ArrowRight, Bell, BellRing, Clock, MapPinHouse, User} from "lucide-react";

import "../css/enSavoirPlus.css"
import {useHamburgerMenu} from "../script/Actions";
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
    dateDemandeEmprunt?: string;
    dateValidation?: string;
    dateRetour: string;
    raisonRefus?: string;
    statut: string;
}

interface LocationState {
    tool?: Tool;
}

function EnSavoirPlus() {
    const router = useNavigate();
    const { toolId } = useParams<{ toolId: string }>();
    const location = useLocation() as { state: LocationState };

    const [currentTool, setCurrentTool] = useState<Tool | null>(null);
    const [currentOwner, setCurrentOwner] = useState<Utilisateur | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const { currentUser } = useAuth();

    const [isAlreadyNotif, setIsAlreadyNotif] = useState<boolean>(false);
    const [isAlreadyEmprunter, setIsAlreadyEmprunter] = useState<boolean>(false);
    const [dateRetour, setDateRetour] = useState<EmpruntData | null>(null);

    const [showPopupEmprunt, setShowPopupEmprunt] = useState<boolean>(false);
    const [showPopupEmpruntNonConnecter, setShowPopupEmpruntNonConnecter] = useState<boolean>(false);
    const [dateEmprunt, setDateEmprunt] = useState<string>('');
    const [showCalendar, setShowCalendar] = useState<boolean>(false);
    const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
    const [sendEmprunt, setSendEmprunt] = useState(false);

    const fetchOwnerById = async (ownerId: number): Promise<void> => {
        try {
            const response = await fetch(`${API_ENDPOINTS.users}/utilisateur/${ownerId}`, {
                credentials: 'include'
            });

            if (response.ok) {
                const owner: Utilisateur = await response.json();
                setCurrentOwner(owner);
            } else {
                setCurrentOwner(null);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération du propriétaire:', error);
            setCurrentOwner(null);
        }
    };

    const fetchToolById = async (id: string): Promise<void> => {
        try {
            const response = await fetch(
                `${API_ENDPOINTS.tools}/outil/${id}`,
                {
                    credentials: 'include'
                }
            );

            if (response.ok) {
                const tool: Tool = await response.json();
                setCurrentTool(tool);

                if (tool.ownerId) {
                    await fetchOwnerById(tool.ownerId);
                } else {
                    setCurrentOwner(null);
                }
            } else {
                console.error('Outil non trouvé');
            }
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'outil:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const initTool = async () => {
            if (location.state && location.state.tool) {
                const tool = location.state.tool;
                setCurrentTool(tool);

                if (tool.ownerId) {
                    await fetchOwnerById(tool.ownerId);
                } else {
                    setCurrentOwner(null);
                }

                setLoading(false);
            } else if (toolId) {
                await fetchToolById(toolId);
            } else {
                setLoading(false);
            }
        };

        initTool();
    }, [toolId, location.state]);

    useEffect(() => {
        const fetchEmprunter = async () => {
            if (!currentUser || !currentUser.id) {
                return;
            }

            if (!currentTool || !currentTool.id) {
                return;
            }

            try {
                const url = `${API_ENDPOINTS.borrows}/emprunt/emprunter?pUserId=${currentUser.id}&pOutilId=${currentTool.id}`;
                const response = await fetch(url, {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });

                if (response.ok) {
                    const isEmprunter = await response.json();
                    setIsAlreadyEmprunter(isEmprunter);
                } else {
                    const errorText = await response.text();
                    console.error('Erreur lors de la vérification :', errorText);
                    setIsAlreadyEmprunter(false);
                }
            } catch (error) {
                console.error('Erreur réseau :', error);
                setIsAlreadyEmprunter(false);
            }
        };

        const fetchDateEmprunt = async () => {
            if (!currentTool || !currentTool.id) {
                return;
            }

            try {
                const url = `${API_ENDPOINTS.borrows}/emprunt/outil/${currentTool.id}/date-emprunt`;

                const response = await fetch(url, {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                });

                if (response.ok) {
                    const dateData = await response.json();
                    setDateRetour(dateData);
                } else {
                    const errorText = await response.text();
                    console.error('Erreur lors de la récupération de la date :', errorText);
                    setDateRetour(null);
                }
            } catch (error) {
                console.error('Erreur réseau pour la date :', error);
                setDateRetour(null);
            }
        };

        if (currentUser && currentTool) {
            fetchEmprunter();
        }

        if (currentTool && !currentTool.disponible) {
            fetchDateEmprunt();
        }

    }, [currentUser, currentTool]);

    const getImageUrl = (imageData: string): string | null => {
        if (!imageData) return null;

        if (imageData.startsWith('http') || imageData.startsWith('/assets')) {
            return imageData;
        }

        if (imageData.startsWith('/9j/')) {
            return `data:image/jpeg;base64,${imageData}`;
        }

        if (imageData.startsWith('data:image')) {
            return imageData;
        }

        try {
            return `data:image/jpeg;base64,${imageData}`;
        } catch (e) {
            console.error("Erreur de traitement d'image:", e);
            return null;
        }
    };

    const goInscription = (): void => {
        router('/inscription');
    }

    const goConnexion = (): void => {
        router('/connexion');
    }

    const goAccueilRecherche = () => {
        sessionStorage.setItem('scrollToRecherche', 'true');
        router('/');
    };

    const openEmpruntPopup = (): void => {
        if(currentUser){
            setShowPopupEmprunt(true);
        }
        else{
            setShowPopupEmpruntNonConnecter(true)
        }
    };

    const closeEmpruntPopup = (): void => {
        if(currentUser){
            setShowPopupEmprunt(false);
            setDateEmprunt('');
            setShowCalendar(false);
        }
        else{
            setShowPopupEmpruntNonConnecter(false)
        }
    };

    const formatDate = (date: Date): string => {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const handleDateInputChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
        let value = event.target.value;

        value = value.replace(/[^\d/]/g, '');

        if (value.length >= 2 && !value.includes('/')) {
            value = value.slice(0, 2) + '/' + value.slice(2);
        }
        if (value.length >= 5 && value.split('/').length === 2) {
            const parts = value.split('/');
            value = parts[0] + '/' + parts[1].slice(0, 2) + '/' + parts[1].slice(2);
        }

        if (value.length <= 10) {
            setDateEmprunt(value);
        }
    };

    const isValidDate = (dateString: string): boolean => {
        const regex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = dateString.match(regex);

        if (!match) return false;

        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10);
        const year = parseInt(match[3], 10);

        if (month < 1 || month > 12) return false;
        if (day < 1 || day > 31) return false;
        if (year < new Date().getFullYear()) return false;

        const date = new Date(year, month - 1, day);
        return date.getDate() === day &&
            date.getMonth() === month - 1 &&
            date.getFullYear() === year;
    };

    const selectDate = (date: Date): void => {
        setDateEmprunt(formatDate(date));
        setShowCalendar(false);
    };

    const handleEmprunt = async (): Promise<void> => {
        if (!dateEmprunt) {
            return;
        }

        if (!isValidDate(dateEmprunt)) {
            return;
        }

        if (!currentUser || !currentUser.id) {
            return;
        }

        if (!currentTool || !currentTool.id) {
            return;
        }

        try {
            const params = new URLSearchParams();
            params.append('pOutilId', currentTool.id.toString());
            params.append('pUserId', currentUser.id.toString());
            params.append('pDateRetour', dateEmprunt);

            const response = await fetch(`${API_ENDPOINTS.borrows}/emprunt`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params,
            });

            if (response.ok) {
                const empruntData = await response.json();
                setDateEmprunt('');
                setSendEmprunt(true);
            } else {
                const errorText = await response.text();
                console.error('Erreur lors de la creation :', errorText);
            }

        } catch (error) {
            console.error('Erreur lors de l\'emprunt:', error);
        }
        finally {
            setShowPopupEmprunt(false);
            closeEmpruntPopup();
        }
    };

    useHamburgerMenu();

    const saveNotif = async () => {
        setIsAlreadyNotif(false);
        console.warn('Notification-service non stabilisé : fonctionnalité désactivée');
    }

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="enSavoirPlus">

            <MenuPrincipal/>

            <div className="body">
                <div className="retour" onClick={goAccueilRecherche}>
                    <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
                </div>

                {currentTool ? (
                    <div className="tool-details">
                        <div className="tool-details-img">
                            {currentTool.image && (
                                <div className="tool-image-detail">
                                    <img
                                        src={getImageUrl(currentTool.image) || ''}
                                        alt={currentTool.nom}
                                    />
                                </div>
                            )}
                            <div className="tool-status-emprunter">
                                <span className={`status-indicator-emprunter ${currentTool.disponible ? 'available' : 'unavailable'}`}>
                                    {currentTool.disponible
                                        ? 'Disponible'
                                        : `Emprunté${dateRetour && dateRetour.dateRetour
                                            ? ` jusqu'au ${new Date(dateRetour.dateRetour).toLocaleDateString('fr-FR')}`
                                            : ''}`
                                    }
                                </span>
                            </div>
                        </div>
                        <div className="tool-details-info">
                            <div className="tool-info-detail">
                                <h1>{currentTool.nom}</h1>
                                <p>
                                    {currentTool.description || 'Aucune description disponible'}
                                </p>
                                {currentUser?.id.toString() !== currentTool?.ownerId?.toString() && (
                                    currentTool.disponible ? (
                                        isAlreadyEmprunter || sendEmprunt ? (
                                            <button
                                                className="btn-action-savoir-plus btn-emprunter"
                                                onClick={openEmpruntPopup}
                                            >
                                                <p>Demande envoyée avec succès !</p>
                                                <div className="btn-icon-savoir-plus">
                                                    <Clock size={23}/>
                                                </div>
                                            </button>
                                        ) : (
                                            <button
                                                className="btn-action-savoir-plus btn-emprunter"
                                                onClick={openEmpruntPopup}
                                            >
                                                <p>Emprunter</p>
                                                <div className="btn-icon-savoir-plus">
                                                    <ArrowRight size={23}/>
                                                </div>
                                            </button>

                                        )
                                    ) : (
                                        !isAlreadyNotif ? (
                                            <button className="btn-action-savoir-plus btn-notif" onClick={currentUser ? () => saveNotif() : () => setShowPopupEmpruntNonConnecter(true)}>
                                                <p>Me notifier quand disponible</p>
                                                <div className="btn-icon-savoir-plus">
                                                    <Bell size={22}/>
                                                </div>
                                            </button>
                                        ) : (
                                            <button className="btn-action-savoir-plus btn-notif-passe">
                                                <p>Vous serez notifié(e) par email dès que cet outil sera disponible</p>
                                                <div className="btn-icon-savoir-plus">
                                                    <BellRing size={22}/>
                                                </div>
                                            </button>
                                        )

                                    )
                                )}
                            </div>

                            {currentUser ? (
                                <div className="tool-details-user-info">
                                    <div className="tool-sous-info-detail">
                                        <MapPinHouse size={18} style={{fontWeight: 'bold'}}/>
                                        <p>{currentOwner?.adresse}</p>
                                    </div>
                                    <div className="ligne"></div>
                                    <div className="tool-sous-info-detail">
                                        <User size={18} style={{fontWeight: 'bold'}}/>
                                        <p>{currentOwner?.pseudo}</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="tool-details-user-info">
                                    <div className="tool-sous-info-detail">
                                        <MapPinHouse size={18} style={{fontWeight: 'bold'}}/>
                                        <p>Adresse visible après connexion</p>
                                    </div>
                                    <div className="ligne"></div>
                                    <div className="tool-sous-info-detail">
                                        <User size={18} style={{fontWeight: 'bold'}}/>
                                        <p>{currentOwner?.pseudo}</p>
                                    </div>
                                </div>
                            )}
                        </div>


                    </div>
                ) : (
                    <div className="no-tool">
                        <p>Outil non trouvé</p>
                        <button onClick={() => router('/outils')}>
                            Retour à la liste des outils
                        </button>
                    </div>
                )}

                {showPopupEmprunt && (
                    <div className="popup-overlay" onClick={closeEmpruntPopup}>
                        <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                            <div className="popup-header">
                                <h2>Confirmer la demande d'emprunt</h2>
                                <button className="close-btn" onClick={closeEmpruntPopup}>×</button>
                            </div>

                            <div className="popup-body">
                                <div className="tool-summary">
                                    <strong>{currentTool?.nom}</strong>
                                    <p>Propriétaire: {currentOwner?.pseudo}</p>
                                    <p>Adresse: {currentOwner?.adresse}</p>
                                </div>
                                <p>Pour finaliser votre demande, choisissez une date de retour : </p>

                                <div className="date-input-section">
                                    <label htmlFor="dateEmprunt">Date de retour :</label>
                                    <div className="date-input-container">
                                        <input
                                            type="text"
                                            id="dateEmprunt"
                                            value={dateEmprunt}
                                            onChange={handleDateInputChange}
                                            placeholder="JJ/MM/AAAA"
                                            className={`date-input ${!isValidDate(dateEmprunt) && dateEmprunt ? 'invalid' : ''}`}
                                            maxLength={10}
                                        />
                                    </div>
                                    {!isValidDate(dateEmprunt) && dateEmprunt && (
                                        <div className="error-message">
                                            Format de date invalide. Utilisez JJ/MM/AAAA
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="popup-footer">
                                <button className="btn-cancel" onClick={closeEmpruntPopup}>
                                    Annuler
                                </button>
                                <button
                                    className="btn-confirm"
                                    onClick={handleEmprunt}
                                    disabled={!dateEmprunt || !isValidDate(dateEmprunt)}
                                >
                                    Confirmer l'emprunt
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {showPopupEmpruntNonConnecter && (
                    <div className="popup-overlay" onClick={closeEmpruntPopup}>
                        <div className="popup-content-no-connect" onClick={(e) => e.stopPropagation()}>
                            <div className="popup-header">
                                <h2>Connectez-vous pour emprunter !</h2>
                                <button className="close-btn" onClick={closeEmpruntPopup}>×</button>
                            </div>

                            <div className="popup-body">
                                <h2>Presque là !</h2>
                                <p>Connectez-vous pour emprunter cet outil et rejoindre notre communauté de bricoleurs
                                    !</p>

                                <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                                    <p>✓ Emprunter des outils en 1 clic</p>
                                    <p>✓ Suivre vos emprunts en temps réel</p>
                                    <p>✓ Accéder à des outils exclusifs</p>
                                </div>
                            </div>

                            <div className="popup-footer-connect">
                                <button className="btn-pour-connexion" onClick={goInscription}>
                                    Inscription
                                </button>
                                <button className="btn-pour-connexion" onClick={goConnexion}>
                                    Connexion rapide
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default EnSavoirPlus;
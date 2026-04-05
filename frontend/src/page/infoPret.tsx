import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Settings, CheckCircle } from 'lucide-react';
import MenuPrincipal from "../compoments/menuPrincipal";
import { API_ENDPOINTS } from "../config/api";

interface Tool {
    id: number;
    nom: string;
    description: string;
    image?: string;
    disponible: boolean;
    ownerId?: number;
}

interface EmpruntInfo {
    id?: number;
    dateValidation?: string;
    dateRetour?: string;
    date?: string;
    statut?: string;
    borrowerId?: number;
    toolId?: number;
}

interface EmprunteurInfo {
    id: number;
    pseudo: string;
    nom?: string;
    prenom?: string;
    email: string;
    adresse?: string;
    telephone?: string;
}

interface LocationState {
    tool: Tool;
    empruntDetail: EmpruntInfo;
}

function InfoPret() {
    const location = useLocation();
    const navigate = useNavigate();
    const { toolId } = useParams<{ toolId: string }>();
    const [empruntInfo, setEmpruntInfo] = useState<EmpruntInfo | null>(null);
    const [emprunteurInfo, setEmprunteurInfo] = useState<EmprunteurInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const state = location.state as LocationState | null;
    const toolFromState = state?.tool;
    const empruntDetailFromState = state?.empruntDetail;

    useEffect(() => {
        const fetchEmpruntDetails = async () => {
            try {
                await fetchEmpruntFromApi();
                setLoading(false);
            } catch (err) {
                console.error('Erreur lors de la récupération des données:', err);
                setError(err instanceof Error ? err.message : 'Une erreur est survenue');
                setLoading(false);
            }
        };

        fetchEmpruntDetails();
    }, [toolId]);

    const fetchEmpruntFromApi = async () => {
        const response = await fetch(
            `${API_ENDPOINTS.borrows}/emprunt/outil/${toolId}/date-emprunt-full`,
            {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        if (response.ok) {
            const data: EmpruntInfo = await response.json();
            setEmpruntInfo(data);

            if (data.borrowerId) {
                await fetchEmprunteurInfo(data.borrowerId);
            }
        } else {
            throw new Error('Erreur lors de la récupération de l\'emprunt');
        }
    };

    const fetchEmprunteurInfo = async (emprunteurId: number) => {
        try {
            const response = await fetch(
                `${API_ENDPOINTS.users}/utilisateur/${emprunteurId}`,
                {
                    method: 'GET',
                    credentials: 'include',
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );

            if (response.ok) {
                const userData: EmprunteurInfo = await response.json();
                setEmprunteurInfo(userData);
            } else {
                console.error('Erreur lors de la récupération des infos utilisateur');
            }
        } catch (err) {
            console.error('Erreur fetch utilisateur:', err);
        }
    };

    const formatDate = (dateString: string | undefined) => {
        if (!dateString) return 'Non définie';

        if (dateString.includes('/') && dateString.split('/').length === 3) {
            const [day, month, year] = dateString.split('/');
            const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
            const date = new Date(isoDate);
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }

        if (dateString.includes(' ')) {
            const datePart = dateString.split(' ')[0];
            const date = new Date(datePart);
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
        }

        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const getImageUrl = (imageData: string | undefined): string | undefined => {
        if (!imageData) return undefined;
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
            return undefined;
        }
    };

    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const target = e.target as HTMLImageElement;
        target.onerror = null;
        target.src = "";
        if (target.parentNode) {
            const parentElement = target.parentNode as HTMLElement;
            parentElement.classList.add("no-image-loaded");
            parentElement.textContent = "Image non disponible";
        }
    };

    if (loading) {
        return (
            <div className="info-pret-container">
                <div className="loading">Chargement des informations...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="info-pret-container">
                <div className="error">Erreur: {error}</div>
                <button onClick={() => navigate(-1)} className="btn-retour">
                    <ArrowLeft size={16} />
                    Retour
                </button>
            </div>
        );
    }

    if (!empruntInfo || !toolFromState) {
        return (
            <div className="info-pret-container">
                <div className="error">Aucune information d'emprunt trouvée</div>
                <button onClick={() => navigate(-1)} className="btn-retour">
                    <ArrowLeft size={16} />
                    Retour
                </button>
            </div>
        );
    }

    return (
        <div className="edit-tool">
            <MenuPrincipal />

            <div className="body-edit">
                <div className="retour" onClick={() => navigate(-1)}>
                    <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
                </div>

                <div className="info-pret-container">
                    <div className="info-pret-header">
                        <h1>Informations sur le prêt</h1>
                    </div>

                    <div className="info-pret-content">
                        <div className="card info-outil">
                            <div className="card-header">
                                <Settings size={20}/>
                                <h2>Outil emprunté</h2>
                            </div>
                            <div className="outil-details">
                                <div className="outil-image">
                                    {toolFromState.image && getImageUrl(toolFromState.image) ? (
                                        <img
                                            src={getImageUrl(toolFromState.image)!}
                                            alt={toolFromState.nom}
                                            onError={handleImageError}
                                        />
                                    ) : (
                                        <div className="no-image">Pas d'image</div>
                                    )}
                                </div>
                                <div className="outil-info">
                                    <h3>{toolFromState.nom}</h3>
                                    <p>{toolFromState.description}</p>
                                    <div className="status-badge emprunte">
                                        <CheckCircle size={16}/>
                                        Actuellement emprunté
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card info-emprunt">
                            <div className="card-header">
                                <Calendar size={20}/>
                                <h2>Détails de l'emprunt</h2>
                            </div>
                            <div className="emprunt-details">
                                <div className="detail-item">
                                    <span className="label">Date de validation :</span>
                                    <span className="value">{formatDate(empruntInfo.dateValidation)}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="label">Date de retour prévue :</span>
                                    <span className="value">{formatDate(empruntInfo.dateRetour)}</span>
                                </div>
                            </div>
                        </div>

                        <div className="card info-emprunteur">
                            <div className="card-header">
                                <User size={20}/>
                                <h2>Emprunteur</h2>
                            </div>
                            <div className="emprunteur-details">
                                <div className="detail-item">
                                    <span className="label">Nom d'utilisateur :</span>
                                    <span className="value">{emprunteurInfo?.pseudo || 'Non disponible'}</span>
                                </div>
                                {emprunteurInfo && (
                                    <>
                                        <div className="detail-item">
                                            <span className="label">Email :</span>
                                            <span className="value">{emprunteurInfo.email}</span>
                                        </div>
                                        {emprunteurInfo.adresse && (
                                            <div className="detail-item">
                                                <span className="label">Adresse :</span>
                                                <span className="value">{emprunteurInfo.adresse}</span>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default InfoPret;
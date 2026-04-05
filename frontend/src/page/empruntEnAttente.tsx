import MenuEspace from "../compoments/menuEspace";
import {ArrowLeft, ChevronLeft, ChevronRight, EyeOff} from "lucide-react";
import React, {useEffect, useState} from "react";
import {useAuth} from "../context/AuthContext";
import {useNavigate} from "react-router-dom";
import '../css/App.css'
import '../css/emprunt.css'
import { API_ENDPOINTS } from "../config/api";

interface Tool {
    id: number;
    nom: string;
    description?: string;
    image?: string;
    disponible: boolean;
    ownerId?: number;
}

interface Emprunt {
    id: number;
    dateDemandeEmprunt: string;
    dateRetour: string;
    dateValidation: string | null;
    borrowerId: number;
    toolId: number;
    raisonRefus: string | null;
    statut: string;
}

interface EmpruntWithTool extends Emprunt {
    outil?: Tool | null;
}

function EmpruntEnAttente(){
    const [emprunts, setEmprunts] = useState<EmpruntWithTool[]>([]);
    const [filteredEmprunts, setFilteredEmprunts] = useState<EmpruntWithTool[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { currentUser } = useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const [toolsPerPage] = useState(3);

    const totalPages = Math.ceil(filteredEmprunts.length / toolsPerPage);
    const indexOfLastTool = currentPage * toolsPerPage;
    const indexOfFirstTool = indexOfLastTool - toolsPerPage;
    const currentEmprunts = filteredEmprunts.slice(indexOfFirstTool, indexOfLastTool);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
            const toolsGrid = document.querySelector('.tools-grid');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const router = useNavigate();

    const goMonEspace = (): void => {
        router('/espace');
    }

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            const toolsGrid = document.querySelector('.tools-grid');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const goToPage = (pageNumber: number) => {
        setCurrentPage(pageNumber);
        const toolsGrid = document.querySelector('.tools-grid');
        if (toolsGrid) {
            toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    const getPageNumbers = () => {
        const pageNumbers = [];
        const maxVisiblePages = 5;

        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pageNumbers.push(i);
            }
        } else {
            const halfVisible = Math.floor(maxVisiblePages / 2);
            let startPage = Math.max(1, currentPage - halfVisible);
            let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

            if (endPage - startPage < maxVisiblePages - 1) {
                startPage = Math.max(1, endPage - maxVisiblePages + 1);
            }

            for (let i = startPage; i <= endPage; i++) {
                pageNumbers.push(i);
            }
        }

        return pageNumbers;
    };

    const fetchToolById = async (toolId: number, headers: HeadersInit): Promise<Tool | null> => {
        try {
            const response = await fetch(`${API_ENDPOINTS.tools}/outil/${toolId}`, {
                method: 'GET',
                headers,
                credentials: 'include',
            });

            if (!response.ok) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error(`Erreur lors de la récupération de l'outil ${toolId}:`, error);
            return null;
        }
    };

    useEffect(() => {
        const fetchUserTools = async () => {
            if (!currentUser || !currentUser.id) {
                setLoading(false);
                return;
            }
            try {
                const headers: HeadersInit = {
                    'Content-Type': 'application/json',
                };

                const response = await fetch(`${API_ENDPOINTS.borrows}/emprunt/utilisateur/${currentUser.id}/en-attente`, {
                    method: 'GET',
                    headers: headers,
                    credentials: 'include',
                });

                if (!response.ok) {
                    if (response.status === 403) {
                        throw new Error('Accès refusé. Vérifiez vos permissions ou votre authentification.');
                    } else if (response.status === 401) {
                        throw new Error('Non autorisé. Veuillez vous reconnecter.');
                    } else {
                        throw new Error(`Erreur ${response.status}: ${response.statusText}`);
                    }
                }

                const data: Emprunt[] = await response.json();

                const empruntsEnrichis = await Promise.all(
                    data.map(async (emprunt: Emprunt) => {
                        const outil = await fetchToolById(emprunt.toolId, headers);
                        return {
                            ...emprunt,
                            outil
                        };
                    })
                );

                const validEmprunts = empruntsEnrichis.filter((emprunt: EmpruntWithTool) =>
                    emprunt && emprunt.outil && emprunt.outil.nom
                );

                setEmprunts(validEmprunts);
                setFilteredEmprunts(validEmprunts);
                setLoading(false);
            } catch (err) {
                console.error('Erreur:', err);
                const errorMessage = err instanceof Error ? err.message : 'Une erreur inconnue est survenue';
                setError(errorMessage);
                setLoading(false);
            }
        };
        fetchUserTools();
    }, [currentUser]);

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

    if (loading) {
        return (
            <div>
                <MenuEspace/>
                <div className="loading-message">Chargement...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div>
                <MenuEspace/>
                <div className="error-message">Erreur: {error}</div>
            </div>
        );
    }

    return(
        <div>
            <MenuEspace/>

            <div className="retour" onClick={goMonEspace}>
                <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
            </div>

            <div className="body-emprunt-attente">

                <h1>Mes demandes d'emprunts en attente</h1>

                {filteredEmprunts.length === 0 ? (
                    <div className="empty-tools-message">
                        <EyeOff size={24}/>
                        <p>Vous n'avez aucun emprunt en attente</p>
                    </div>
                ) : (
                    <>
                        <div className="tools-grid" style={{marginTop: '35px'}}>
                            {currentEmprunts.map((emprunt) => (
                                <div key={emprunt.id} style={{display: 'flex', flexDirection: 'column'}}>
                                    <div className="tool-card">
                                        <div className="tool-image">
                                            {emprunt.outil?.image ? (
                                                <>
                                                    <img
                                                        src={getImageUrl(emprunt.outil.image) || undefined}
                                                        alt={emprunt.outil.nom}
                                                        onError={(e) => {
                                                            console.error("Erreur de chargement d'image pour:", emprunt.outil?.nom);
                                                            const target = e.target as HTMLImageElement;
                                                            target.onerror = null;
                                                            target.src = "";
                                                            if (target.parentNode) {
                                                                const parentElement = target.parentNode as HTMLElement;
                                                                parentElement.classList.add("no-image-loaded");
                                                                parentElement.textContent = "Image non disponible";
                                                            }
                                                        }}
                                                    />
                                                </>
                                            ) : (
                                                <div className="no-image">Pas d'image</div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="tool-info">
                                        <h3>{emprunt.outil?.nom}</h3>
                                        <p>{emprunt.outil?.description}</p>
                                        <div className="emprunt-details">
                                            <p><strong>Demandé
                                                le:</strong> {new Date(emprunt.dateDemandeEmprunt).toLocaleDateString('fr-FR')}
                                            </p>
                                            <p><strong>Retour
                                                prévu:</strong> {new Date(emprunt.dateRetour).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="pagination-container-emprunt">
                                <div className="pagination">
                                    <button
                                        className="pagination-btn"
                                        onClick={prevPage}
                                        disabled={currentPage === 1}
                                    >
                                        <ChevronLeft size={16}/>
                                        Précédent
                                    </button>

                                    <div className="pagination-numbers">
                                        {getPageNumbers().map((number) => (
                                            <button
                                                key={number}
                                                className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                                                onClick={() => goToPage(number)}
                                            >
                                                {number}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        className="pagination-btn"
                                        onClick={nextPage}
                                        disabled={currentPage === totalPages}
                                    >
                                        Suivant
                                        <ChevronRight size={16}/>
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default EmpruntEnAttente;
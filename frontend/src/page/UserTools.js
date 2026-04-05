import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {ArrowRight, EyeOff, ChevronLeft, ChevronRight} from 'lucide-react';
import {useNavigate} from "react-router-dom";
import { FilePenLine } from 'lucide-react';
import { API_ENDPOINTS } from "../config/api";

const UserTools = () => {
    const [tools, setTools] = useState([]);
    const [filteredTools, setFilteredTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('Tous');
    const { currentUser } = useAuth();
    const [empruntDates, setEmpruntDates] = useState({});
    const navigate = useNavigate();

    const [outilsAvecDemandes, setOutilsAvecDemandes] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [toolsPerPage] = useState(6);

    const goToToolDemande = (tool) => {
        navigate(`/voir-demande/${tool.id}`, { state: { tool } });
    };

    const goToToolEdit = (tool) => {
        navigate(`/edit-tool/${tool.id}`, { state: { tool } });
    };

    const [empruntDetails, setEmpruntDetails] = useState({});

    const fetchDateEmpruntForTool = async (toolId) => {
        try {
            const url = `${API_ENDPOINTS.borrows}/emprunt/outil/${toolId}/date-emprunt-full`;

            const response = await fetch(url, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (response.ok) {
                const empruntData = await response.json();
                if (empruntData && empruntData.dateRetour) {
                    const date = new Date(empruntData.dateRetour);
                    const formattedDate = date.toLocaleDateString('fr-FR');

                    return {
                        date: formattedDate,
                        emprunteurPseudo: null,
                        emprunteurId: empruntData.borrowerId || null
                    };
                } else {
                    console.log(`Pas de dateRetour pour outil ${toolId}`, empruntData);
                }
            } else {
                const errorText = await response.text();
            }
            return null;
        } catch (error) {
            return null;
        }
    };

    const fetchEmpruntDatesForUnavailableTools = async (toolsList) => {
        const unavailableTools = toolsList.filter(tool => !tool.disponible);
        if (unavailableTools.length === 0) {
            return;
        }

        const datePromises = unavailableTools.map(async (tool) => {
            const empruntInfo = await fetchDateEmpruntForTool(tool.id);
            return { toolId: tool.id, empruntInfo, toolName: tool.nom };
        });

        try {
            const results = await Promise.all(datePromises);
            const datesMap = {};
            const detailsMap = {};

            results.forEach(({ toolId, empruntInfo, toolName }) => {
                if (empruntInfo) {
                    datesMap[toolId] = empruntInfo.date;
                    detailsMap[toolId] = empruntInfo;
                } else {
                    console.log(`Pas de date pour ${toolName} (${toolId})`);
                }
            });

            setEmpruntDates(datesMap);
            setEmpruntDetails(detailsMap);
        } catch (error) {
            console.error('Erreur lors de Promise.all:', error);
        }
    };

    const fetchOutilsByEmpruntStatus = async (userId) => {
        try {
            const responseEnAttente = await fetch(
                `${API_ENDPOINTS.tools}/outil/utilisateur/${userId}/statut/EN_ATTENTE`,
                {
                    credentials: 'include'
                }
            );

            if (responseEnAttente.ok) {
                const dataEnAttente = await responseEnAttente.json();
                setOutilsAvecDemandes(dataEnAttente);
            } else {
                console.error('Erreur récupération EN_ATTENTE:', await responseEnAttente.text());
                setOutilsAvecDemandes([]);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des outils par statut:', error);
            setOutilsAvecDemandes([]);
        }
    };

    const goToInfoPret = (tool) => {
        const empruntDetail = empruntDetails[tool.id];
        if (empruntDetail) {
            navigate(`/info-pret/${tool.id}`, {
                state: {
                    tool,
                    empruntDetail
                }
            });
        }
    };

    useEffect(() => {
        const fetchUserTools = async () => {
            if (!currentUser || !currentUser.id) {
                setLoading(false);
                return;
            }
            try {
                const response = await fetch(
                    `${API_ENDPOINTS.tools}/outil/utilisateur/${currentUser.id}`,
                    {
                        credentials: 'include'
                    }
                );
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des outils');
                }
                const data = await response.json();
                const validTools = data.filter(tool => tool && tool.nom);
                setTools(validTools);
                setFilteredTools(validTools);

                await fetchEmpruntDatesForUnavailableTools(validTools);
                await fetchOutilsByEmpruntStatus(currentUser.id);

                setLoading(false);
            } catch (err) {
                console.error('Erreur:', err);
                setError(err.message);
                setLoading(false);
            }
        };
        fetchUserTools();
    }, [currentUser]);

    const getImageUrl = (imageData) => {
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

    const hasDemandesEnAttente = (tool) => {
        return outilsAvecDemandes.some(outilAvecDemande => outilAvecDemande.id === tool.id);
    };

    const filterTools = (filter) => {
        setActiveFilter(filter);
        setCurrentPage(1);
        switch (filter) {
            case 'Tous':
                setFilteredTools(tools);
                break;
            case 'Disponible':
                const outilsDisponibles = tools.filter(tool =>
                    tool.disponible === true && !hasDemandesEnAttente(tool)
                );
                setFilteredTools(outilsDisponibles);
                break;
            case 'Empruntes':
                const outilsEmpruntes = tools.filter(tool => tool.disponible === false);
                setFilteredTools(outilsEmpruntes);
                break;
            case 'Avec demandes':
                setFilteredTools(outilsAvecDemandes);
                break;
            default:
                setFilteredTools(tools);
        }
    };

    const getDisplayStatus = (tool) => {
        if (activeFilter === 'Tous' && hasDemandesEnAttente(tool)) {
            return 'Demande(s) en attente';
        }
        switch (activeFilter) {
            case 'Disponible':
                return 'Disponible';
            case 'Empruntes':
                const empruntDetail = empruntDetails[tool.id];
                const dateText = empruntDates[tool.id] ? ` jusqu'au ${empruntDates[tool.id]}` : '';
                return `Emprunté${dateText}`;
            case 'Avec demandes':
                return 'Demande en attente';
            default:
                if (tool.disponible) {
                    return 'Disponible';
                } else {
                    const empruntDetail = empruntDetails[tool.id];
                    const dateText = empruntDates[tool.id] ? ` jusqu'au ${empruntDates[tool.id]}` : '';
                    return `Emprunté${dateText}`;
                }
        }
    };

    const getStatusClass = (tool) => {
        if (hasDemandesEnAttente(tool) && activeFilter !== 'Disponible' && activeFilter !== 'Empruntes') {
            return 'en-attente';
        }
        switch (activeFilter) {
            case 'Disponible':
                return 'available';
            case 'Empruntes':
                return 'unavailable';
            case 'Avec demandes':
                return 'en-attente';
            default:
                return tool.disponible ? 'available' : 'unavailable';
        }
    };

    const getEmptyMessage = () => {
        switch (activeFilter) {
            case 'Disponible':
                return 'Aucun outil disponible';
            case 'Empruntes':
                return 'Aucun outil emprunté';
            case 'Avec demandes':
                return 'Aucune demande d\'emprunt en attente';
            default:
                return 'Vous n\'avez pas encore d\'outils';
        }
    };

    const totalPages = Math.ceil(filteredTools.length / toolsPerPage);
    const indexOfLastTool = currentPage * toolsPerPage;
    const indexOfFirstTool = indexOfLastTool - toolsPerPage;
    const currentTools = filteredTools.slice(indexOfFirstTool, indexOfLastTool);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
            const toolsGrid = document.querySelector('.barre-filtre');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            const toolsGrid = document.querySelector('.barre-filtre');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const goToPage = (pageNumber) => {
        setCurrentPage(pageNumber);
        const toolsGrid = document.querySelector('.barre-filtre');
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

    if (!currentUser) {
        return (
            <div className="empty-tools-message">
                <p>Connectez-vous pour voir vos outils</p>
            </div>
        );
    }

    if (loading) {
        return <div className="loading">Chargement des outils...</div>;
    }

    if (error) {
        return <div className="error">Erreur: {error}</div>;
    }

    return (
        <div className="user-tools-container">
            <div className="barre-filtre">
                <div
                    className={`btn-barre-filtre ${activeFilter === 'Tous' ? 'selected' : ''}`}
                    onClick={() => filterTools('Tous')}
                >
                    Tous
                </div>
                <div
                    className={`btn-barre-filtre ${activeFilter === 'Disponible' ? 'selected' : ''}`}
                    onClick={() => filterTools('Disponible')}
                >
                    Disponibles
                </div>
                <div
                    className={`btn-barre-filtre ${activeFilter === 'Empruntes' ? 'selected' : ''}`}
                    onClick={() => filterTools('Empruntes')}
                >
                    Empruntés
                </div>
                <div
                    className={`btn-barre-filtre ${activeFilter === 'Avec demandes' ? 'selected' : ''}`}
                    onClick={() => filterTools('Avec demandes')}
                >
                    Avec demandes
                </div>
            </div>

            {filteredTools.length === 0 ? (
                <div className="empty-tools-message">
                    <EyeOff size={24} />
                    <p>{getEmptyMessage()}</p>
                </div>
            ) : (
                <>
                    <div className="tools-grid">
                        {currentTools.map((tool) => (
                            <div key={tool.id} style={{display: 'flex', flexDirection: 'column'}}>
                                <div className="tool-card">
                                    <div className="tool-image">
                                        {tool.image ? (
                                            <>
                                                <img
                                                    src={getImageUrl(tool.image)}
                                                    alt={tool.nom}
                                                    onError={(e) => {
                                                        console.error("Erreur de chargement d'image pour:", tool.nom);
                                                        e.target.onerror = null;
                                                        e.target.src = "";
                                                        e.target.parentNode.classList.add("no-image-loaded");
                                                        e.target.parentNode.textContent = "Image non disponible";
                                                    }}
                                                />
                                                <div className="tool-status-pret">
                                                    <span className={`status-indicator ${getStatusClass(tool)}`}>
                                                        {getDisplayStatus(tool)}
                                                    </span>
                                                    {((activeFilter === 'Empruntes') || (activeFilter === 'Tous' && !tool.disponible)) && (
                                                        <div onClick={() => goToInfoPret(tool)}>
                                                            <span className={`status-indicator plus-pret`}>
                                                                en savoir plus sur le prêt
                                                                <div
                                                                    className='btn-circle'
                                                                    style={{cursor: 'pointer'}}
                                                                >
                                                                    <ArrowRight size={13}/>
                                                                </div>
                                                            </span>
                                                        </div>
                                                    )}
                                                    {(activeFilter === 'Avec demandes' || (activeFilter === 'Tous' && hasDemandesEnAttente(tool))) && (
                                                        <div onClick={() => goToToolDemande(tool)}>
                                                            <span className={`status-indicator voir-demande`}>
                                                                voir demande(s)
                                                                <div
                                                                    className='btn-circle-demande'
                                                                    style={{cursor: 'pointer'}}
                                                                >
                                                                    <ArrowRight size={13}/>
                                                                </div>
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="tool-status">
                                                    <div onClick={() => goToToolEdit(tool)}>
                                                        <span className={`status-indicator savoir-plus`}>
                                                            editer
                                                            <div
                                                                className='btn-circle-edit'
                                                                style={{cursor: 'pointer'}}
                                                            >
                                                                <FilePenLine size={10}/>
                                                            </div>
                                                        </span>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="no-image">Pas d'image</div>
                                        )}
                                    </div>
                                </div>
                                <div className="tool-info">
                                    <h3>{tool.nom}</h3>
                                    <p>{tool.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="pagination-container">
                            <div className="pagination">
                                <button
                                    className="pagination-btn"
                                    onClick={prevPage}
                                    disabled={currentPage === 1}
                                >
                                    <ChevronLeft size={16} />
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
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default UserTools;
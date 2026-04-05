import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { EyeOff, Search, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../config/api";

const AllTools = () => {
    const [tools, setTools] = useState([]);
    const [filteredTools, setFilteredTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeFilter, setActiveFilter] = useState('all');
    const { currentUser } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [searching, setSearching] = useState(false);
    const [notFound, setNotFound] = useState(false);
    const [empruntDates, setEmpruntDates] = useState({});
    const [searchResults, setSearchResults] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [toolsPerPage] = useState(6);

    const navigate = useNavigate();

    const goToToolDetails = (tool) => {
        navigate(`/en-savoir-plus/${tool.id}`, { state: { tool } });
    };

    const fetchDateEmpruntForTool = async (toolId) => {
        try {
            const url = `${API_ENDPOINTS.borrows}/emprunt/outil/${toolId}/date-emprunt`;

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
                    return date.toLocaleDateString('fr-FR');
                }
            }
            return null;
        } catch (error) {
            return null;
        }
    };

    const fetchEmpruntDatesForUnavailableTools = async (toolsList) => {
        const unavailableTools = toolsList.filter(tool => !tool.disponible);

        if (unavailableTools.length === 0) {
            setEmpruntDates({});
            return;
        }

        const datePromises = unavailableTools.map(async (tool) => {
            const date = await fetchDateEmpruntForTool(tool.id);
            return { toolId: tool.id, date };
        });

        try {
            const results = await Promise.all(datePromises);
            const datesMap = {};

            results.forEach(({ toolId, date }) => {
                if (date) {
                    datesMap[toolId] = date;
                }
            });

            setEmpruntDates(datesMap);
        } catch (error) {
            console.error('Erreur lors de Promise.all:', error);
        }
    };

    useEffect(() => {
        const fetchAllTools = async () => {
            try {
                const response = await fetch(`${API_ENDPOINTS.tools}/outil`, {
                    credentials: 'include'
                });

                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des outils');
                }

                const data = await response.json();
                const validTools = data.filter(tool => tool && tool.nom);
                setTools(validTools);
                setFilteredTools(validTools);

                await fetchEmpruntDatesForUnavailableTools(validTools);
                setLoading(false);
            } catch (err) {
                console.error('Erreur:', err);
                setError(err.message);
                setLoading(false);
            }
        };

        fetchAllTools();
    }, []);

    const handleSearchWithReturn = async () => {
        if (!searchQuery.trim()) {
            setFilteredTools(tools);
            setSearchResults(tools);
            setNotFound(false);
            setCurrentPage(1);
            await fetchEmpruntDatesForUnavailableTools(tools);
            return tools;
        }

        setIsSearching(true);
        setSearching(true);

        try {
            const response = await fetch(
                `${API_ENDPOINTS.tools}/outil/recherche?keyword=${encodeURIComponent(searchQuery)}`,
                {
                    credentials: 'include'
                }
            );

            if (!response.ok) {
                throw new Error('Erreur lors de la recherche');
            }

            const searchResultsData = await response.json();
            const validResults = searchResultsData.filter(tool => tool && tool.nom);

            setFilteredTools(validResults);
            setSearchResults(validResults);
            setNotFound(validResults.length === 0);
            setCurrentPage(1);

            await fetchEmpruntDatesForUnavailableTools(validResults);

            return validResults;
        } catch (err) {
            console.error('Erreur de recherche:', err);

            const localResults = tools.filter(tool =>
                tool.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (tool.description && tool.description.toLowerCase().includes(searchQuery.toLowerCase()))
            );

            setFilteredTools(localResults);
            setSearchResults(localResults);
            setNotFound(localResults.length === 0);
            setCurrentPage(1);

            await fetchEmpruntDatesForUnavailableTools(localResults);

            return localResults;
        } finally {
            setIsSearching(false);
        }
    };

    const handleSearch = async () => {
        await handleSearchWithReturn();
    };

    const handleSearchInputChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);

        if (!value.trim()) {
            setFilteredTools(tools);
            setSearching(false);
            setNotFound(false);
            setSearchResults([]);
            setCurrentPage(1);
            fetchEmpruntDatesForUnavailableTools(tools);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
        setActiveFilter('all');
    };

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

    const filterToolsAll = async () => {
        const results = await handleSearchWithReturn();
        setFilteredTools(results);
        setActiveFilter('all');
        setNotFound(results.length === 0 && searchQuery.trim());
        setCurrentPage(1);
    };

    const filterToolsAvailable = async () => {
        const results = await handleSearchWithReturn();
        const availableTools = results.filter(tool => tool.disponible);
        setFilteredTools(availableTools);
        setActiveFilter('available');
        setCurrentPage(1);

        if (results.length === 0 && searchQuery.trim()) {
            setNotFound(true);
        } else {
            setNotFound(false);
        }
    };

    const filterToolsComingSoon = async () => {
        const results = await handleSearchWithReturn();
        const comingSoonTools = results.filter(tool => !tool.disponible);
        setFilteredTools(comingSoonTools);
        setActiveFilter('coming-soon');
        setCurrentPage(1);

        if (results.length === 0 && searchQuery.trim()) {
            setNotFound(true);
        } else {
            setNotFound(false);
        }
    };

    const resetToAllTools = () => {
        setFilteredTools(tools);
        setSearchQuery('');
        setActiveFilter('all');
        setSearching(false);
        setNotFound(false);
        setSearchResults([]);
        setCurrentPage(1);
        fetchEmpruntDatesForUnavailableTools(tools);
    };

    const getEmptyResultsMessage = () => {
        if (notFound && searchQuery.trim()) {
            return {
                title: "0 résultats",
                subtitle: `Aucun outil ne correspond à votre recherche : "${searchQuery}"`,
                isNotFound: true
            };
        }

        if (!notFound && searchResults.length > 0 && filteredTools.length === 0) {
            const filterText = activeFilter === 'available' ? 'disponible immédiatement' : 'disponible prochainement';
            return {
                title: "0 résultats",
                subtitle: `Aucun outil correspondant à "${searchQuery}" n'est ${filterText}`,
                isNotFound: false
            };
        }

        return null;
    };

    const totalPages = Math.ceil(filteredTools.length / toolsPerPage);
    const indexOfLastTool = currentPage * toolsPerPage;
    const indexOfFirstTool = indexOfLastTool - toolsPerPage;
    const currentTools = filteredTools.slice(indexOfFirstTool, indexOfLastTool);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
            const toolsGrid = document.querySelector('.only-scroll');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
            const toolsGrid = document.querySelector('.only-scroll');
            if (toolsGrid) {
                toolsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    };

    const goToPage = (pageNumber) => {
        setCurrentPage(pageNumber);
        const toolsGrid = document.querySelector('.only-scroll');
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

    if (loading) {
        return <div className="loading">Chargement des outils...</div>;
    }

    if (error) {
        return <div className="error">Erreur: {error}</div>;
    }

    const emptyMessage = getEmptyResultsMessage();

    return (
        <div className="user-tools-container">
            {tools.length === 0 ? (
                <div className="empty-tools-message">
                    <p>Aucun outil n'est à disposition</p>
                </div>
            ) : (
                <div className="only-scroll">
                    {searching && !notFound ? (
                        <div className="search-box">
                            <div className="search-container-result">
                                <input
                                    type="text"
                                    placeholder="Perceuse, tondeuse, scie sauteuse..."
                                    value={searchQuery}
                                    onChange={handleSearchInputChange}
                                    onKeyPress={handleKeyPress}
                                    className="search-input"
                                />
                                <div
                                    className="search-icon"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleSearch();
                                    }}
                                    style={{ cursor: 'pointer', padding: '5px' }}
                                >
                                    <Search className="h-5 w-5 text-gray-700" onClick={handleSearch} />
                                </div>
                            </div>
                            <div className="search-container-filtre">
                                <div
                                    className={`search-btn-filtre ${activeFilter === 'all' ? 'search-btn-filtre-selected' : ''}`}
                                    onClick={filterToolsAll}
                                >
                                    <p>Tous les outils</p>
                                </div>
                                <div
                                    className={`search-btn-filtre ${activeFilter === 'available' ? 'search-btn-filtre-selected' : ''}`}
                                    onClick={filterToolsAvailable}
                                >
                                    <p>Disponible immédiatement</p>
                                </div>
                                <div
                                    className={`search-btn-filtre ${activeFilter === 'coming-soon' ? 'search-btn-filtre-selected' : ''}`}
                                    onClick={filterToolsComingSoon}
                                >
                                    <p>Disponible prochainement</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="search-container">
                            <input
                                type="text"
                                placeholder="Perceuse, tondeuse, scie sauteuse..."
                                value={searchQuery}
                                onChange={handleSearchInputChange}
                                onKeyPress={handleKeyPress}
                                className="search-input"
                            />
                            <div
                                className="search-icon"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleSearch();
                                    setActiveFilter('all');
                                }}
                                style={{ cursor: 'pointer', padding: '5px' }}
                            >
                                <Search className="h-5 w-5 text-gray-700" onClick={handleSearch} />
                            </div>
                        </div>
                    )}

                    <div className="tools-grid">
                        {currentTools.map((tool) => (
                            <div key={tool.id} style={{ display: 'flex', flexDirection: 'column' }}>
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
                                                <div className="tool-status">
                                                    <span className={`status-indicator ${tool.disponible ? 'available' : 'unavailable'}`}>
                                                        {tool.disponible
                                                            ? 'Disponible'
                                                            : `Emprunté${empruntDates[tool.id] ? ` jusqu'au ${empruntDates[tool.id]}` : ''}`
                                                        }
                                                    </span>
                                                    <div onClick={() => goToToolDetails(tool)}>
                                                        <span className="status-indicator savoir-plus">
                                                            en savoir plus
                                                            <div
                                                                className='btn-circle'
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                <ArrowRight size={13} />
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

                    {filteredTools.length === 0 && emptyMessage && !isSearching && (
                        <div
                            className="no-results-message"
                            style={{ textAlign: 'center', padding: '2rem', color: '#666', marginTop: '-15px' }}
                        >
                            <p className="titre-zero-resul">{emptyMessage.title}</p>
                            <p className="sous-titre-zero-resul">
                                {emptyMessage.subtitle}
                            </p>
                            <button
                                onClick={!notFound ? filterToolsAll : resetToAllTools}
                                className="btn-outil-dispo"
                            >
                                Explorez tous les outils disponibles
                                <ArrowRight size={20} />
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default AllTools;
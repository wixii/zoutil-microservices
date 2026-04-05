import React, {useState, useEffect, useRef} from 'react';
import { useNavigate } from 'react-router-dom';
import {useAuth} from "../context/AuthContext";
import {
    CircleCheck,
    CirclePlus,
    MoveRight,
    Package2,
    PackageOpen,
    Pencil,
    Search
} from "lucide-react";
import '../css/espacePerso.css'
import espacePerso from '../assets/image/espace-perso.png';
import {useHamburgerMenu} from '../script/Actions';
import MenuEspace from "../compoments/menuEspace";
import { API_ENDPOINTS } from "../config/api";

function MonEspace() {
    const router = useNavigate();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    const { currentUser, logout } = useAuth();

    const [selectedAccueil, setSelectedAccueil] = useState(true);
    const [selectedPret, setSelectedPret] = useState(false);
    const [selectedEmprunt, setSelectedEmprunt] = useState(false);

    const accueilRef = useRef<HTMLDivElement>(null);
    const preterOutilRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const init = async () => {
            const user = localStorage.getItem('user');

            if (user) {
                setUserData(JSON.parse(user));
                await Promise.all([
                    fetchOutil(),
                    fetchEnAttente(),
                    fetchEnCours()
                ]);
            } else {
                router('/connexion');
            }

            setLoading(false);
        };

        init();
    }, [router, currentUser]);

    useHamburgerMenu();

    const [nbOutils, setNbOutils] = useState<number>(0);
    const [nbAttente, setNbAttente] = useState<number>(0);
    const [nbEmprunt, setNbEmprunt] = useState<number>(0);

    const fetchOutil = async () => {
        try {
            const response = await fetch(
                `${API_ENDPOINTS.tools}/outil/utilisateur/${currentUser?.id}/nombre`,
                {
                    credentials: 'include'
                }
            );
            if (response.ok) {
                const nbOutil = await response.json();
                setNbOutils(nbOutil);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération de l\'outil:', error);
        }
    };

    const fetchEnAttente = async () => {
        try {
            const response = await fetch(
                `${API_ENDPOINTS.borrows}/emprunt/utilisateur/${currentUser?.id}/en-attente`,
                {
                    credentials: 'include'
                }
            );
            if (response.ok) {
                const empruntsAttente = await response.json();
                setNbAttente(Array.isArray(empruntsAttente) ? empruntsAttente.length : 0);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des emprunts en attente:', error);
        }
    };

    const fetchEnCours = async () => {
        try {
            const response = await fetch(
                `${API_ENDPOINTS.borrows}/emprunt/utilisateur/${currentUser?.id}/en-cours`,
                {
                    credentials: 'include'
                }
            );
            if (response.ok) {
                const empruntsEnCours = await response.json();
                setNbEmprunt(Array.isArray(empruntsEnCours) ? empruntsEnCours.length : 0);
            }
        } catch (error) {
            console.error('Erreur lors de la récupération des emprunts en cours:', error);
        }
    };

    const goAccueil = () => {
        router('/');
    };

    const goEmpruntEnAttente = () => {
        router('/emprunt-en-attente');
    }

    const goEmpruntEnCours = () => {
        router('/emprunt-en-cours');
    }

    const goAccueilPreter = () => {
        sessionStorage.setItem('scrollToPretOutil', 'true');
        router('/');
    };

    const goAccueilRecherche = () => {
        sessionStorage.setItem('scrollToRecherche', 'true');
        router('/');
    };

    const goInscription = () => {
        router('/inscription');
    }

    const goConnexion = () => {
        router('/connexion');
    }

    const goMonEspace = () => {
        router('/espace');
    }

    const goAjoutOutil = () => {
        router('/ajoutOutils');
    }

    const goEditProfil = () => {
        router('/editProfil');
    }

    const goLogout = () => {
        logout();
        goAccueil();
    }

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    if (!userData) {
        return null;
    }

    return (
        <div className="mon-espace">

            <MenuEspace/>

            <div className="espace-container">
                <div className="espace-container-action">
                    <h2>Bonjour {currentUser?.pseudo} !!</h2>

                    <div className="espace-container-action-gestion">
                        <div className="box-gestion pret" onClick={goEmpruntEnCours}>
                            <p>Mes emprunts en cours</p>
                            <Package2 size={35}/>
                            <div className="box-gestion-btn">
                                Gérer
                                <MoveRight size={13} />
                            </div>
                        </div>
                        <div className="box-gestion emprunt" onClick={goEmpruntEnAttente}>
                            <p>Mes emprunts en attentes</p>
                            <PackageOpen size={35}/>
                            <div className="box-gestion-btn">
                                Gérer
                                <MoveRight size={13} />
                            </div>
                        </div>
                    </div>

                    <div className="espace-container-btn-action">
                        <div className="btn-action first">
                            Actions rapides
                        </div>
                        <div className="btn-action autre" onClick={goAjoutOutil}>
                            <CirclePlus size={18}/>
                            Ajouter un nouvel outil
                        </div>
                        <div className="btn-action autre" onClick={goAccueilPreter}>
                            <CircleCheck size={18}/>
                            Valider les demandes en attente
                        </div>
                        <div className="btn-action autre" onClick={goAccueilRecherche}>
                            <Search size={18}/>
                            Rechercher un outil à emprunter
                        </div>
                        <div className="btn-action autre" onClick={goEditProfil}>
                            <Pencil size={18}/>
                            Editer mon profil
                        </div>
                    </div>
                </div>

                <div className="espace-container-stat">
                    <div className="box-stat outil">
                        <p className="nb-stat outil">{nbOutils}</p>
                        <p>outils <br/>proposés</p>
                    </div>
                    <div className="box-stat demande">
                        <p className="nb-stat demande">{nbAttente}</p>
                        <p>demande en attente</p>
                    </div>
                    <div className="box-stat emprunt">
                        <p className="nb-stat emprunt">{nbEmprunt}</p>
                        <p>emprunts en cours</p>
                    </div>
                </div>

                <div className="espace-container-img">
                    <img className="logo-img" src={espacePerso} alt="Logo Zoutil"/>
                </div>
            </div>
        </div>
    );
}

export default MonEspace;
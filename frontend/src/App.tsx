import React, {useEffect, useRef, useState} from 'react';
import logo from './assets/image/logo-zoutil.png';
import hamburger from './assets/image/hamburger.png';
import {Route, Routes, useLocation, useNavigate} from 'react-router-dom';
import './css/App.css';
import outil1 from './assets/image/outils-1.jpg';
import outil2 from './assets/image/outils-2.jpg';
import outil3 from './assets/image/outils-3.jpg';
import outil4 from './assets/image/outils-4.jpg';
import outil5 from './assets/image/outils-5.jpg';
import Connexion from './page/connexion';
import {Bell, CirclePlus, EyeOff, Search, User} from 'lucide-react';
import Inscription from './page/inscription';
import Espace from './page/espacePerso';
import AjoutOutil from './page/ajoutOutils';
import {useHamburgerMenu} from './script/Actions';
import {AuthProvider, useAuth} from './context/AuthContext';
import UserTools from "./page/UserTools";
import AllTools from "./page/AllTools";
import EnSavoirPlus from "./page/enSavoirPlus";
import VoirDemandes from "./page/voirDemandes";
import EditTool from "./page/editTool";
import EditProfile from "./page/editProfile";
import EmpruntEnAttente from "./page/empruntEnAttente";
import EmpruntEnCours from "./page/empruntEnCours";
// import Notification from "./page/notification";
import InfoPret from "./page/infoPret";


function HomePage() {
    const router = useNavigate();
    const { isLoggedIn, currentUser, logout } = useAuth();

    const [searchQuery, setSearchQuery] = useState('');

    const [selectedAccueil, setSelectedAccueil] = useState(true);
    const [selectedPret, setSelectedPret] = useState(false);
    const [selectedEmprunt, setSelectedEmprunt] = useState(false);

    useHamburgerMenu();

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

    const handleCommencerClick = () => {
        if (!isLoggedIn) {
            goConnexion();
        }
        else{
            scrollToEmprunterOutil()
        }
    };

    const searchContainerStyle = {
        position: 'relative',
        width: '100%',
        display: 'flex',
        justifyContent: 'center'
    };

    const iconStyle = {
        position: 'absolute',
        right: '15px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        pointerEvents: 'none'
    };

    // const goNotif = (): void => {
    //     router('/notif');
    // }

    const accueilRef = useRef<HTMLDivElement>(null);

    const scrollToAccueil = (): void => {
        if (accueilRef.current) {
            setSelectedAccueil(true);
            setSelectedPret(false);
            setSelectedEmprunt(false);
            accueilRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const preterOutilRef = useRef<HTMLDivElement>(null);

    const scrollToPreterOutil = (): void => {
        if (preterOutilRef.current) {
            setSelectedPret(true);
            setSelectedEmprunt(false);
            setSelectedAccueil(false);
            preterOutilRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const emprunterOutilRef = useRef<HTMLDivElement>(null);

    const scrollToEmprunterOutil = (): void => {
        if (emprunterOutilRef.current) {
            setSelectedPret(false);
            setSelectedEmprunt(true);
            setSelectedAccueil(false);
            emprunterOutilRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        const shouldScroll = sessionStorage.getItem('scrollToPretOutil');
        const shouldScrollRecherche = sessionStorage.getItem('scrollToRecherche');

        if (shouldScroll === 'true' && preterOutilRef.current) {
            const timer = setTimeout(() => {
                preterOutilRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                sessionStorage.removeItem('scrollToPretOutil');
            }, 200);

            return () => clearTimeout(timer);
        }

        if (shouldScrollRecherche === 'true' && emprunterOutilRef.current) {
            const timer = setTimeout(() => {
                emprunterOutilRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

                sessionStorage.removeItem('scrollToRecherche');
            }, 200);

            return () => clearTimeout(timer);
        }
    }, []);

    return (
        <>
            <div className="header" style={{background:'#fff', position: 'fixed',alignSelf:'center', top: 0, width: '100%', zIndex: 1000}}>
                <div className="nav-petit" style={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                    <div className="nav">
                        <div className="nav-likns">
                            <button className="btn-navbar" onClick={scrollToAccueil}>
                                Accueil
                            </button>
                            <button className="btn-navbar" onClick={scrollToEmprunterOutil}>
                                Emprunter un outil
                            </button>
                            <button
                                className="btn-navbar"
                                onClick={scrollToPreterOutil}
                            >
                                Prêter un outil
                            </button>
                        </div>
                        <img src={hamburger} width="10px" className="menu-hamburger" id="burger" alt="Menu"
                             style={{marginRight: '10px'}}/>
                    </div>
                    <div className="logo">
                        <img className="logo-img" src={logo} alt="Logo Zoutil"/>
                    </div>
                </div>

                <div className="nav-grand">
                    <div className="nav">
                        <div className="nav-likns">
                            <button className="btn-navbar" onClick={scrollToAccueil}>
                                Accueil
                            </button>
                            <button className="btn-navbar" onClick={scrollToEmprunterOutil}>
                                Emprunter un outil
                            </button>
                            <button
                                className="btn-navbar"
                                onClick={scrollToPreterOutil}
                            >
                                Prêter un outil
                            </button>
                        </div>
                        <img src={hamburger} width="10px" className="menu-hamburger" id="burger" alt="Menu"/>
                    </div>
                </div>

                <div>
                    {isLoggedIn ? (
                        <div className="user-actions">
                            {/*<div className="btn-notif-menu" onClick={goNotif}>*/}
                            {/*    <Bell size={25}/>*/}
                            {/*</div>*/}

                            <div className="connexion-inscription" onClick={goMonEspace}>
                                <User size={18}/>
                                <button className="btn-mon-espace">
                                    Mon espace
                                </button>
                            </div>
                        </div>

                    ) : (
                        <div className="connexion-inscription">
                            <button className="btn-connexion-inscription" onClick={goConnexion}>
                                Se connecter / S'inscrire
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <div className="body" ref={accueilRef}>
                <div className="acceuil">
                    <div className="container-texte-presentation">
                        <p className="titre">
                            Cultivons l'entraide, un outil à la fois
                        </p>
                        <p className="sous-titre">
                            Prêtez vos outils. Empruntez ceux des autres. Construisons une communauté plus forte
                            et plus durable
                            !
                        </p>
                        <div className="commencer">
                            <button className="btn-commencer" onClick={handleCommencerClick}>
                                {isLoggedIn ? `Découvrir →` : 'Commencer →'}
                            </button>
                        </div>
                    </div>

                    <div className="carousel">
                        <div className="carousel-container">
                            <div className="carousel-track">
                                {/* Premier ensemble d'images */}
                                <div className="carousel-inner">
                                    <img src={outil1} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil2} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil3} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil4} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil5} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>

                                {/* Deuxième ensemble d'images (dupliqué pour créer un défilement infini) */}
                                <div className="carousel-inner">
                                    <img src={outil1} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil2} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil3} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil4} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                                <div className="carousel-inner">
                                    <img src={outil5} alt="outil"/>
                                    <div className="green-overlay"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="emprunter-outil" ref={emprunterOutilRef}>
                    <div className="zone-texte-emprunt">
                        <p className="titre-pret">TROUVEZ L’OUTIL dont vous avez besoin</p>
                    </div>
                    <p className="sous-titre">
                        Recherchez par nom d’outil ou par description
                    </p>

                    <div className="outil-user">
                        <AllTools/>
                    </div>

                </div>

                <div className="preter-outil" ref={preterOutilRef}>
                    <div className="zone-texte-pret">
                        <p className="titre-pret">MES prêts</p>
                    </div>
                    {currentUser && (
                        <div className="btn-ajout-outil" onClick={goAjoutOutil}>
                        <p>Ajouter un nouvel outil</p>
                            <CirclePlus size={18}/>
                        </div>
                    )}

                    <div className="outil-user">
                        <UserTools/>
                    </div>

                </div>
            </div>
        </>
    );
}

function App() {
    return (
        <div className="App">
            <AuthProvider>
                <Routes>
                    <Route path="/connexion" element={<Connexion/>}/>
                    <Route path="/inscription/*" element={<Inscription/>}/>
                    <Route path="/ajoutOutils/*" element={<AjoutOutil/>}/>
                    <Route path="/espace" element={<Espace/>}/>
                    <Route path="/editProfil" element={<EditProfile/>}/>
                    <Route path="/" element={<HomePage/>}/>
                    <Route path="/en-savoir-plus/:toolId" element={<EnSavoirPlus />} />
                    <Route path="/voir-demande/:toolId" element={<VoirDemandes />} />
                    <Route path="/edit-tool/:toolId" element={<EditTool/>}/>
                    <Route path="/emprunt-en-attente" element={<EmpruntEnAttente/>}/>
                    <Route path="/emprunt-en-cours" element={<EmpruntEnCours/>}/>
                    {/* <Route path="/notif" element={<Notification/>}/> */}
                    <Route path="/info-pret/:toolId" element={<InfoPret/>}/>
                </Routes>
            </AuthProvider>
        </div>
    );
}


export default App;

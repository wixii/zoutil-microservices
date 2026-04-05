import hamburger from "../assets/image/hamburger.png";
import logo from "../assets/image/logo-zoutil.png";
import {Bell, LogOut, User} from "lucide-react";
import React from "react";
import {useHamburgerMenu} from "../script/Actions";
import {useNavigate} from "react-router-dom";

import '../css/App.css'
import {useAuth} from "../context/AuthContext";

function MenuEspace() {
    const router = useNavigate();

    useHamburgerMenu();

    const goMonEspace = (): void => {
        router('/espace');
    }

    const goConnexion = (): void => {
        router('/connexion');
    }

    const goAccueil = () => {
        router('/');
    }

    const goNotif = (): void => {
        router('/notif');
    }

    const { isLoggedIn, currentUser, logout } = useAuth();

    const goLogout = () => {
        logout();
        goAccueil();
    }

    const goAccueilPreter = () => {
        sessionStorage.setItem('scrollToPretOutil', 'true');
        router('/');
    };

    const goAccueilRecherche = () => {
        sessionStorage.setItem('scrollToRecherche', 'true');
        router('/');
    };

    return (
        <div className="header" style={{
            background: '#fff',
            position: 'fixed',
            alignSelf: 'center',
            top: 0,
            width: '100%',
            zIndex: 1000
        }}>
            <div className="nav-petit"
                 style={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center'}}>
                <div className="nav">
                    <div className="nav-likns">
                        <button className="btn-navbar" style={{fontWeight: 'bold'}} onClick={goAccueil}>
                            Accueil
                        </button>
                        <button className="btn-navbar" onClick={goAccueilRecherche}>
                            Emprunter un outil
                        </button>
                        <button
                            className="btn-navbar"
                            onClick={goAccueilPreter}
                        >
                            Prêter un outil
                        </button>
                    </div>
                    <img src={hamburger} width="10px" className="menu-hamburger" id="burger" alt="Menu"
                         style={{marginRight: '10px'}}/>
                </div>
                <div className="logo" onClick={goAccueil}>
                    <img className="logo-img" src={logo} alt="Logo Zoutil"/>
                </div>
            </div>

            <div className="nav-grand">
                <div className="nav">
                    <div className="nav-likns">
                        <button className="btn-navbar" onClick={goAccueil}>
                            Accueil
                        </button>
                        <button className="btn-navbar" onClick={goAccueilRecherche}>
                            Emprunter un outil
                        </button>
                        <button
                            className="btn-navbar"
                            onClick={goAccueilPreter}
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
                        <div className="btn-notif-menu" onClick={goNotif}>
                            <Bell size={25}/>
                        </div>

                        <div className="connexion-inscription" onClick={goLogout}>
                            <button className="btn-mon-espace">
                                Me deconnecter
                            </button>
                            <LogOut size={18}/>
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
    );
}


export default MenuEspace;

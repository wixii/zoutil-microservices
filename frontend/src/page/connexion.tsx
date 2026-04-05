import React, { useState, useEffect } from 'react';
import '../css/connexion.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../context/AuthContext";
import {ArrowLeft, Eye, EyeOff} from "lucide-react";
import { Lock } from 'lucide-react';
import { User } from 'lucide-react';
import { API_ENDPOINTS } from "../config/api";

function Connexion() {
    const navigate = useNavigate();
    const [pseudo, setPseudo] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [pseudoMessage, setPseudoMessage] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState('');

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const { login } = useAuth();

    const goAccueil = () => {
        navigate('/');
    }

    const goInscription = () => {
        navigate('/inscription');
    }

    useEffect(() => {
        if (message && messageType === 'error') {
            const timer = setTimeout(() => {
                setMessage('');
                setMessageType('');
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message, messageType]);

    const handleSubmit = async (e : React.FormEvent) => {
        e.preventDefault();

        if (!pseudo || !password) {
            setMessage('Veuillez remplir tous les champs');
            setMessageType('error');
            return;
        }

        setIsLoading(true);
        setMessage('Tentative de connexion...');
        setMessageType('info');

        try {
            const apiUrl = `${API_ENDPOINTS.users}/utilisateur/connexion`;

            const params = new URLSearchParams();
            params.append('pPseudo', pseudo);
            params.append('pMdp', password);

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json',
                },
                body: params,
                credentials: 'include'
            });

            if (response.ok) {
                const userData = await response.json();

                if (userData && userData.id) {
                    login(userData);

                    setMessage('Connexion réussie!');
                    setMessageType('success');

                    setTimeout(() => {
                        goAccueil();
                    }, 800);
                } else {
                    setMessage('Réponse invalide du serveur');
                    setMessageType('error');
                }
            } else {
                if (response.status === 401) {
                    const errorText = await response.text();
                    console.error('Erreur d\'authentification:', errorText);
                    setMessage('Identifiants incorrects. Vérifiez votre pseudo et mot de passe.');
                } else if (response.status === 404) {
                    setMessage('Service d\'authentification inaccessible');
                } else {
                    const errorText = await response.text();
                    console.error('Erreur lors de la connexion:', response.status, errorText);
                    setMessage(`Erreur ${response.status}: ${errorText || 'Problème de connexion'}`);
                }
                setMessageType('error');
            }
        } catch (error) {
            console.error('Erreur réseau:', error);
            setMessage(`Le serveur est inaccessible. Veuillez vérifier votre connexion et réessayer.`);
            setMessageType('error');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="connexion">
            <div className="font-connexion">
                <div className="green-overlay"></div>
            </div>

            <div className="container-connexion">
                <div className="container-connexion-retour" onClick={goAccueil}>
                    <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
                </div>

                <div className="contenue">
                    <div className="zone-texte">
                        <p className='titre'>Hop hop hop ...</p>
                        <p className='sous-titre'>Qui êtes-vous?</p>
                    </div>

                    <div className="container-formulaire">
                        <p className="titre-connexion">Connexion</p>

                        {message && (
                            <div className={`status-message ${messageType}`}>
                                {message}
                            </div>
                        )}

                        <form className="formulaire-connexion">
                            <div className="form-group-connexion">
                                <div className="password-input-container">
                                    <input
                                        type="text"
                                        id="pseudo"
                                        value={pseudo}
                                        onChange={(e) => setPseudo(e.target.value)}
                                        placeholder="Pseudo"
                                        required
                                        autoComplete="username"
                                    />
                                    <div className="toggle-password-button">
                                        <User size={18}/>
                                    </div>
                                    <p className="erreur-message">
                                        {pseudoMessage}
                                    </p>
                                </div>
                            </div>

                            <div className="form-group-connexion">
                                <div className="password-input-container">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Mot de passe"
                                        required
                                        autoComplete="current-password"
                                    />
                                    {password.length === 0 ?
                                        <div className="toggle-password-button">
                                            <Lock size={18}/>
                                        </div>
                                        :
                                        <button
                                            type="button"
                                            onClick={togglePasswordVisibility}
                                            className="toggle-password-button"
                                            aria-label={showPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                                        >
                                            {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    }
                                </div>
                                {passwordMessage && (
                                    <p className="erreur-message">
                                        {passwordMessage}
                                    </p>
                                )}
                            </div>

                            <div className="form-actions" onClick={handleSubmit}>
                                <button type="submit" className="btn-connexion" disabled={isLoading}>
                                    {isLoading ? 'Connexion...' : 'Se connecter'}
                                </button>
                            </div>

                            <div className="form-links">
                                <a className="create-account">
                                    Pas encore de compte? <span className="text-bold"
                                                                onClick={goInscription}> Inscrivez-vous</span>
                                </a>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Connexion;
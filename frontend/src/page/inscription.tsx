import React, { useState } from 'react';
import '../css/connexion.css';
import Connexion from './connexion';
import { Route, Routes, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AutocompletionAdresse from './AutocompletionAdresse';
import {ArrowLeft, Eye, EyeOff} from "lucide-react";
import { Lock } from 'lucide-react';
import { Mail, User } from 'lucide-react';
import { API_ENDPOINTS } from "../config/api";

function Inscription() {
    const navigate = useNavigate();

    const [pseudo, setPseudo] = useState('');
    const [email, setEmail] = useState('');
    const [adresse, setAdresse] = useState('');
    const [password, setPassword] = useState('');

    const [message, setMessage] = useState('');
    const [passwordMessage, setPasswordMessage] = useState("");
    const [pseudoMessage, setPseudoMessage] = useState("");
    const [emailMessage, setEmailMessage] = useState("");
    const [adresseMessage, setAdresseMessage] = useState("");

    const apiKeyHunter = 'da87079c7d60358f8e4d953450876b7ffdbd88aa';

    const [showPassword, setShowPassword] = useState(false);

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    const goAccueil = () => {
        navigate('/');
    }

    const goConnexion = () => {
        navigate('/connexion');
    }

    const checkEmail = async (email: string) => {
        try {
            setEmailMessage("");

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(
                `${API_ENDPOINTS.users}/utilisateur/email/existe?pEmail=${encodeURIComponent(email)}`,
                {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json'
                    },
                    signal: controller.signal,
                    credentials: 'include'
                }
            );
            clearTimeout(timeoutId);

            if (response.ok) {
                const exists = await response.json();

                if (exists === true) {
                    setEmailMessage("Oups, cet email est déjà pris ! Tu l'as peut-être déjà utilisé ?");
                    return false;
                } else {
                    return true;
                }
            } else {
                console.error('Erreur HTTP:', response.status, response.statusText);
                setEmailMessage("Erreur lors de la vérification de l'email. Veuillez réessayer.");
                return false;
            }
        } catch (error) {
            console.error('Erreur lors de la vérification de l\'email:', error);
            setEmailMessage("Erreur lors de la vérification de l'email. Veuillez réessayer.");
            return false;
        }
    };

    const isEmailFormatValid = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validateEmail = async (email: string) => {
        try {
            const domain = email.split('@')[1];

            try {
                const domainResponse = await axios.get("https://api.hunter.io/v2/domain-search", {
                    params: {
                        domain: domain,
                        api_key: apiKeyHunter
                    }
                });

                const domainResult = domainResponse.data.data;

                if (domainResult.webmail !== true && domainResult.emails.length === 0) {
                    setEmailMessage("Le nom de domaine n'existe pas.");
                    return false;
                }

                const emailResponse = await axios.get("https://api.hunter.io/v2/email-verifier", {
                    params: {
                        email: email,
                        api_key: apiKeyHunter,
                    }
                });

                const result = emailResponse.data.data;

                if (result.result === "undeliverable") {
                    setEmailMessage("Veuillez entrer une adresse email valide.");
                    return false;
                }

                return true;

            } catch (error) {
                console.error('Error validating email:', error);
                setEmailMessage("Erreur lors de la validation de l'email.");
                return false;
            }
        } catch (error) {
            console.error('Unexpected error:', error);
            return false;
        }
    };

    const checkPseudo = async (pseudo:string) => {
        try {
            setPseudoMessage("");

            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(`${API_ENDPOINTS.users}/utilisateur/pseudo/${encodeURIComponent(pseudo)}/existe`, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                },
                signal: controller.signal,
                credentials: 'include'
            });

            clearTimeout(timeoutId);

            if (response.ok) {
                const exists = await response.json();

                if (exists === true) {
                    setPseudoMessage("Ce pseudo est déjà pris. Essayez-en un autre !");
                    return false;
                } else {
                    return true;
                }
            } else {
                console.error('Erreur HTTP:', response.status, response.statusText);
                setPseudoMessage('Erreur lors de la vérification du pseudo. Veuillez réessayer.');
                return false;
            }
        } catch (error) {
            console.error('Erreur lors de la vérification du pseudo:', error);
            setPseudoMessage('Erreur lors de la vérification du pseudo. Veuillez réessayer.');
            return false;
        }
    };

    const isPseudoFormatValid = (pseudo: string) => {
        const pseudoRegex = /^[a-zA-Z0-9-_]+$/;
        return pseudo.length >= 3 && pseudo.length <= 20 && pseudoRegex.test(pseudo);
    };

    const isAddressValid = (address: string): boolean => {
        const hasNumber = /\d+/.test(address);
        const hasStreet = /rue|avenue|boulevard|chemin|impasse|place|route|allée/i.test(address);
        const hasPostCode = /\b\d{5}\b/.test(address);

        return address.length > 10 && hasNumber && hasStreet && hasPostCode;
    };

    const handleAddressSelect = (selectedAddress: string) => {
        setAdresse(selectedAddress);
        setAdresseMessage("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        let isValid = true;

        if (password.length < 8) {
            setPasswordMessage("Ton mot de passe doit contenir au moins 8 caractères");
            isValid = false;
        } else if (!/[!@#$%^&*]/.test(password)) {
            setPasswordMessage("Ton mot de passe est trop facile à deviner, ajoute au moins un caractère spécial.");
            isValid = false;
        } else if (!/[A-Z]/.test(password)) {
            setPasswordMessage("Ton mot de passe est trop facile à deviner, ajoute au moins une majuscule.");
            isValid = false;
        } else {
            setPasswordMessage("");
        }

        if (!isPseudoFormatValid(pseudo)) {
            if (pseudo.length < 3 || pseudo.length > 20) {
                setPseudoMessage("Le pseudo doit contenir entre 3 et 20 caractères.");
            } else {
                setPseudoMessage("Le pseudo ne doit contenir que des lettres, chiffres, tirets ou underscores.");
            }
            isValid = false;
        }
        else {
            const pseudoAvailable = await checkPseudo(pseudo);
            if (!pseudoAvailable) {
                isValid = false;
            }
        }

        if(email.length === 0) {
            setEmailMessage("L'email ne peut pas être vide.");
            isValid = false;
        }
        else if (!isEmailFormatValid(email)) {
            setEmailMessage("Veuillez entrer une adresse email valide.");
            isValid = false;
        } else {
            const emailAvailable = await checkEmail(email);
            if (!emailAvailable) {
                isValid = false;
            } else {
                const isEmailValid = await validateEmail(email);
                if (!isEmailValid) {
                    isValid = false;
                }
            }
        }

        if (!isAddressValid(adresse)) {
            setAdresseMessage("Veuillez entrer une adresse complète et valide");
            isValid = false;
        } else {
            setAdresseMessage("");
        }

        if (isValid) {
            try {
                const params = new URLSearchParams();
                params.append('pPseudo', pseudo);
                params.append('pEmail', email);
                params.append('pAdresse', adresse);
                params.append('pMdp', password);

                const response = await fetch(`${API_ENDPOINTS.users}/utilisateur`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: params,
                    credentials: 'include'
                });

                if (response.ok) {
                    const userData = await response.json();
                    setMessage('Inscription réussie! Redirection en cours...');

                    setTimeout(() => {
                        goConnexion();
                    }, 1500);
                } else {
                    const errorData = await response.text();
                    console.error('Erreur lors de l\'inscription:', errorData);
                    setMessage('Erreur lors de l\'inscription. Veuillez réessayer.');
                }
            } catch (error) {
                console.error('Erreur réseau:', error);
                setMessage('Erreur de connexion au serveur. Veuillez réessayer.');
            }
        }
    }

    return (
        <div className="inscription">
            <Routes>
                <Route path="/connexion" element={<Connexion />} />
                <Route path="/" element={
                    <>
                        <div className="font-inscription">
                            <div className="green-overlay"></div>
                        </div>

                        <div className="container-inscription">
                            <div className="container-inscription-retour" onClick={goAccueil}>
                                <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
                            </div>

                            <div className="contenue">
                                <div className="zone-texte">
                                    <p className='titre'>Hop hop hop ...</p>
                                    <p className='sous-titre'>Qui êtes-vous?</p>
                                </div>

                                <div className="container-formulaire">
                                    <p className="titre-connexion">Inscription</p>

                                    {message && (
                                        <div className={`status-message ${message.includes('réussie') ? 'success' : 'error'}`}>
                                            {message}
                                        </div>
                                    )}

                                    <form onSubmit={handleSubmit} className="formulaire-inscription">
                                        <div className="form-group-connexion">
                                            <div className="password-input-container">
                                                <input
                                                    type="text"
                                                    id="pseudo"
                                                    value={pseudo}
                                                    onChange={(e) => setPseudo(e.target.value)}
                                                    placeholder="Pseudo"
                                                    required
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
                                                    type="text"
                                                    id="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    placeholder="Email"
                                                    required
                                                />
                                                <div className="toggle-password-button">
                                                    <Mail size={18}/>
                                                </div>
                                                <p className="erreur-message">
                                                    {emailMessage}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="form-group-connexion">
                                            <div className="password-input-container">
                                                <AutocompletionAdresse
                                                    onAddressSelect={handleAddressSelect}
                                                    selectedAddress={adresse}
                                                />
                                                <p className="erreur-message">
                                                    {adresseMessage}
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

                                        <div className="form-actions">
                                            <button type="submit" className="btn-connexion">M'inscrire</button>
                                        </div>

                                        <div className="form-links">
                                            <a className="create-account">
                                                Déjà un compte? <span className="text-bold"
                                                                      onClick={goConnexion}> Connectez-vous</span>
                                            </a>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </>
                }/>
            </Routes>
        </div>
    );
}

export default Inscription;
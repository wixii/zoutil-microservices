import React, { useState, useEffect, ChangeEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import MenuPrincipal from "../compoments/menuPrincipal";
import '../css/editProfile.css';
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MenuEspace from "../compoments/menuEspace";
import AutocompletionAdresse from './AutocompletionAdresse';
import axios from 'axios';
import { API_ENDPOINTS } from "../config/api";

interface FormData {
    pseudo: string;
    email: string;
    adresse: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

interface ValidationErrors {
    [key: string]: string;
}

interface Message {
    type: 'success' | 'error' | '';
    text: string;
}

const EditProfile: React.FC = () => {
    const { currentUser, login } = useAuth();
    const [formData, setFormData] = useState<FormData>({
        pseudo: '',
        email: '',
        adresse: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState<boolean>(false);
    const [message, setMessage] = useState<Message>({ type: '', text: '' });
    const [showPasswordSection, setShowPasswordSection] = useState<boolean>(false);
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
    const [showCurrentPassword, setShowCurrentPassword] = useState<boolean>(false);
    const [showNewPassword, setShowNewPassword] = useState<boolean>(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

    const router = useNavigate();
    const apiKeyHunter = 'da87079c7d60358f8e4d953450876b7ffdbd88aa';

    useEffect(() => {
        if (currentUser) {
            setFormData(prev => ({
                ...prev,
                pseudo: currentUser.pseudo || '',
                email: currentUser.email || '',
                adresse: currentUser.adresse || ''
            }));
        }
    }, [currentUser]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>): void => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (validationErrors[name]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleAddressSelect = (selectedAddress: string) => {
        setFormData(prev => ({
            ...prev,
            adresse: selectedAddress
        }));
        setValidationErrors(prev => ({
            ...prev,
            adresse: ''
        }));
    };

    const isPseudoFormatValid = (pseudo: string): boolean => {
        const pseudoRegex = /^[a-zA-Z0-9-_]+$/;
        return pseudo.length >= 3 && pseudo.length <= 20 && pseudoRegex.test(pseudo);
    };

    const isEmailFormatValid = (email: string): boolean => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const isAddressValid = (address: string): boolean => {
        const hasNumber = /\d+/.test(address);
        const hasStreet = /rue|avenue|boulevard|chemin|impasse|place|route|allée/i.test(address);
        const hasPostCode = /\b\d{5}\b/.test(address);
        return address.length > 10 && hasNumber && hasStreet && hasPostCode;
    };

    const isPasswordStrong = (password: string): { isValid: boolean; message: string } => {
        if (password.length < 8) {
            return { isValid: false, message: "Le mot de passe doit contenir au moins 8 caractères" };
        }
        if (!/[!@#$%^&*]/.test(password)) {
            return { isValid: false, message: "Le mot de passe doit contenir au moins un caractère spécial" };
        }
        if (!/[A-Z]/.test(password)) {
            return { isValid: false, message: "Le mot de passe doit contenir au moins une majuscule" };
        }
        return { isValid: true, message: "" };
    };

    const checkPseudoExists = async (pseudo: string): Promise<boolean> => {
        if (pseudo === currentUser?.pseudo) return false;

        try {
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
                return await response.json();
            } else {
                console.error('Erreur HTTP:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('Erreur lors de la vérification du pseudo:', error);
            return false;
        }
    };

    const checkEmailExists = async (email: string): Promise<boolean> => {
        if (email === currentUser?.email) return false;

        try {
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
                return await response.json();
            } else {
                console.error('Erreur HTTP:', response.status, response.statusText);
                return false;
            }
        } catch (error) {
            console.error('Erreur lors de la vérification de l\'email:', error);
            return false;
        }
    };

    const validateEmailWithHunter = async (email: string): Promise<{ isValid: boolean; message: string }> => {
        try {
            const domain = email.split('@')[1];

            const domainResponse = await axios.get("https://api.hunter.io/v2/domain-search", {
                params: {
                    domain: domain,
                    api_key: apiKeyHunter
                }
            });

            const domainResult = domainResponse.data.data;

            if (domainResult.webmail !== true && domainResult.emails.length === 0) {
                return { isValid: false, message: "Le nom de domaine n'existe pas" };
            }

            const emailResponse = await axios.get("https://api.hunter.io/v2/email-verifier", {
                params: {
                    email: email,
                    api_key: apiKeyHunter,
                }
            });

            const result = emailResponse.data.data;

            if (result.result === "undeliverable") {
                return { isValid: false, message: "Veuillez entrer une adresse email valide" };
            }

            return { isValid: true, message: "" };

        } catch (error) {
            console.error('Erreur lors de la validation de l\'email:', error);
            return { isValid: false, message: "Erreur lors de la validation de l'email" };
        }
    };

    const validateForm = async (): Promise<boolean> => {
        const errors: ValidationErrors = {};
        let isValid = true;

        if (!formData.pseudo.trim()) {
            errors.pseudo = 'Le pseudo est requis';
            isValid = false;
        } else if (!isPseudoFormatValid(formData.pseudo)) {
            if (formData.pseudo.length < 3 || formData.pseudo.length > 20) {
                errors.pseudo = 'Le pseudo doit contenir entre 3 et 20 caractères';
            } else {
                errors.pseudo = 'Le pseudo ne doit contenir que des lettres, chiffres, tirets ou underscores';
            }
            isValid = false;
        } else {
            const pseudoExists = await checkPseudoExists(formData.pseudo);
            if (pseudoExists) {
                errors.pseudo = 'Ce pseudo est déjà utilisé par un autre utilisateur';
                isValid = false;
            }
        }

        if (!formData.email.trim()) {
            errors.email = 'L\'email est requis';
            isValid = false;
        } else if (!isEmailFormatValid(formData.email)) {
            errors.email = 'Format d\'email invalide';
            isValid = false;
        } else {
            const emailExists = await checkEmailExists(formData.email);
            if (emailExists) {
                errors.email = 'Cet email est déjà utilisé par un autre utilisateur';
                isValid = false;
            } else {
                const emailValidation = await validateEmailWithHunter(formData.email);
                if (!emailValidation.isValid) {
                    errors.email = emailValidation.message;
                    isValid = false;
                }
            }
        }

        if (!formData.adresse.trim()) {
            errors.adresse = 'L\'adresse est requise';
            isValid = false;
        } else if (!isAddressValid(formData.adresse)) {
            errors.adresse = 'Veuillez entrer une adresse complète et valide (numéro, rue, code postal)';
            isValid = false;
        }

        if (showPasswordSection) {
            if (!formData.currentPassword) {
                errors.currentPassword = 'Le mot de passe actuel est requis';
                isValid = false;
            }

            if (formData.newPassword) {
                const passwordValidation = isPasswordStrong(formData.newPassword);
                if (!passwordValidation.isValid) {
                    errors.newPassword = passwordValidation.message;
                    isValid = false;
                }
            }

            if (formData.newPassword !== formData.confirmPassword) {
                errors.confirmPassword = 'Les mots de passe ne correspondent pas';
                isValid = false;
            }
        }

        setValidationErrors(errors);
        return isValid;
    };

    const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>): Promise<void> => {
        e.preventDefault();

        setLoading(true);
        setMessage({ type: '', text: '' });

        const isFormValid = await validateForm();

        if (!isFormValid) {
            setMessage({ type: 'error', text: 'Veuillez corriger les erreurs dans le formulaire' });
            setLoading(false);
            return;
        }

        try {
            const updateData = new URLSearchParams();
            updateData.append('pPseudo', formData.pseudo);
            updateData.append('pEmail', formData.email);
            updateData.append('pAdresse', formData.adresse);

            if (showPasswordSection && formData.newPassword) {
                updateData.append('pCurrentMdp', formData.currentPassword);
                updateData.append('pNewMdp', formData.newPassword);
            }

            const response = await fetch(`${API_ENDPOINTS.users}/utilisateur`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                credentials: 'include',
                body: updateData,
            });

            if (response.ok) {
                const updatedUser = await response.json();

                login(updatedUser);

                setFormData(prev => ({
                    ...prev,
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                }));
                setShowPasswordSection(false);

                setMessage({ type: 'success', text: 'Profil mis à jour avec succès!' });
            } else {
                const errorText = await response.text();
                setMessage({ type: 'error', text: errorText || 'Erreur lors de la mise à jour' });
            }
        } catch (error) {
            console.error('Erreur:', error);
            setMessage({ type: 'error', text: 'Erreur de connexion au serveur' });
        } finally {
            setLoading(false);
        }
    };

    const goMonEspace = () => {
        router('/espace');
    }

    const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
        switch (field) {
            case 'current':
                setShowCurrentPassword(!showCurrentPassword);
                break;
            case 'new':
                setShowNewPassword(!showNewPassword);
                break;
            case 'confirm':
                setShowConfirmPassword(!showConfirmPassword);
                break;
        }
    };

    if (!currentUser) {
        return (
            <div className="edit-profile">
                <MenuPrincipal />
                <div className="container-edit-profile">
                    <p>Vous devez être connecté pour accéder à cette page.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="edit-profile">
            <MenuEspace/>

            <div className="retour" onClick={goMonEspace}>
                <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
            </div>

            <div className="container-edit-profile">

                <div className="profile-header">
                    <h1>Modifier mon profil</h1>
                    <p>Mettez à jour vos informations personnelles</p>
                </div>

                {message.text && (
                    <div className={`message ${message.type}`}>
                        {message.text}
                    </div>
                )}

                <div className="profile-form">
                    <div className="form-section">
                        <h2>Informations personnelles</h2>

                        <div className="form-group">
                            <label htmlFor="pseudo">Pseudo *</label>
                            <input
                                type="text"
                                id="pseudo"
                                name="pseudo"
                                value={formData.pseudo}
                                onChange={handleInputChange}
                                className={validationErrors.pseudo ? 'error' : ''}
                                placeholder="Votre pseudo (3-20 caractères, lettres, chiffres, - ou _)"
                            />
                            {validationErrors.pseudo && (
                                <span className="error-message">{validationErrors.pseudo}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email *</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className={validationErrors.email ? 'error' : ''}
                                placeholder="votre@email.com"
                            />
                            {validationErrors.email && (
                                <span className="error-message">{validationErrors.email}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="adresse">Adresse *</label>
                            <AutocompletionAdresse
                                onAddressSelect={handleAddressSelect}
                                selectedAddress={formData.adresse}
                            />
                            {validationErrors.adresse && (
                                <span className="error-message">{validationErrors.adresse}</span>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <div className="password-section-header">
                            <h2>Mot de passe</h2>
                            <button
                                type="button"
                                className="toggle-password-btn"
                                onClick={() => setShowPasswordSection(!showPasswordSection)}
                            >
                                {showPasswordSection ? 'Annuler le changement' : 'Changer le mot de passe'}
                            </button>
                        </div>

                        {showPasswordSection && (
                            <div className="password-fields">
                                <div className="form-group">
                                    <label htmlFor="currentPassword">Mot de passe actuel *</label>
                                    <div className="password-input-container">
                                        <input
                                            type={showCurrentPassword ? "text" : "password"}
                                            id="currentPassword"
                                            name="currentPassword"
                                            value={formData.currentPassword}
                                            onChange={handleInputChange}
                                            className={validationErrors.currentPassword ? 'error' : ''}
                                            placeholder="Votre mot de passe actuel"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => togglePasswordVisibility('current')}
                                            className="toggle-password-button"
                                            aria-label={showCurrentPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                                        >
                                            {showCurrentPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    </div>
                                    {validationErrors.currentPassword && (
                                        <span className="error-message">{validationErrors.currentPassword}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="newPassword">Nouveau mot de passe *</label>
                                    <div className="password-input-container">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            id="newPassword"
                                            name="newPassword"
                                            value={formData.newPassword}
                                            onChange={handleInputChange}
                                            className={validationErrors.newPassword ? 'error' : ''}
                                            placeholder="Min. 8 caractères, 1 majuscule, 1 caractère spécial"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => togglePasswordVisibility('new')}
                                            className="toggle-password-button"
                                            aria-label={showNewPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                                        >
                                            {showNewPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    </div>
                                    {validationErrors.newPassword && (
                                        <span className="error-message">{validationErrors.newPassword}</span>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe *</label>
                                    <div className="password-input-container">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            value={formData.confirmPassword}
                                            onChange={handleInputChange}
                                            className={validationErrors.confirmPassword ? 'error' : ''}
                                            placeholder="Confirmez votre nouveau mot de passe"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => togglePasswordVisibility('confirm')}
                                            className="toggle-password-button"
                                            aria-label={showConfirmPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                                        >
                                            {showConfirmPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                        </button>
                                    </div>
                                    {validationErrors.confirmPassword && (
                                        <span className="error-message">{validationErrors.confirmPassword}</span>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="save-btn"
                            disabled={loading}
                            onClick={handleSubmit}
                        >
                            {loading ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditProfile;
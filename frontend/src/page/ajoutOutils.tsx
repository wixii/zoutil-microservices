import {Route, Routes, useNavigate} from "react-router-dom";
import React, {useRef, useState} from "react";
import {useAuth} from "../context/AuthContext";
import '../css/ajoutOutils.css';
import {ArrowLeft, CircleCheck, ImagePlus, X} from "lucide-react";
import Accueil from '../App';
import {useHamburgerMenu} from "../script/Actions";
import MenuPrincipal from "../compoments/menuPrincipal";
import {API_ENDPOINTS} from "../config/api";

function AjoutOutils(){
    const router = useNavigate();

    const [nomOutil, setNomOutil] = useState("");
    const [descOutil, setDescOutil] = useState("");
    const [message, setMessage] = useState<string | null>(null);

    const { isLoggedIn, currentUser, logout } = useAuth();

    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useHamburgerMenu();

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const validateFile = (file: File): boolean => {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!validTypes.includes(file.type)) {
            setError('Format de fichier non accepté. Utilisez JPG, JPEG ou PNG.');
            return false;
        }

        const maxSize = 25 * 1024 * 1024;
        if (file.size > maxSize) {
            setError('Le fichier est trop volumineux. La taille maximale est de 5 Mo.');
            return false;
        }

        return true;
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setError(null);
        const fileList = event.target.files;

        if (fileList && fileList.length > 0) {
            const file = fileList[0];

            if (validateFile(file)) {
                setSelectedImage(file);

                const objectUrl = URL.createObjectURL(file);
                setPreviewUrl(objectUrl);
            }
        }
    };

    const removeImage = () => {
        setSelectedImage(null);
        setPreviewUrl(null);
        setError(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const creatTool = async () => {
        if (!nomOutil.trim()) {
            setError('Veuillez saisir un nom pour l\'outil');
            return;
        }

        if (!descOutil.trim()) {
            setError('Veuillez saisir une description pour l\'outil');
            return;
        }

        if (!selectedImage) {
            setError('Veuillez sélectionner une image pour l\'outil');
            return;
        }

        if (!currentUser || !currentUser.id) {
            setError('Vous devez être connecté pour ajouter un outil');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('pNom', nomOutil);
            formData.append('pDesc', descOutil);
            formData.append('pUserId', currentUser.id.toString());
            formData.append('pImage', selectedImage);

            const response = await fetch(`${API_ENDPOINTS.tools}/outil`, {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });

            if (response.ok) {
                const outilData = await response.json();
                setMessage('Outil ajouté avec succès!');
                setNomOutil('');
                setDescOutil('');
                removeImage();
            } else {
                const errorText = await response.text();
                console.error('Erreur lors de l\'ajout:', errorText);
                setError('Erreur lors de l\'ajout de l\'outil. Veuillez réessayer.');
            }
        } catch (error) {
            console.error('Erreur réseau:', error);
            setError('Erreur de connexion au serveur. Veuillez réessayer.');
        }
    };

    const goAccueilPreter = () => {
        sessionStorage.setItem('scrollToPretOutil', 'true');
        router('/');
    };


    return (
        <div className="ajout-outils">
            <Routes>
                <Route path="/App" element={<Accueil/>}/>
                <Route path="/" element={
                    <>
                        <MenuPrincipal />

                        <div className="retour" onClick={goAccueilPreter}>
                            <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
                            <p>Retour à Mes Prêts</p>
                        </div>

                        <div className="container-texte-outils">
                            <p className="titre">
                                Ajouter un nouvel outil
                            </p>
                            <p className="sous-titre">
                                Partagez votre équipement avec la communauté en quelques étapes simples
                            </p>
                        </div>

                        {message && (
                            <div className="success-message" style={{
                                backgroundColor: '#606C38',
                                color: 'white',
                                padding: '10px',
                                marginBottom: '20px',
                                borderRadius: '5px',
                                textAlign: 'center'
                            }}>
                                {message}
                            </div>
                        )}

                        {error && (
                            <div className="error-message" style={{
                                backgroundColor: '#f44336',
                                color: 'white',
                                padding: '10px',
                                marginBottom: '20px',
                                borderRadius: '5px',
                                textAlign: 'center'
                            }}>
                                {error}
                            </div>
                        )}

                        <div className="container-form-ajout">
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'flex-start',
                                justifyContent: 'flex-start'
                            }}>
                                <div className="flex flex-col items-start justify-start">
                                    {!previewUrl ? (
                                        <>
                                            <div
                                                onClick={handleButtonClick}
                                                className="form-ajout-gauche">
                                                <div className="flex flex-col items-center">
                                                    <ImagePlus size={80} className="text-gray-400"/>
                                                    <input
                                                        type="file"
                                                        style={{display: 'none'}}
                                                        ref={fileInputRef}
                                                        onChange={handleFileChange}
                                                        accept=".jpg,.jpeg,.png"
                                                        className="hidden"/>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <div
                                            onClick={handleButtonClick}
                                            className="form-ajout-gauche">
                                            <div className="flex flex-col items-center">
                                                <img
                                                    src={previewUrl}
                                                    alt="Aperçu"
                                                    style={{width: '310px', height: '360px', borderRadius: '25px'}}
                                                    className="max-w-xs max-h-64 object-contain"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <p className="info-format">Formats acceptés : JPG, JPEG, PNG - Max 25 Mo</p>

                                {previewUrl && (
                                    <div>
                                        <div style={{
                                            display: 'flex',
                                            flexDirection: 'row',
                                            alignItems: 'flex-start',
                                            gap: '20px'
                                        }}>
                                            <button
                                                onClick={removeImage}
                                                className="btn-remove-img"
                                            >
                                                <X size={18} style={{margin: '-2px'}}/>
                                            </button>
                                            <p className="nom-fichier">{selectedImage?.name}</p>
                                        </div>
                                    </div>
                                )
                                }
                            </div>

                            <div className="form-ajout-droite">
                                <div className="form-droite-nom">
                                    <p>Nom de l'outil</p>
                                    <input
                                        placeholder="ex : Perceuse visseuse sans fil"
                                        value={nomOutil}
                                        onChange={(e) => setNomOutil(e.target.value)}
                                        className="input-form-ajout-titre"/>
                                </div>
                                <div className="form-droite-desc">
                                    <p>Descriptif court</p>
                                    <textarea
                                        id="raisonRefus"
                                        value={descOutil}
                                        onChange={(e) => setDescOutil(e.target.value)}
                                        placeholder="Décrivez brièvement l'outil (marque, puissance...)"
                                        className="desc-textarea"
                                        rows={2}
                                        maxLength={50}
                                    />
                                    <div className="character-count">
                                        {descOutil.length}/50 caractères
                                    </div>
                                </div>
                                <div className="btn-form-droite" onClick={creatTool}>
                                    <p>Mettre à disposition</p>
                                    <CircleCheck size={18}/>
                                </div>
                            </div>
                        </div>
                    </>
                }/>
            </Routes>
        </div>
    );
}

export default AjoutOutils;
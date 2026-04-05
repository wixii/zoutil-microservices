import { useLocation, useNavigate, useParams } from "react-router-dom";
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Edit, Save, X, Camera, Trash2 } from "lucide-react";
import "../css/editTool.css";
import MenuPrincipal from "../compoments/menuPrincipal";
import { API_ENDPOINTS } from "../config/api";

interface Tool {
    id: number;
    nom: string;
    description?: string;
    image?: string;
    disponible: boolean;
    ownerId?: number;
}

interface LocationState {
    tool?: Tool;
}

function EditTool() {
    const router = useNavigate();
    const { toolId } = useParams<{ toolId: string }>();
    const location = useLocation() as { state: LocationState };

    const [currentTool, setCurrentTool] = useState<Tool | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);

    const [showDeletePopup, setShowDeletePopup] = useState<boolean>(false);
    const [deleting, setDeleting] = useState<boolean>(false);

    const [editedName, setEditedName] = useState<string>("");
    const [editedDescription, setEditedDescription] = useState<string>("");
    const [editedImage, setEditedImage] = useState<string>("");
    const [newImageFile, setNewImageFile] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string>("");

    const { currentUser } = useAuth();

    const fetchToolById = async (id: string): Promise<void> => {
        try {
            const response = await fetch(`${API_ENDPOINTS.tools}/outil/${id}`, {
                credentials: "include",
            });

            if (response.ok) {
                const tool: Tool = await response.json();
                setCurrentTool(tool);
                setEditedName(tool.nom);
                setEditedDescription(tool.description || "");
                setEditedImage(tool.image || "");
            } else {
                console.error("Outil non trouvé");
                router("/espace");
            }
        } catch (error) {
            console.error("Erreur lors de la récupération de l'outil:", error);
            router("/espace");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (location.state && location.state.tool) {
            const tool = location.state.tool;
            setCurrentTool(tool);
            setEditedName(tool.nom);
            setEditedDescription(tool.description || "");
            setEditedImage(tool.image || "");
            setLoading(false);
        } else if (toolId) {
            fetchToolById(toolId);
        } else {
            setLoading(false);
        }
    }, [toolId, location.state]);

    const getImageUrl = (imageData: string): string | null => {
        if (!imageData) return null;

        if (imageData.startsWith("http") || imageData.startsWith("/assets")) {
            return imageData;
        }

        if (imageData.startsWith("/9j/")) {
            return `data:image/jpeg;base64,${imageData}`;
        }

        if (imageData.startsWith("data:image")) {
            return imageData;
        }

        try {
            return `data:image/jpeg;base64,${imageData}`;
        } catch (e) {
            console.error("Erreur de traitement d'image:", e);
            return null;
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setNewImageFile(file);
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                setPreviewImage(result);
            };
            reader.readAsDataURL(file);
        }
    };

    const convertFileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                const base64 = result.split(",")[1];
                resolve(base64);
            };
            reader.onerror = (error) => reject(error);
        });
    };

    const handleSave = async () => {
        if (!currentTool) return;

        setSaving(true);
        try {
            let imageToSend = editedImage;

            if (newImageFile) {
                imageToSend = await convertFileToBase64(newImageFile);
            }

            const updatedTool = {
                id: currentTool.id,
                nom: editedName,
                description: editedDescription,
                image: imageToSend,
                disponible: currentTool.disponible,
                ownerId: currentTool.ownerId,
            };

            const response = await fetch(`${API_ENDPOINTS.tools}/outil/${currentTool.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(updatedTool),
                credentials: "include",
            });

            if (response.ok) {
                const savedTool = await response.json();
                setCurrentTool(savedTool);
                setIsEditing(false);
                setNewImageFile(null);
                setPreviewImage("");
            } else {
                const errorText = await response.text();
                console.error("Erreur lors de la sauvegarde:", errorText);
            }
        } catch (error) {
            console.error("Erreur lors de la sauvegarde:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        if (currentTool) {
            setEditedName(currentTool.nom);
            setEditedDescription(currentTool.description || "");
            setEditedImage(currentTool.image || "");
        }
        setIsEditing(false);
        setNewImageFile(null);
        setPreviewImage("");
    };

    const openDeletePopup = () => {
        setShowDeletePopup(true);
    };

    const closeDeletePopup = () => {
        if (!deleting) {
            setShowDeletePopup(false);
        }
    };

    const handleDelete = async () => {
        if (!currentTool) return;

        setDeleting(true);
        try {
            const response = await fetch(`${API_ENDPOINTS.tools}/outil/${currentTool.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
            });

            if (response.ok) {
                await response.json();
                router("/espace");
            } else {
                const errorText = await response.text();
                console.error("Erreur du serveur (texte brut):", errorText);

                try {
                    const errorData = JSON.parse(errorText);
                    console.error("Erreur du serveur (JSON):", errorData);
                } catch (jsonError) {
                    console.error("Erreur de parsing JSON:", jsonError);
                }
            }
        } catch (error) {
            console.error("Erreur lors de la suppression:", error);
        } finally {
            setDeleting(false);
            setShowDeletePopup(false);
        }
    };

    const goAccueilPreter = () => {
        sessionStorage.setItem("scrollToPretOutil", "true");
        router("/");
    };

    const isOwner =
        currentUser &&
        currentTool &&
        currentUser.id.toString() === currentTool.ownerId?.toString();

    if (loading) {
        return <div className="loading">Chargement...</div>;
    }

    return (
        <div className="edit-tool">
            <MenuPrincipal />

            <div className="body-edit">
                <div className="retour" onClick={goAccueilPreter}>
                    <ArrowLeft size={25} style={{ fontWeight: "bold" }} />
                </div>

                <div className="container-edit-tool">
                    {currentTool ? (
                        <div className="info-details">
                            <div className="tool-edit-img">
                                {isEditing ? (
                                    <div className="image-edit-container">
                                        <div className="tool-edit-image-detail">
                                            <img
                                                src={previewImage || getImageUrl(editedImage) || ""}
                                                alt={editedName}
                                                style={{ objectFit: "cover" }}
                                            />
                                        </div>
                                        <div style={{ marginTop: "10px" }}>
                                            <label
                                                htmlFor="image-upload"
                                                className="btn-action-edition photo"
                                            >
                                                <Camera size={16} />
                                                Changer l'image
                                            </label>
                                            <input
                                                id="image-upload"
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                style={{ display: "none" }}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    currentTool.image && (
                                        <div className="tool-image-detail">
                                            <img
                                                src={getImageUrl(currentTool.image) || ""}
                                                alt={currentTool.nom}
                                            />
                                        </div>
                                    )
                                )}
                            </div>

                            <div>
                                <div className="tool-edit-info">
                                    <div className="edit-info-detail">
                                        {isEditing ? (
                                            <>
                                                <input
                                                    type="text"
                                                    value={editedName}
                                                    onChange={(e) => setEditedName(e.target.value)}
                                                    className="input-edit-tool nom"
                                                    placeholder="Nom de l'outil"
                                                />
                                                <textarea
                                                    value={editedDescription}
                                                    onChange={(e) => setEditedDescription(e.target.value)}
                                                    rows={4}
                                                    className="input-edit-tool desc"
                                                    placeholder="Description de l'outil"
                                                    maxLength={50}
                                                />
                                                <div className="edit-character-count">
                                                    {editedDescription.length}/50 caractères
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <h1>{currentTool.nom}</h1>
                                                <p>
                                                    {currentTool.description || "Aucune description disponible"}
                                                </p>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {isOwner && (
                                    <div className="tool-actions" style={{ position: "absolute", bottom: "60px" }}>
                                        {!isEditing ? (
                                            <>
                                                <button
                                                    onClick={() => setIsEditing(true)}
                                                    className="btn-action-edition edit"
                                                >
                                                    <Edit size={16} />
                                                    Modifier
                                                </button>
                                                <button
                                                    onClick={openDeletePopup}
                                                    className="btn-action-edition delete"
                                                >
                                                    <Trash2 size={16} />
                                                    Supprimer
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    onClick={handleSave}
                                                    disabled={saving}
                                                    className="btn-action-edition edit"
                                                >
                                                    <Save size={16} />
                                                    {saving ? "Sauvegarde..." : "Sauvegarder"}
                                                </button>
                                                <button
                                                    onClick={handleCancel}
                                                    disabled={saving}
                                                    className="btn-action-edition cancel"
                                                >
                                                    <X size={16} />
                                                    Annuler
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="no-tool">
                            <p>Outil non trouvé</p>
                            <button onClick={() => router("/espace")}>
                                Retour à mon espace
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {showDeletePopup && (
                <div className="popup-overlay" onClick={closeDeletePopup}>
                    <div className="popup-content" onClick={(e) => e.stopPropagation()}>
                        <div className="popup-header">
                            <h2>Confirmer la suppression</h2>
                            <button className="close-btn" onClick={closeDeletePopup} disabled={deleting}>
                                ×
                            </button>
                        </div>

                        <div className="popup-body">
                            <p>Êtes-vous sûr de vouloir supprimer cet outil ?</p>
                            <div className="warning-section">
                                <p>• L'outil ne sera plus visible pour les autres utilisateurs</p>
                                <p>• Cette action ne peut pas être annulée</p>
                            </div>
                        </div>

                        <div className="popup-footer">
                            <button
                                className="btn-cancel"
                                onClick={closeDeletePopup}
                                disabled={deleting}
                            >
                                Annuler
                            </button>
                            <button
                                className="btn-cancel delete"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Suppression..." : "Supprimer définitivement"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default EditTool;
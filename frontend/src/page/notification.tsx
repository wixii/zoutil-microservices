import React, { useState, useEffect } from 'react';
import MenuEspace from "../compoments/menuEspace";
import '../css/Notification.css';
import {useAuth} from "../context/AuthContext";
import {ArrowLeft, Clock, CheckCircle, XCircle} from "lucide-react";
import MenuPrincipal from "../compoments/menuPrincipal";
import {useNavigate} from "react-router-dom";

interface NotificationData {
    id: number;
    dateCreation: string;
    send: boolean;
    statutNotification: 'EN_ATTENTE' | 'REFUS' | 'ACCEPTE';
    outils?: {
        nom: string;
    };
    emprunt?: {
        raisonRefus: string;
    };
}

interface NotificationProps {}

function Notification({}: NotificationProps) {
    const [notifications, setNotifications] = useState<NotificationData[]>([]);
    const [loading, setLoading] = useState(true);

    const { currentUser } = useAuth();

    useEffect(() => {
        if (!currentUser?.id) {
            setLoading(false);
            return;
        }

        const fetchNotifications = async () => {
            try {
                const response = await fetch(`http://localhost:2020/api-rest/notification/users/${currentUser.id}`, {
                    method: 'GET',
                    credentials: 'include'
                });

                if (response.ok) {
                    const data: NotificationData[] = await response.json();

                    if (Array.isArray(data)) {
                        const filteredNotifications = data.filter((notification: NotificationData) => {
                            if (notification.statutNotification !== 'EN_ATTENTE') {
                                return true;
                            }

                            return notification.emprunt != null;
                        });

                        const sortedNotifications = filteredNotifications.sort((a: NotificationData, b: NotificationData) =>
                            new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
                        );
                        setNotifications(sortedNotifications);
                    } else {
                        console.error('Les données reçues ne sont pas un tableau!');
                        setNotifications([]);
                    }
                } else {
                    console.error('Erreur HTTP:', response.status);
                    const errorText = await response.text();
                    console.error('Message d\'erreur complet:', errorText);
                    setNotifications([]);
                }
            } catch (error) {
                console.error('Erreur lors du chargement des notifications:', error);
                setNotifications([]);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [currentUser?.id]);

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const router = useNavigate();
    const goAccueil = () => {
        router('/');
    }

    const getNotificationClass = (statut: string): string => {
        switch (statut) {
            case 'EN_ATTENTE':
                return 'notification-item en-attente';
            case 'ACCEPTE':
                return 'notification-item accepte';
            case 'REFUS':
                return 'notification-item refus';
            default:
                return 'notification-item';
        }
    };


    const getStatusIcon = (statut: string) => {
        switch (statut) {
            case 'EN_ATTENTE':
                return <Clock size={20} className="status-icon en-attente-icon" />;
            case 'ACCEPTE':
                return <CheckCircle size={20} className="status-icon accepte-icon" />;
            case 'REFUS':
                return <XCircle size={20} className="status-icon refus-icon" />;
            default:
                return null;
        }
    };


    const getStatusMessage = (statut: string): string => {
        switch (statut) {
            case 'EN_ATTENTE':
                return "Est de nouveau de retour !";
            case 'ACCEPTE':
                return "Votre demande d'emprunt a été acceptée";
            case 'REFUS':
                return "Votre demande d'emprunt a été refusée";
            default:
                return "Statut inconnu";
        }
    };


    const getStatusLabel = (statut: string): string => {
        switch (statut) {
            case 'EN_ATTENTE':
                return "De retour";
            case 'ACCEPTE':
                return "Acceptée";
            case 'REFUS':
                return "Refusée";
            default:
                return "Inconnu";
        }
    };

    if (loading) {
        return (
            <div>
                <MenuEspace />
                <div className="notification-container">
                    <div className="loading">Chargement des notifications...</div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <MenuPrincipal/>

            <div className="retour" onClick={goAccueil}>
                <ArrowLeft size={25} style={{fontWeight: 'bold'}}/>
            </div>

            <div className="notification-container">
                <h2 className="notification-title">Mes Notifications</h2>

                {notifications.length === 0 ? (
                    <div className="no-notifications">
                        <p>Aucune notification pour le moment</p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {notifications.map((notification: NotificationData) => (
                            <div
                                key={notification.id}
                                className={getNotificationClass(notification.statutNotification)}
                            >
                                <div className="notification-header">
                                    <div className="notification-status">
                                        {getStatusIcon(notification.statutNotification)}
                                        <span className="status-label">
                                            {getStatusLabel(notification.statutNotification)}
                                        </span>
                                    </div>
                                    <span className="notification-date">
                                        {formatDate(notification.dateCreation)}
                                    </span>
                                </div>

                                <div className="notification-content">
                                    <h4 className="notification-subject">
                                        L'outil {notification.outils?.nom || 'Outil inconnu'}
                                    </h4>
                                    <p className="notification-message">
                                        {getStatusMessage(notification.statutNotification)}
                                        {notification.statutNotification === 'REFUS' && notification.emprunt?.raisonRefus && (
                                            <>
                                                <br />
                                                <span className="refus-reason">
                                                    <strong>Raison du refus :</strong> {notification.emprunt.raisonRefus}
                                                </span>
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Notification;

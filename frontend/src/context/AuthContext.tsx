import React, { createContext, useState, useEffect, useContext } from 'react';
import { API_ENDPOINTS } from "../config/api";

interface User {
    id: string;
    pseudo: string;
    email: string;
    adresse: string;
    [key: string]: any;
}

interface AuthContextType {
    currentUser: User | null;
    login: (userData: User) => void;
    logout: () => Promise<void>;
    checkUserSession: () => Promise<void>;
    loading: boolean;
    isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType>({
    currentUser: null,
    login: () => {},
    logout: async () => {},
    checkUserSession: async () => {},
    loading: true,
    isLoggedIn: false
});

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkUserSession();
    }, []);

    const checkUserSession = async () => {
        const user = localStorage.getItem('user');

        if (user) {
            setCurrentUser(JSON.parse(user));
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`${API_ENDPOINTS.users}/utilisateur/session/status`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Accept': 'application/json',
                }
            });

            if (response.ok) {
                const userData = await response.json();
                if (userData && userData.id) {
                    localStorage.setItem('user', JSON.stringify(userData));
                    setCurrentUser(userData);
                }
            }
        } catch (error) {
            console.error("Erreur lors de la vérification de la session:", error);
        } finally {
            setLoading(false);
        }
    };

    const login = (userData: User) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setCurrentUser(userData);
    };

    const logout = async () => {
        try {
            await fetch(`${API_ENDPOINTS.users}/utilisateur/logout`, {
                method: 'POST',
                credentials: 'include',
            });
        } catch (error) {
            console.error("Erreur lors de la déconnexion:", error);
        } finally {
            localStorage.removeItem('user');
            setCurrentUser(null);
        }
    };

    const value = {
        currentUser,
        login,
        logout,
        checkUserSession,
        loading,
        isLoggedIn: !!currentUser
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
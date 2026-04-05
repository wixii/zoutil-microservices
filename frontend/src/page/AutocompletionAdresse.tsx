import React, { useState, useEffect, useRef } from 'react';
import '../css/AutocompletionAdresse.css';
import {Lock, MapPinHouse} from 'lucide-react';
import {useAuth} from "../context/AuthContext";

interface AdresseData {
    properties: {
        label: string;
        postcode: string;
        city: string;
        name: string;
    };
}

interface AutocompletionAdresseProps {
    onAddressSelect: (address: string) => void;
    selectedAddress: string;
}

const AutocompletionAdresse: React.FC<AutocompletionAdresseProps> = ({ onAddressSelect, selectedAddress }) => {
    const { currentUser } = useAuth();

    const [query, setQuery] = useState<string>('');
    const [suggestions, setSuggestions] = useState<AdresseData[]>([]);
    const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const suggestionContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (selectedAddress) {
            setQuery(selectedAddress);
        } else if (currentUser?.adresse) {
            setQuery(currentUser.adresse);
        }
    }, [selectedAddress, currentUser?.adresse]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionContainerRef.current && !suggestionContainerRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const fetchAddressSuggestions = async (value: string) => {
        if (value.length < 3) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(value)}&limit=5`
            );

            if (!response.ok) {
                throw new Error(`Erreur lors de la recherche d'adresse (${response.status})`);
            }

            const data = await response.json();
            setSuggestions(data.features || []);
            setShowSuggestions(true);
        } catch (err) {
            setError("Impossible de récupérer les suggestions d'adresse");
            console.error('Erreur API adresse:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchAddressSuggestions(query);
        }, 300);

        return () => {
            clearTimeout(timeoutId);
        };
    }, [query]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        setQuery(newValue);
        onAddressSelect(newValue);
    };

    const handleAddressSelect = (addressData: AdresseData) => {
        const selectedAddress = addressData.properties.label;
        setQuery(selectedAddress);
        onAddressSelect(selectedAddress);
        setShowSuggestions(false);
    };

    const isAddressValid = (address: string): boolean => {
        const hasNumber = /\d+/.test(address);
        const hasStreet = /rue|avenue|boulevard|chemin|impasse|place|route|allée/i.test(address);
        const hasPostCode = /\b\d{5}\b/.test(address);

        return address.length > 10 && hasNumber && hasStreet && hasPostCode;
    };

    return (
        <div className="autocomplete-container" ref={suggestionContainerRef}>
            <div className="password-input-container">
                <input
                    type="text"
                    value={query}
                    onChange={handleInputChange}
                    placeholder="Adresse"
                    onFocus={() => query.length >= 3 && setShowSuggestions(true)}
                    className="address-input"
                />
                <div className="toggle-password-button">
                    <MapPinHouse size={18}/>
                </div>
            </div>

            {loading && <div className="loading-indicator">Recherche en cours...</div>}

            {error && <div className="error-message">{error}</div>}

            {showSuggestions && suggestions.length > 0 && (
                <div className="suggestions-container">
                    {suggestions.map((suggestion, index) => (
                        <div
                            key={index}
                            className="suggestion-item"
                            onClick={() => handleAddressSelect(suggestion)}
                        >
                            {suggestion.properties.label}
                        </div>
                    ))}
                </div>
            )}

            {showSuggestions && suggestions.length === 0 && query.length >= 3 && !loading && (
                <div className="no-suggestions">
                    Aucune adresse trouvée
                </div>
            )}
        </div>
    );
};

export default AutocompletionAdresse;

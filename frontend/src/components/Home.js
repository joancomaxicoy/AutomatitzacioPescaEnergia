import React from 'react';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = ({ onNavigateToSocis }) => {
    const { user, logout } = useAuth();

    return (
        <div className="home-container">
            <div className="home-card">
                <h1>🏠 Benvingut/da, {user?.nom}!</h1>
                <p>Aquesta és la pantalla principal de PescaEnergia</p>
                
                <div className="home-actions">
                    <button 
                        onClick={onNavigateToSocis} 
                        className="primary-button"
                    >
                        👥 Gestió de Socis
                    </button>
                    
                    <button 
                        onClick={logout} 
                        className="secondary-button"
                    >
                        🔓 Tancar sessió
                    </button>
                </div>
                
                <div className="home-info">
                    <h3>Informació de l'usuari:</h3>
                    <p><strong>Nom:</strong> {user?.nom}</p>
                    <p><strong>CUPS:</strong> {user?.cups}</p>
                    <p><strong>Planta:</strong> {user?.planta_id || 'No assignada'}</p>
                    <p><strong>Percentatge:</strong> {user?.percentatge}%</p>
                </div>
            </div>
        </div>
    );
};

export default Home;
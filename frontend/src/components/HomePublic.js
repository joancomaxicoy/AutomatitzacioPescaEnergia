import React from 'react';
import './HomePublic.css';

const HomePublic = ({ onNavigateToSocis, onNavigateToLogin }) => {
    return (
        <div className="home-public-container">
            <div className="home-public-card">
                <h1>🏠 PescaEnergia</h1>
                <p>Benvingut/da a l'aplicació de gestió energètica</p>
                
                <div className="home-public-actions">
                    <button 
                        onClick={onNavigateToSocis} 
                        className="primary-button"
                    >
                        👥 Gestió de Socis
                    </button>
                    
                    <button 
                        onClick={onNavigateToLogin} 
                        className="secondary-button"
                    >
                        🔐 Iniciar sessió
                    </button>
                </div>
                
                <div className="home-public-info">
                    <p>Accedeix a la gestió de socis sense autenticació per proves,</p>
                    <p>o inicia sessió per accedir a totes les funcionalitats.</p>
                </div>
            </div>
        </div>
    );
};

export default HomePublic;
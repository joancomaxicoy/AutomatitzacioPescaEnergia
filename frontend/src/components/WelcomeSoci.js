import React from 'react';
import './WelcomeSoci.css';

const WelcomeSoci = ({ user, onNavigateToSocis,  onNavigateToDiscover, onNavigateToDevices,  onLogout }) => {
    return (
        <div className="welcome-container">
            <div className="welcome-card">
                <h1>🌟 Benvingut/da, {user?.nom}!</h1>
                <p>Has iniciat sessió correctament</p>
                
                <div className="welcome-info">
                    <h3>Les teves dades:</h3>
                    <p><strong>Nom:</strong> {user?.nom}</p>
                    <p><strong>CUPS:</strong> {user?.cups}</p>
                    <p><strong>Planta:</strong> {user?.planta_id || 'No assignada'}</p>
                    <p><strong>Percentatge:</strong> {user?.percentatge}%</p>
                </div>
                
                <div className="welcome-actions">
                     <button 
                         onClick={() => onNavigateToDiscover()}  // Nova funció
                            className="discover-button"
                      >
                         🔍 Descobrir els meus dispositius
                    </button>
                      <button 
                        onClick={onNavigateToDevices}  // 👈 Nou botó
                         className="devices-button"
                      >
                        📱 Els meus dispositius
                     </button>

                    <button 
                        onClick={onNavigateToSocis} 
                        className="primary-button"
                    >
                        👥 Anar a Gestió de Socis
                    </button>
                    
                    <button 
                        onClick={onLogout} 
                        className="secondary-button"
                    >
                        🔓 Tancar sessió
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeSoci;
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [nom, setNom] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [localError, setLocalError] = useState('');
    
    const { login, error: authError } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLocalError('');
        
        // Validacions bàsiques
        if (!nom.trim()) {
            setLocalError('El nom és obligatori');
            return;
        }
        if (!password.trim()) {
            setLocalError('La contrasenya és obligatòria');
            return;
        }

        setLoading(true);
        const result = await login(nom, password);
        setLoading(false);
        
        if (!result.success) {
            setLocalError(result.error);
        } else {
        // ✅ AQUÍ! Quan el login és correcte
        if (onLoginSuccess) {
            onLoginSuccess();  // ← Afegeix aquesta línia aquí
        }
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <h2>PescaEnergia</h2>
                <p>Introdueix les teves credencials</p>
                
                {(localError || authError) && (
                    <div className="error-message">
                        {localError || authError}
                    </div>
                )}
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="nom">NOM</label>
                        <input
                            type="text"
                            id="nom"
                            value={nom}
                            onChange={(e) => setNom(e.target.value)}
                            placeholder="Pesca Energia"
                            disabled={loading}
                            autoComplete="username"
                        />
                    </div>
                    
                    <div className="form-group">
                        <label htmlFor="password">Contrasenya</label>
                        <input
                            type="text"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            disabled={loading}
                            autoComplete="current-password"
                        />
                    </div>
                    
                    <button 
                        type="submit" 
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? 'Entrant...' : 'Iniciar sessió'}
                    </button>
                </form>
                
                <div className="login-footer">
                    <small>Accés per a socis de PescaEnergia</small>
                </div>
            </div>
        </div>
    );
};

export default Login;
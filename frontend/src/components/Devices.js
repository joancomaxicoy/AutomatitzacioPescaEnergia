import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { deviceTypesAPI, deviceAPI } from '../services/api';
import './Devices.css';

const Devices = ({ onBack, onNavigateToSchedule }) => {
    const { user } = useAuth();
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadDevices();
    }, []);

    const loadDevices = async () => {
        try {
            setLoading(true);
            setError('');
            
            // 1. Obtenir els dispositius guardats a device_types per aquest soci
            const typesResponse = await deviceTypesAPI.getBySoci(user?.id);
            const myDevices = typesResponse.data.data || [];
            
            // 2. Obtenir els estats actuals de device_state
            const statesResponse = await deviceAPI.getAllStates();
            const allStates = statesResponse.data.data || [];
            
            // 3. Combinar la informació
            const devicesWithState = myDevices.map(device => {
                const state = allStates.find(s => s.device_id === device.device_id) || {};
                return {
                    ...device,
                    current_state: state.state || 'desconegut',
                    current_power: state.power || 0,
                    updated_at: state.updated_at || device.discovered_at
                };
            });
            
            setDevices(devicesWithState);
            
        } catch (err) {
            console.error('Error carregant dispositius:', err);
            setError('Error carregant els dispositius');
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (device) => {
        // Aquí implementarem després l'encès/apagada
        console.log('Toggle dispositiu:', device);
        alert('Funcionalitat pendent d\'implementar');
    };

    const handleProgram = (device) => {
        // Aquí implementarem després la programació
        console.log('Programar dispositiu:', device);
        alert('Funcionalitat pendent d\'implementar');
    };

    if (loading) {
        return (
            <div className="devices-loading">
                <div className="loader"></div>
                <p>Carregant dispositius...</p>
            </div>
        );
    }

    return (
        <div className="devices-container">
            <div className="devices-header">
                <h2>📱 Els meus dispositius</h2>
                <button onClick={onBack} className="back-button">
                    ← Tornar
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {devices.length === 0 ? (
                <div className="no-devices">
                    <p>No tens cap dispositiu guardat</p>
                    <p>Ves a "Descobrir dispositius" per afegir-ne</p>
                </div>
            ) : (
                <div className="devices-grid">
                    {devices.map(device => (
                        <div key={device.id} className="device-card">
                            <div className="device-header">
                                <h3>{device.name || device.device_id.split('/')[0]}</h3>
                                <span className="device-type">{device.device_type}</span>
                            </div>
                            
                            <div className="device-details">
                                <p><strong>ID:</strong> {device.device_id}</p>
                                <p><strong>CUPS:</strong> {device.cups}</p>
                                <p><strong>Estat:</strong> 
                                    <span className={`status ${device.current_state}`}>
                                        {device.current_state === 'on' ? '🟢 Encès' : 
                                         device.current_state === 'off' ? '🔴 Apagat' : '⚪ Desconegut'}
                                    </span>
                                </p>
                                <p><strong>Potència:</strong> {device.current_power} W</p>
                                <p><strong>Última actualització:</strong> {new Date(device.updated_at).toLocaleString()}</p>
                            </div>
                            
                            <div className="device-actions">
                                <button 
                                    onClick={() => handleToggle(device)}
                                    className={`toggle-button ${device.current_state}`}
                                >
                                    {device.current_state === 'on' ? '🔴 Apagar' : '🟢 Encendre'}
                                </button>
                                <button 
                                    onClick={() => handleProgram(device)}
                                    className="program-button"
                                >
                                    ⏰ Programar
                                </button>
                                <button 
                                     onClick={() => onNavigateToSchedule(device.device_id)}  // Passem l'ID
                                    className="program-button"
                                    >
                                             ⏰ Programar
                                </button>

                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Devices;
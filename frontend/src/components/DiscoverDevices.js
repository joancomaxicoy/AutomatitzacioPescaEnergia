import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { deviceAPI } from '../services/api';
import './DiscoverDevices.css';

const DiscoverDevices = ({ onBack }) => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [devices, setDevices] = useState([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Funció per descobrir dispositius
    const discoverDevices = async () => {
        setLoading(true);
        setError('');
        setMessage('');
        
        try {
            // 1. Obtenir tots els dispositius de device_state
            const response = await deviceAPI.getAllStates();
            const allDevices = response.data.data;
            
            // 2. Filtrar només els que tenen el meu CUPS
            const myDevices = allDevices.filter(device => device.cups === user?.cups);
            
            setDevices(myDevices);
            setMessage(`S'han trobat ${myDevices.length} dispositius amb el teu CUPS`);
            
        } catch (err) {
            setError('Error descobrint dispositius: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    // Funció per guardar un dispositiu a device_types
    const saveDevice = async (device) => {
        try {
            setLoading(true);
            
            const deviceData = {
                device_id: device.device_id,
                soci_id: user?.id,
                cups: device.cups,
                device_type: device.device_type || 'desconegut',
                name: device.device_id.split('/')[0] || 'dispositiu', // Nom del dispositiu
                category: 'shelly' // Categoria per defecte
            };
            
            await deviceAPI.addToTypes(deviceData);
            
            // Marcar aquest dispositiu com a guardat
            setDevices(prevDevices => 
                prevDevices.map(d => 
                    d.device_id === device.device_id 
                        ? { ...d, saved: true } 
                        : d
                )
            );
            
            setMessage(`Dispositiu ${device.device_id} guardat correctament`);
            
        } catch (err) {
            setError('Error guardant dispositiu: ' + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    // Funció per guardar tots els dispositius
    const saveAllDevices = async () => {
        setLoading(true);
        let saved = 0;
        let failed = 0;
        
        for (const device of devices) {
            if (!device.saved) {
                try {
                    const deviceData = {
                        device_id: device.device_id,
                        soci_id: user?.id,
                        cups: device.cups,
                        device_type: device.device_type || 'desconegut',
                        name: device.device_id.split('/')[0] || 'dispositiu',
                        category: 'shelly'
                    };
                    
                    await deviceAPI.addToTypes(deviceData);
                    
                    // Marcar com a guardat
                    setDevices(prevDevices => 
                        prevDevices.map(d => 
                            d.device_id === device.device_id 
                                ? { ...d, saved: true } 
                                : d
                        )
                    );
                    saved++;
                    
                } catch (err) {
                    failed++;
                }
            }
        }
        
        setMessage(`Guardats: ${saved} dispositius, Errors: ${failed}`);
        setLoading(false);
    };

    return (
        <div className="discover-container">
            <div className="discover-card">
                <h2>🔍 Descobrir Dispositius</h2>
                <p>Benvingut/da {user?.nom} amb CUPS: {user?.cups}</p>
                
                {error && <div className="error-message">{error}</div>}
                {message && <div className="success-message">{message}</div>}
                
                <div className="discover-actions">
                    <button 
                        onClick={discoverDevices}
                        disabled={loading}
                        className="primary-button"
                    >
                        {loading ? 'Cercant...' : '🔍 Descobrir dispositius'}
                    </button>
                    
                    {devices.length > 0 && (
                        <button 
                            onClick={saveAllDevices}
                            disabled={loading}
                            className="secondary-button"
                        >
                            💾 Guardar tots els dispositius
                        </button>
                    )}
                    
                    <button 
                        onClick={onBack}
                        className="back-button"
                    >
                        ← Tornar
                    </button>
                </div>
                
                {devices.length > 0 && (
                    <div className="devices-list">
                        <h3>Dispositius trobats ({devices.length})</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Device ID</th>
                                    <th>Tipus</th>
                                    <th>Estat</th>
                                    <th>Potència</th>
                                    <th>Última actualització</th>
                                    <th>Accions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {devices.map(device => (
                                    <tr key={device.device_id}>
                                        <td>{device.device_id}</td>
                                        <td>{device.device_type || '?'}</td>
                                        <td>{device.state || '?'}</td>
                                        <td>{device.power || 0}W</td>
                                        <td>{new Date(device.updated_at).toLocaleString()}</td>
                                        <td>
                                            {device.saved ? (
                                                <span className="saved-badge">✓ Guardat</span>
                                            ) : (
                                                <button
                                                    onClick={() => saveDevice(device)}
                                                    disabled={loading}
                                                    className="save-button"
                                                >
                                                    Guardar
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DiscoverDevices;
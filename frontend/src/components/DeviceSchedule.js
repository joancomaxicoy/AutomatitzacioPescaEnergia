import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { deviceTypesAPI, deviceScheduleAPI } from '../services/api';
import './DeviceSchedule.css';

const DeviceSchedule = ({ onBack }) => {
    const { user } = useAuth();
    
    // Estats del component
    const [devices, setDevices] = useState([]);           // Llista de dispositius de l'usuari
    const [selectedDevice, setSelectedDevice] = useState(''); // Dispositiu seleccionat
    const [enabled, setEnabled] = useState(true);         // Programació activada
    const [mode, setMode] = useState('timeOn_timeOff');   // Mode
    const [schedule, setSchedule] = useState([]);         // Array d'horaris
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    // Nou interval temporal (per al formulari)
    const [newInterval, setNewInterval] = useState({
        start: '08:00',
        end: '20:00',
        days: []  // Array de dies seleccionats
    });

    // Dies de la setmana (per mostrar)
    const weekDays = [
        { id: 1, name: 'Dilluns' },
        { id: 2, name: 'Dimarts' },
        { id: 3, name: 'Dimecres' },
        { id: 4, name: 'Dijous' },
        { id: 5, name: 'Divendres' },
        { id: 6, name: 'Dissabte' },
        { id: 7, name: 'Diumenge' }
    ];

    // Carregar dispositius de l'usuari
    useEffect(() => {
        loadDevices();
    }, []);

    const loadDevices = async () => {
        try {
            setLoading(true);
            const response = await deviceTypesAPI.getBySoci(user?.id);
            setDevices(response.data.data || []);
        } catch (err) {
            setError('Error carregant dispositius');
        } finally {
            setLoading(false);
        }
    };

    // Quan canvia el dispositiu seleccionat, carregar la seva programació
    useEffect(() => {
        if (selectedDevice) {
            loadSchedule(selectedDevice);
        } else {
            // Reset
            setEnabled(true);
            setMode('timeOn_timeOff');
            setSchedule([]);
        }
    }, [selectedDevice]);

    const loadSchedule = async (deviceId) => {
        try {
            const response = await deviceScheduleAPI.getByDeviceId(deviceId);
            if (response.data.data) {
                const data = response.data.data;
                setEnabled(data.enabled);
                setMode(data.mode || 'timeOn_timeOff');
                setSchedule(data.schedule || []);
            } else {
                // No té programació
                setEnabled(true);
                setMode('timeOn_timeOff');
                setSchedule([]);
            }
        } catch (err) {
            // Si és 404, és que no té programació (és normal)
            if (err.response?.status !== 404) {
                setError('Error carregant programació');
            }
        }
    };

    // Gestionar selecció de dies
    const toggleDay = (dayId) => {
        setNewInterval(prev => {
            const days = prev.days.includes(dayId)
                ? prev.days.filter(d => d !== dayId)  // Treure
                : [...prev.days, dayId].sort();       // Afegir i ordenar
            return { ...prev, days };
        });
    };

    // Seleccionar tots els dies
    const selectAllDays = () => {
        setNewInterval(prev => ({
            ...prev,
            days: [1, 2, 3, 4, 5, 6, 7]
        }));
    };

    // Seleccionar dies laborables (dilluns a divendres)
    const selectWeekdays = () => {
        setNewInterval(prev => ({
            ...prev,
            days: [1, 2, 3, 4, 5]
        }));
    };

    // Seleccionar cap de setmana
    const selectWeekend = () => {
        setNewInterval(prev => ({
            ...prev,
            days: [6, 7]
        }));
    };

    // Afegir interval a la llista
    const addInterval = () => {
        // Validacions
        if (newInterval.days.length === 0) {
            setError('Has de seleccionar almenys un dia');
            return;
        }

        if (newInterval.start >= newInterval.end) {
            setError('L\'hora d\'inici ha de ser anterior a l\'hora de final');
            return;
        }

        // Afegir a la llista
        setSchedule([...schedule, { ...newInterval }]);
        
        // Reset del formulari
        setNewInterval({
            start: '08:00',
            end: '20:00',
            days: []
        });
        
        setError('');
    };

    // Eliminar interval
    const removeInterval = (index) => {
        setSchedule(schedule.filter((_, i) => i !== index));
    };

    // Guardar programació
    const saveSchedule = async () => {
        if (!selectedDevice) {
            setError('Selecciona un dispositiu');
            return;
        }

        try {
            setSaving(true);
            setError('');
            
            await deviceScheduleAPI.upsert(selectedDevice, {
                enabled,
                mode,
                schedule: schedule,  // Array d'intervals
                timezone: 'Europe/Madrid'
            });
            
            setMessage('Programació guardada correctament!');
            setTimeout(() => setMessage(''), 3000);
            
        } catch (err) {
            setError('Error guardant la programació');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="schedule-container">
            <div className="schedule-header">
                <h2>⏰ Programació de dispositius</h2>
                <button onClick={onBack} className="back-button">
                    ← Tornar
                </button>
            </div>

            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            {/* Selector de dispositiu */}
            <div className="device-selector">
                <label>Selecciona un dispositiu:</label>
                <select 
                    value={selectedDevice} 
                    onChange={(e) => setSelectedDevice(e.target.value)}
                    disabled={loading}
                >
                    <option value="">-- Selecciona --</option>
                    {devices.map(device => (
                        <option key={device.id} value={device.device_id}>
                            {device.name || device.device_id} 
                        </option>
                    ))}
                </select>
            </div>

            {selectedDevice && (
                <div className="schedule-editor">
                    {/* Configuració general */}
                    <div className="general-config">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={enabled}
                                onChange={(e) => setEnabled(e.target.checked)}
                            />
                            Programació activada
                        </label>
                    </div>

                    {/* Formulari per afegir intervals */}
                    <div className="interval-form">
                        <h3>Afegir interval horari</h3>
                        
                        <div className="time-inputs">
                            <div className="time-field">
                                <label>Inici:</label>
                                <input
                                    type="time"
                                    value={newInterval.start}
                                    onChange={(e) => setNewInterval({
                                        ...newInterval,
                                        start: e.target.value
                                    })}
                                />
                            </div>
                            
                            <div className="time-field">
                                <label>Final:</label>
                                <input
                                    type="time"
                                    value={newInterval.end}
                                    onChange={(e) => setNewInterval({
                                        ...newInterval,
                                        end: e.target.value
                                    })}
                                />
                            </div>
                        </div>

                        {/* Selector de dies */}
                        <div className="days-selector">
                            <label>Dies:</label>
                            
                            <div className="day-buttons">
                                <button 
                                    type="button" 
                                    onClick={selectAllDays}
                                    className="day-preset"
                                >
                                    Tots
                                </button>
                                <button 
                                    type="button" 
                                    onClick={selectWeekdays}
                                    className="day-preset"
                                >
                                    Laborables
                                </button>
                                <button 
                                    type="button" 
                                    onClick={selectWeekend}
                                    className="day-preset"
                                >
                                    Cap de setmana
                                </button>
                            </div>

                            <div className="days-grid">
                                {weekDays.map(day => (
                                    <button
                                        key={day.id}
                                        type="button"
                                        className={`day-button ${newInterval.days.includes(day.id) ? 'selected' : ''}`}
                                        onClick={() => toggleDay(day.id)}
                                    >
                                        {day.name.substring(0, 3)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={addInterval}
                            className="add-button"
                        >
                            + Afegir interval
                        </button>
                    </div>

                    {/* Llista d'intervals */}
                    {schedule.length > 0 && (
                        <div className="intervals-list">
                            <h3>Intervals programats</h3>
                            
                            {schedule.map((interval, index) => (
                                <div key={index} className="interval-item">
                                    <div className="interval-info">
                                        <span className="interval-time">
                                            {interval.start} - {interval.end}
                                        </span>
                                        <span className="interval-days">
                                            {interval.days.map(d => 
                                                weekDays.find(wd => wd.id === d)?.name.substring(0,3)
                                            ).join(', ')}
                                        </span>
                                    </div>
                                    <button 
                                        onClick={() => removeInterval(index)}
                                        className="remove-button"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Botó de guardar */}
                    <div className="save-section">
                        <button 
                            onClick={saveSchedule}
                            disabled={saving}
                            className="save-button"
                        >
                            {saving ? 'Guardant...' : '💾 Guardar programació'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeviceSchedule;
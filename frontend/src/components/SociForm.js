import React, { useState, useEffect } from 'react';
import { sociAPI } from '../services/api';
import './SociForm.css';

const SociForm = ({ sociToEdit, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        cups: '',
        nom: '',
        percentatge: '',
        planta_id: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (sociToEdit) {
            setFormData({
                cups: sociToEdit.cups || '',
                nom: sociToEdit.nom || '',
                percentatge: sociToEdit.percentatge || '',
                planta_id: sociToEdit.planta_id || '',
                password: ''
            });
        }
    }, [sociToEdit]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (!formData.cups.trim()) throw new Error('El CUPS es obligatori');
            if (!formData.nom.trim()) throw new Error('El nom es obligatori');
            if (!sociToEdit && !formData.password.trim()) {
                throw new Error('La contrasenya es obligatoria');
            }
            if (formData.percentatge && (formData.percentatge < 0 || formData.percentatge > 100)) {
                throw new Error('El percentatge ha de ser entre 0 i 100');
            }

            let response;
            if (sociToEdit) {
                response = await sociAPI.update(sociToEdit.id, formData);
            } else {
                response = await sociAPI.create(formData);
            }

            if (response.data.success) {
                onSave(response.data.data);
                setFormData({
                    cups: '',
                    nom: '',
                    percentatge: '',
                    planta_id: '',
                    password: ''
                });
            }
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="soci-form-container">
            <h2>{sociToEdit ? 'Editar Soci' : 'Nou Soci'}</h2>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit} className="soci-form">
                <div className="form-group">
                    <label htmlFor="cups">CUPS *</label>
                    <input
                        type="text"
                        id="cups"
                        name="cups"
                        value={formData.cups}
                        onChange={handleChange}
                        placeholder="ES123456789"
                        disabled={sociToEdit}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="nom">Nom *</label>
                    <input
                        type="text"
                        id="nom"
                        name="nom"
                        value={formData.nom}
                        onChange={handleChange}
                        placeholder="Nom del soci"
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="percentatge">Percentatge (%)</label>
                    <input
                        type="number"
                        id="percentatge"
                        name="percentatge"
                        value={formData.percentatge}
                        onChange={handleChange}
                        placeholder="0-100"
                        min="0"
                        max="100"
                        step="0.1"
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="planta_id">Planta ID</label>
                    <input
                        type="text"
                        id="planta_id"
                        name="planta_id"
                        value={formData.planta_id}
                        onChange={handleChange}
                        placeholder="ID de la planta"
                    />
                </div>

                {!sociToEdit && (
                    <div className="form-group">
                        <label htmlFor="password">Contrasenya *</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Contrasenya"
                            required
                        />
                    </div>
                )}

                <div className="form-actions">
                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Guardant...' : (sociToEdit ? 'Actualitzar' : 'Crear Soci')}
                    </button>
                    {onCancel && (
                        <button type="button" onClick={onCancel} className="btn-secondary">
                            CancelÂ·lar
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default SociForm;



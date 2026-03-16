import React, { useState, useEffect } from 'react';
import { sociAPI } from '../services/api';
import SociItem from './SociItem';
import SociForm from './SociForm';
import './SociList.css';

const SociList = () => {
    const [socis, setSocis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [sociToEdit, setSociToEdit] = useState(null);

    useEffect(() => {
        loadSocis();
    }, []);

    const loadSocis = async () => {
        try {
            setLoading(true);
            const response = await sociAPI.getAll();
            setSocis(response.data.data);
            setError('');
        } catch (err) {
            setError('Error carregant els socis');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSociToEdit(null);
        setShowForm(true);
    };

    const handleEdit = (soci) => {
        setSociToEdit(soci);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Estas segur que vols eliminar aquest soci?')) {
            try {
                await sociAPI.delete(id);
                await loadSocis();
            } catch (err) {
                setError('Error eliminant el soci');
                console.error(err);
            }
        }
    };

    const handleSave = async () => {
        setShowForm(false);
        setSociToEdit(null);
        await loadSocis();
    };

    const handleCancel = () => {
        setShowForm(false);
        setSociToEdit(null);
    };

    if (loading && socis.length === 0) {
        return <div className="loading">Carregant socis...</div>;
    }

    return (
        <div className="soci-list-container">
            <div className="soci-list-header">
                <h1>Gestio de Socis</h1>
                <button onClick={handleCreate} className="btn-create">
                    + Nou Soci
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {showForm && (
                <SociForm
                    sociToEdit={sociToEdit}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}

            <div className="soci-list">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>CUPS</th>
                            <th>Nom</th>
                            <th>Percentatge</th>
                            <th>Planta</th>
                            <th>Accions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {socis.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="no-data">
                                    No hi ha socis per mostrar
                                </td>
                            </tr>
                        ) : (
                            socis.map(soci => (
                                <SociItem
                                    key={soci.id}
                                    soci={soci}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SociList;



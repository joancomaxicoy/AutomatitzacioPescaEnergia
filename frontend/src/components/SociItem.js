import React from 'react';
import './SociItem.css';

const SociItem = ({ soci, onEdit, onDelete }) => {
    return (
        <tr className="soci-item">
            <td>{soci.id}</td>
            <td>{soci.cups}</td>
            <td>{soci.nom}</td>
            <td>{soci.percentatge}%</td>
            <td>{soci.planta_nom || soci.planta_id || '-'}</td>
            <td className="actions">
                <button onClick={() => onEdit(soci)} className="btn-edit">
                    Editar
                </button>
                <button onClick={() => onDelete(soci.id)} className="btn-delete">
                    Eliminar
                </button>
            </td>
        </tr>
    );
};

export default SociItem;



# create_frontend_structure.ps1
Write-Host "Creant estructura del frontend React..." -ForegroundColor Cyan

# Definir la carpeta arrel del frontend
$frontendRoot = "frontend"

# 1. Crear estructura de carpetes
Write-Host "`nCreant carpetes..." -ForegroundColor Yellow
$folders = @(
    "$frontendRoot\src\components",
    "$frontendRoot\src\services",
    "$frontendRoot\public"
)

foreach ($folder in $folders) {
    New-Item -ItemType Directory -Path $folder -Force | Out-Null
    Write-Host "  Creat: $folder" -ForegroundColor Green
}

# 2. Crear package.json
Write-Host "`nCreant package.json..." -ForegroundColor Yellow
@"
{
  "name": "frontend",
  "version": "0.1.0",
  "private": true,
  "proxy": "http://localhost:3000",
  "dependencies": {
    "axios": "^1.6.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "eslintConfig": {
    "extends": ["react-app"]
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
  }
}
"@ | Out-File -FilePath "$frontendRoot\package.json" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\package.json" -ForegroundColor Green

# 3. Crear .env
Write-Host "`nCreant .env..." -ForegroundColor Yellow
@"
REACT_APP_API_URL=http://localhost:3000/api
"@ | Out-File -FilePath "$frontendRoot\.env" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\.env" -ForegroundColor Green

# 4. Crear public/index.html
Write-Host "`nCreant public/index.html..." -ForegroundColor Yellow
@"
<!DOCTYPE html>
<html lang="ca">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="Gestio de Socis PescaEnergia" />
    <title>PescaEnergia - Socis</title>
  </head>
  <body>
    <noscript>Necessites JavaScript per executar aquesta aplicacio.</noscript>
    <div id="root"></div>
  </body>
</html>
"@ | Out-File -FilePath "$frontendRoot\public\index.html" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\public\index.html" -ForegroundColor Green

# 5. Crear src/index.js
Write-Host "`nCreant src/index.js..." -ForegroundColor Yellow
@"
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
"@ | Out-File -FilePath "$frontendRoot\src\index.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\index.js" -ForegroundColor Green

# 6. Crear src/index.css
Write-Host "`nCreant src/index.css..." -ForegroundColor Yellow
@"
body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

code {
  font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
    monospace;
}
"@ | Out-File -FilePath "$frontendRoot\src\index.css" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\index.css" -ForegroundColor Green

# 7. Crear src/App.js
Write-Host "`nCreant src/App.js..." -ForegroundColor Yellow
@"
import React from 'react';
import SociList from './components/SociList';
import './App.css';

function App() {
    return (
        <div className="App">
            <SociList />
        </div>
    );
}

export default App;
"@ | Out-File -FilePath "$frontendRoot\src\App.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\App.js" -ForegroundColor Green

# 8. Crear src/App.css
Write-Host "`nCreant src/App.css..." -ForegroundColor Yellow
@"
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
        Ubuntu, Cantarell, 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
        sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: #f8f9fa;
}

.App {
    min-height: 100vh;
}
"@ | Out-File -FilePath "$frontendRoot\src\App.css" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\App.css" -ForegroundColor Green

# 9. Crear src/services/api.js
Write-Host "`nCreant src/services/api.js..." -ForegroundColor Yellow
@"
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const sociAPI = {
    getAll: () => api.get('/socis'),
    getById: (id) => api.get(`/socis/${id}`),
    getByCups: (cups) => api.get(`/socis/cups/${cups}`),
    create: (soci) => api.post('/socis', soci),
    update: (id, soci) => api.put(`/socis/${id}`, soci),
    delete: (id) => api.delete(`/socis/${id}`),
    login: (cups, password) => api.post('/socis/login', { cups, password })
};

export default api;
"@ | Out-File -FilePath "$frontendRoot\src\services\api.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\services\api.js" -ForegroundColor Green

# 10. Crear src/components/SociForm.js
Write-Host "`nCreant src/components/SociForm.js..." -ForegroundColor Yellow
@"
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
                            Cancel·lar
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
};

export default SociForm;
"@ | Out-File -FilePath "$frontendRoot\src\components\SociForm.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociForm.js" -ForegroundColor Green

# 11. Crear src/components/SociForm.css
Write-Host "`nCreant src/components/SociForm.css..." -ForegroundColor Yellow
@"
.soci-form-container {
    max-width: 500px;
    margin: 20px auto;
    padding: 20px;
    background: #f5f5f5;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.soci-form-container h2 {
    margin-top: 0;
    color: #333;
    text-align: center;
}

.soci-form {
    display: flex;
    flex-direction: column;
    gap: 15px;
}

.form-group {
    display: flex;
    flex-direction: column;
}

.form-group label {
    margin-bottom: 5px;
    font-weight: bold;
    color: #555;
}

.form-group input {
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
}

.form-group input:focus {
    outline: none;
    border-color: #007bff;
    box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
}

.form-group input:disabled {
    background-color: #e9ecef;
    cursor: not-allowed;
}

.error-message {
    padding: 10px;
    background-color: #f8d7da;
    border: 1px solid #f5c6cb;
    border-radius: 4px;
    color: #721c24;
    margin-bottom: 15px;
}

.form-actions {
    display: flex;
    gap: 10px;
    justify-content: flex-end;
    margin-top: 10px;
}

.btn-primary {
    padding: 10px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
}

.btn-primary:hover:not(:disabled) {
    background-color: #0056b3;
}

.btn-primary:disabled {
    background-color: #6c757d;
    cursor: not-allowed;
}

.btn-secondary {
    padding: 10px 20px;
    background-color: #6c757d;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
}

.btn-secondary:hover {
    background-color: #545b62;
}
"@ | Out-File -FilePath "$frontendRoot\src\components\SociForm.css" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociForm.css" -ForegroundColor Green

# 12. Crear src/components/SociItem.js
Write-Host "`nCreant src/components/SociItem.js..." -ForegroundColor Yellow
@"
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
"@ | Out-File -FilePath "$frontendRoot\src\components\SociItem.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociItem.js" -ForegroundColor Green

# 13. Crear src/components/SociItem.css
Write-Host "`nCreant src/components/SociItem.css..." -ForegroundColor Yellow
@"
.soci-item td {
    padding: 12px;
    border-bottom: 1px solid #dee2e6;
}

.soci-item:hover {
    background-color: #f8f9fa;
}

.actions {
    display: flex;
    gap: 8px;
}

.btn-edit {
    padding: 4px 8px;
    background-color: #28a745;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
}

.btn-edit:hover {
    background-color: #218838;
}

.btn-delete {
    padding: 4px 8px;
    background-color: #dc3545;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
}

.btn-delete:hover {
    background-color: #c82333;
}
"@ | Out-File -FilePath "$frontendRoot\src\components\SociItem.css" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociItem.css" -ForegroundColor Green

# 14. Crear src/components/SociList.js
Write-Host "`nCreant src/components/SociList.js..." -ForegroundColor Yellow
@"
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
"@ | Out-File -FilePath "$frontendRoot\src\components\SociList.js" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociList.js" -ForegroundColor Green

# 15. Crear src/components/SociList.css
Write-Host "`nCreant src/components/SociList.css..." -ForegroundColor Yellow
@"
.soci-list-container {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
}

.soci-list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
}

.soci-list-header h1 {
    margin: 0;
    color: #333;
}

.btn-create {
    padding: 10px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    font-weight: bold;
}

.btn-create:hover {
    background-color: #0056b3;
}

.loading {
    text-align: center;
    padding: 40px;
    font-size: 16px;
    color: #666;
}

.soci-list {
    margin-top: 20px;
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    background-color: white;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

th {
    background-color: #f8f9fa;
    padding: 12px;
    text-align: left;
    font-weight: bold;
    color: #333;
    border-bottom: 2px solid #dee2e6;
}

td {
    padding: 12px;
    border-bottom: 1px solid #dee2e6;
}

.no-data {
    text-align: center;
    padding: 40px;
    color: #666;
    font-style: italic;
}
"@ | Out-File -FilePath "$frontendRoot\src\components\SociList.css" -Encoding UTF8
Write-Host "  Creat: $frontendRoot\src\components\SociList.css" -ForegroundColor Green

# Resum final
Write-Host "`nESTRUCTURA DEL FRONTEND CREADA AMB EXIT!" -ForegroundColor Green
Write-Host "`nResum:" -ForegroundColor Cyan
Write-Host "  Carpeta principal: $frontendRoot"
Write-Host "  Subcarpetes: 3 (components, services, public)"
Write-Host "  Fitxers creats: 15"

Write-Host "`nPropers passes:" -ForegroundColor Yellow
Write-Host "  cd $frontendRoot"
Write-Host "  npm install"
Write-Host "  npm start"

Write-Host "`nAssegurat que el backend esta funcionant a: http://localhost:3000" -ForegroundColor Yellow
Write-Host "  Abans d'iniciar el frontend!" -ForegroundColor Yellow
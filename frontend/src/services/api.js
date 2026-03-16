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

// API per a socis
export const sociAPI = {
    getAll: () => api.get('/socis'),
    getById: (id) => api.get(`/socis/${id}`),
    getByCups: (cups) => api.get(`/socis/cups/${cups}`),
    create: (soci) => api.post('/socis', soci),
    update: (id, soci) => api.put(`/socis/${id}`, soci),
    delete: (id) => api.delete(`/socis/${id}`),
    login: (nom, password) => api.post('/socis/login', { nom, password }),
    loginByCups: (cups, password) => api.post('/socis/login-cups', { cups, password })
};

// ✅ NOU: API per a dispositius
export const deviceAPI = {
    // Obtenir tots els estats dels dispositius
    getAllStates: () => api.get('/devices/state'),
    
    // Obtenir estat d'un dispositiu específic
    getState: (deviceId) => api.get(`/devices/state/${deviceId}`),
    
    // Obtenir dispositius per CUPS
    getByCups: (cups) => api.get(`/devices/cups/${cups}`),
    
    // Afegir dispositiu a device_types
    addToTypes: (deviceData) => api.post('/device-types', deviceData),
    
    // Obtenir dispositius d'un soci (per soci_id)
    getBySoci: (sociId) => api.get(`/device-types/soci/${sociId}`),
    
    // Obtenir tots els dispositius de device_types
    getAllTypes: () => api.get('/device-types'),
    
    // Eliminar dispositiu de device_types
    deleteFromTypes: (id) => api.delete(`/device-types/${id}`)
};


// ✅ API per a programació de dispositius (device_schedule)
export const deviceScheduleAPI = {
    getByDeviceId: (deviceId) => 
        api.get(`/device-schedule/${encodeURIComponent(deviceId)}`),
    
    upsert: (deviceId, data) => 
        api.post(`/device-schedule/${encodeURIComponent(deviceId)}`, data),
    
    delete: (deviceId) => 
        api.delete(`/device-schedule/${encodeURIComponent(deviceId)}`),

    checkState: (deviceId) => 
        api.get(`/device-schedule/${encodeURIComponent(deviceId)}/check`),
        
    getAllActive: () => api.get('/device-schedule/active/all')
};



// ✅ NOU: API per a device_types (si vols separar)
export const deviceTypesAPI = {
    getAll: () => api.get('/device-types'),
    getById: (id) => api.get(`/device-types/${id}`),
    getBySoci: (sociId) => api.get(`/device-types/soci/${sociId}`),
    create: (data) => api.post('/device-types', data),
    update: (id, data) => api.put(`/device-types/${id}`, data),
    delete: (id) => api.delete(`/device-types/${id}`)
};

export default api;
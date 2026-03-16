import React, { createContext, useState, useContext, useEffect } from 'react';
import { sociAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth ha d\'usar-se dins de AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    // ✅ CANVIAT: login per nom (no cups)
    const login = async (nom, password) => {
        try {
            setError(null);
            const response = await sociAPI.login(nom, password); // Ara passem nom
            
            if (response.data.success) {
                const userData = response.data.data;
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
                return { success: true };
            } else {
                setError('Credencials incorrectes');
                return { success: false, error: 'Credencials incorrectes' };
            }
        } catch (err) {
            const errorMsg = err.response?.data?.message || 'Error de connexió';
            setError(errorMsg);
            return { success: false, error: errorMsg };
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    const value = {
        user,
        loading,
        error,
        login,
        logout,
        isAuthenticated: !!user
    };
   

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
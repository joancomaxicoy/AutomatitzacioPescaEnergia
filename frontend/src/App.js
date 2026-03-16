// src/App.js
import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import HomePublic from './components/HomePublic';
import Login from './components/Login';
import SociList from './components/SociList';
import WelcomeSoci from './components/WelcomeSoci';
import './App.css';
import DiscoverDevices from './components/DiscoverDevices';
import Devices from './components/Devices';
import DeviceSchedule from './components/DeviceSchedule';


function App() {
    const { isAuthenticated, user, logout } = useAuth();  // ✅ Afegir logout aquí
    const [currentView, setCurrentView] = useState('home');

    const navigateTo = (view) => {
        setCurrentView(view);
    };

    const handleLogout = () => {
        logout();  // ✅ Cridar la funció de logout
        navigateTo('home');  // Tornar a la pàgina d'inici
    };

    // Si està autenticat i intenta anar a home, mostra welcome
    if (isAuthenticated && currentView === 'home') {
        setCurrentView('welcome');
    }

    const renderView = () => {
        switch (currentView) {
            case 'home':
                return (
                    <HomePublic 
                        onNavigateToSocis={() => navigateTo('socis')}
                        onNavigateToLogin={() => navigateTo('login')}
                    />
                );
            
            case 'login':
                return <Login onLoginSuccess={() => navigateTo('welcome')} />;
            
            case 'socis':
                return <SociList onBack={() => navigateTo('home')} />;
            
            case 'welcome':
                return (
                    <WelcomeSoci 
                        user={user} 
                        onNavigateToSocis={() => navigateTo('socis')}
                        onNavigateToDiscover={() => navigateTo('discover')}
                        onNavigateToDevices={() => navigateTo('devices')} 
                        onLogout={handleLogout}  // ✅ Passar la funció de logout
                    />
                );
            case 'discover':
                 return <DiscoverDevices onBack={() => navigateTo('welcome')} />;
            
            case 'devices':
                     return  (
                        <Devices 
                             onBack={() => navigateTo('welcome')}
                             onNavigateToSchedule={(deviceId) => {
                             // Guardem l'ID del dispositiu per passar-lo a la pantalla de schedule
                             // Podem usar estat o passar-lo com a paràmetre
                             navigateTo('schedule');
                             // Si vols passar l'ID, necessites un estat global o context
                         }} 
                        />
                     );

            case 'schedule':
                    return <DeviceSchedule onBack={() => navigateTo('devices')} />;
            
            default:
                return <HomePublic 
                    onNavigateToSocis={() => navigateTo('socis')}
                    onNavigateToLogin={() => navigateTo('login')}
                    onNavigateToDevices={() => navigateTo('devices')}
                />;
        }
    };

    return (
        <div className="App">
            {renderView()}
        </div>
    );
}

export default App;
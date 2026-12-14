import React, { useEffect } from 'react';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './assets/css/Acabamento.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/pages/Login';
import Dashboard from './components/pages/Dashboard';
import { startKeepAlive } from './services/keepAlive';

function AppContent() {
    const { usuario } = useAuth();

    useEffect(() => {
        const intervalId = startKeepAlive(30);
        return () => {
            if (intervalId) {
                clearInterval(intervalId);
            }
        };
    }, []);

    if (window.location.hash.startsWith('#redefinir-senha=')) return <Login resetToken={window.location.hash.slice(17)} onResetClose={() => { localStorage.removeItem('token'); localStorage.removeItem('usuario'); window.location.replace(window.location.pathname + window.location.search); }} />;
    if (!usuario) {
        return <Login />;
    }

    return <Dashboard />;
}

function App() {
    return (
        <AuthProvider>
            <AppContent />
            <ToastContainer position="top-right" autoClose={3000} theme="light" className="imp-toast-container" style={{ zIndex: 6000 }} />
        </AuthProvider>
    );
}

export default App;

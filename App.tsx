
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { GlobalStateProvider, useGlobalState } from './context/GlobalStateContext';
import AuthPage from './pages/AuthPage';
import UserLayout from './components/UserLayout';
import AdminPanel from './pages/AdminPanel';

const AppContent: React.FC = () => {
    const { isAuthenticated, currentUser } = useGlobalState();

    if (!isAuthenticated || !currentUser) {
        return <AuthPage />;
    }
    
    if (currentUser.role === 'admin') {
        return <AdminPanel />;
    }

    return <UserLayout />;
};

const App: React.FC = () => {
    return (
        <GlobalStateProvider>
            <div className="bg-gray-900 text-gray-100 min-h-screen font-sans">
                <AppContent />
                <Toaster
                    position="top-right"
                    toastOptions={{
                        className: '',
                        style: {
                            background: '#333',
                            color: '#fff',
                        },
                    }}
                />
            </div>
        </GlobalStateProvider>
    );
};

export default App;

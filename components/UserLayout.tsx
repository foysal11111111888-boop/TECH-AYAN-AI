
import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { APP_NAME } from '../config';
import { GenerateIcon, BuyCreditsIcon, LogoutIcon, MenuIcon, CloseIcon, CoinsIcon, UserIcon, PaletteIcon } from './icons';
import UserDashboard from '../pages/UserDashboard';
import BuyCreditsPage from '../pages/BuyCreditsPage';

type NavItem = 'generate' | 'credits';

const UserLayout: React.FC = () => {
    const { currentUser, dispatch } = useGlobalState();
    const [activePage, setActivePage] = useState<NavItem>('generate');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    const navItems = [
        { id: 'generate', label: 'Generate', icon: GenerateIcon, page: <UserDashboard /> },
        { id: 'credits', label: 'Buy Credits', icon: BuyCreditsIcon, page: <BuyCreditsPage /> },
    ];

    const sidebarContent = (
        <div className="flex flex-col h-full">
            <div className="p-6 text-2xl font-bold text-white flex items-center gap-2">
                <PaletteIcon className="text-brand-400 h-8 w-8" />
                {APP_NAME}
            </div>
            <nav className="flex-1 px-4 space-y-2">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => {
                            setActivePage(item.id as NavItem);
                            setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg transition-colors ${
                            activePage === item.id
                                ? 'bg-brand-600 text-white'
                                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                        }`}
                    >
                        <item.icon className="h-6 w-6" />
                        {item.label}
                    </button>
                ))}
            </nav>
            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
                >
                    <LogoutIcon className="h-6 w-6" />
                    Logout
                </button>
            </div>
        </div>
    );
    
    const activeComponent = navItems.find(item => item.id === activePage)?.page;

    return (
        <div className="flex h-screen bg-gray-900">
            {/* Mobile Sidebar */}
            <div className={`fixed inset-0 bg-gray-800 z-40 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:hidden`}>
                {sidebarContent}
            </div>

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:w-64 bg-gray-800 text-white flex-shrink-0">
                {sidebarContent}
            </aside>

            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-gray-800 md:bg-gray-900 shadow-md p-4 flex justify-between items-center">
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="md:hidden text-white">
                        {isSidebarOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
                    </button>
                    <div className="hidden md:block"></div> {/* Spacer */}
                    <div className="flex items-center gap-4">
                         <div className="flex items-center gap-2 bg-gray-700 px-3 py-1.5 rounded-full text-white">
                            <CoinsIcon className="h-5 w-5 text-yellow-400" />
                            <span className="font-semibold">{currentUser?.credits} Credits</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <UserIcon className="h-6 w-6 text-brand-400"/>
                            <span className="font-medium">{currentUser?.name}</span>
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900 p-4 sm:p-6 lg:p-8">
                    {activeComponent}
                </main>
            </div>
        </div>
    );
};

export default UserLayout;


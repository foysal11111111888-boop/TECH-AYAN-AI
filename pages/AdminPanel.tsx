
import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { APP_NAME } from '../config';
import { User, PaymentRequest, CreditPackage, PaymentDetails } from '../types';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import {
    DashboardIcon, GenerateIcon, BuyCreditsIcon, UsersIcon, SettingsIcon, LogoutIcon,
    ApproveIcon, RejectIcon, PendingIcon, AddIcon, DeleteIcon, EditIcon, MenuIcon,
    CloseIcon, CoinsIcon, UserIcon, PaletteIcon
} from '../components/icons';

type AdminPage = 'dashboard' | 'users' | 'payments' | 'settings';

// Main Layout Component for Admin
const AdminPanel: React.FC = () => {
    const { currentUser, dispatch } = useGlobalState();
    const [activePage, setActivePage] = useState<AdminPage>('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    const handleLogout = () => dispatch({ type: 'LOGOUT' });

    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, component: <AdminDashboard /> },
        { id: 'users', label: 'Users', icon: UsersIcon, component: <AdminUserManagement /> },
        { id: 'payments', label: 'Payments', icon: BuyCreditsIcon, component: <AdminPayments /> },
        { id: 'settings', label: 'Settings', icon: SettingsIcon, component: <AdminSettings /> },
    ];

    const activeComponent = navItems.find(item => item.id === activePage)?.component;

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
                            setActivePage(item.id as AdminPage);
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
                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                    <LogoutIcon className="h-6 w-6" />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen bg-gray-900">
             <div className={`fixed inset-0 bg-gray-800 z-40 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out md:hidden`}>
                {sidebarContent}
            </div>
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
                        <div className="flex items-center gap-2">
                           <UserIcon className="h-6 w-6 text-brand-400"/>
                           <span className="font-medium">{currentUser?.name} (Admin)</span>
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

// Admin Dashboard Component
const AdminDashboard: React.FC = () => {
    const { users, payments, settings } = useGlobalState();
    const pendingApprovals = payments.filter(p => p.status === 'pending').length;
    const sessionRevenue = payments
        .filter(p => p.status === 'approved')
        .reduce((sum, p) => {
            const pkg = settings.creditPackages.find(cp => cp.id === p.packageId);
            return sum + (pkg?.price || 0);
        }, 0);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Session Users" value={users.length} icon={UsersIcon} />
                <StatCard title="Pending Approvals" value={pendingApprovals} icon={PendingIcon} />
                <StatCard title="Session Revenue" value={`৳${sessionRevenue.toLocaleString()}`} icon={CoinsIcon} />
            </div>
        </div>
    );
};

const StatCard: React.FC<{ title: string; value: string | number; icon: React.FC<{className?:string}> }> = ({ title, value, icon: Icon }) => (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex items-center justify-between">
        <div>
            <p className="text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-white">{value}</p>
        </div>
        <div className="bg-brand-500/20 p-3 rounded-full">
            <Icon className="h-6 w-6 text-brand-400" />
        </div>
    </div>
);


// User Management Component
const AdminUserManagement: React.FC = () => {
    const { users, dispatch } = useGlobalState();
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [credits, setCredits] = useState(0);

    const openCreditModal = (user: User) => {
        setSelectedUser(user);
        setCredits(0);
        setModalOpen(true);
    };

    const handleCreditChange = (add: boolean) => {
        if (selectedUser) {
            const newCredits = selectedUser.credits + (add ? credits : -credits);
            dispatch({ type: 'UPDATE_USER', payload: { ...selectedUser, credits: Math.max(0, newCredits) } });
            toast.success(`Credits updated for ${selectedUser.email}`);
            setModalOpen(false);
        }
    };

    const toggleBlockUser = (user: User) => {
        const newStatus = user.status === 'active' ? 'blocked' : 'active';
        dispatch({ type: 'UPDATE_USER', payload: { ...user, status: newStatus } });
        toast.success(`User ${user.email} has been ${newStatus}.`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">User Management</h1>
            <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                        <tr>
                            <th className="px-6 py-3">Email</th>
                            <th className="px-6 py-3">Credits</th>
                            <th className="px-6 py-3">Status</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.filter(u => u.role !== 'admin').map(user => (
                            <tr key={user.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700">
                                <td className="px-6 py-4 font-medium text-white">{user.email}</td>
                                <td className="px-6 py-4">{user.credits}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.status === 'active' ? 'bg-green-600/20 text-green-400' : 'bg-red-600/20 text-red-400'}`}>
                                        {user.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 flex items-center gap-2">
                                    <button onClick={() => openCreditModal(user)} className="text-brand-400 hover:text-brand-300">Manage Credits</button>
                                    <button onClick={() => toggleBlockUser(user)} className="text-yellow-400 hover:text-yellow-300">{user.status === 'active' ? 'Block' : 'Unblock'}</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title={`Manage Credits for ${selectedUser?.email}`}>
                <div className="space-y-4">
                    <p>Current Credits: {selectedUser?.credits}</p>
                    <input type="number" value={credits} onChange={e => setCredits(Number(e.target.value))} className="w-full bg-gray-700 p-2 rounded" />
                    <div className="flex gap-2">
                        <button onClick={() => handleCreditChange(true)} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">Add</button>
                        <button onClick={() => handleCreditChange(false)} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">Remove</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// Payments Management Component
const AdminPayments: React.FC = () => {
    const { payments, dispatch } = useGlobalState();
    const pendingPayments = payments.filter(p => p.status === 'pending');

    const handleApproval = (id: string, status: 'approved' | 'rejected') => {
        dispatch({ type: 'UPDATE_PAYMENT_STATUS', payload: { id, status } });
        toast.success(`Payment has been ${status}.`);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-white">Payment Verification</h1>
             <div className="bg-gray-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-300">
                    <thead className="text-xs text-gray-400 uppercase bg-gray-700">
                        <tr>
                            <th className="px-6 py-3">User Email</th>
                            <th className="px-6 py-3">Package</th>
                            <th className="px-6 py-3">TrxID</th>
                            <th className="px-6 py-3">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pendingPayments.map(p => (
                            <tr key={p.id} className="bg-gray-800 border-b border-gray-700 hover:bg-gray-700">
                                <td className="px-6 py-4 font-medium text-white">{p.userEmail}</td>
                                <td className="px-6 py-4">{p.packageName}</td>
                                <td className="px-6 py-4 font-mono">{p.trxId}</td>
                                <td className="px-6 py-4 flex gap-2">
                                    <button onClick={() => handleApproval(p.id, 'approved')} className="flex items-center gap-1 text-green-400 hover:text-green-300"><ApproveIcon className="h-4 w-4"/>Approve</button>
                                    <button onClick={() => handleApproval(p.id, 'rejected')} className="flex items-center gap-1 text-red-400 hover:text-red-300"><RejectIcon className="h-4 w-4"/>Reject</button>
                                </td>
                            </tr>
                        ))}
                         {pendingPayments.length === 0 && (
                            <tr>
                                <td colSpan={4} className="text-center py-8 text-gray-400">No pending payments.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Settings Management Component
const AdminSettings: React.FC = () => {
    const { settings, dispatch } = useGlobalState();
    const [paymentDetails, setPaymentDetails] = useState(settings.paymentDetails);
    const [packages, setPackages] = useState(settings.creditPackages);
    const [isPackageModalOpen, setPackageModalOpen] = useState(false);
    const [editingPackage, setEditingPackage] = useState<CreditPackage | null>(null);

    const handlePaymentDetailsSave = () => {
        dispatch({ type: 'UPDATE_PAYMENT_DETAILS', payload: paymentDetails });
        toast.success('Payment details updated.');
    };

    const handleQrUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPaymentDetails(prev => ({ ...prev, qrCodeUrl: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };
    
    const openPackageModal = (pkg: CreditPackage | null) => {
        setEditingPackage(pkg || { id: '', name: '', credits: 0, price: 0 });
        setPackageModalOpen(true);
    };

    const handlePackageSave = () => {
        if(editingPackage) {
            if (editingPackage.id) { // Editing
                dispatch({ type: 'UPDATE_CREDIT_PACKAGE', payload: editingPackage });
            } else { // Adding
                dispatch({ type: 'ADD_CREDIT_PACKAGE', payload: { ...editingPackage, id: `pkg-${Date.now()}` } });
            }
            toast.success(`Package ${editingPackage.id ? 'updated' : 'added'}.`);
            setPackageModalOpen(false);
        }
    };

    const handlePackageDelete = (id: string) => {
        if(window.confirm("Are you sure you want to delete this package?")) {
            dispatch({ type: 'DELETE_CREDIT_PACKAGE', payload: id });
            toast.success('Package deleted.');
        }
    };
    

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-white">Website Configuration</h1>

            {/* Payment Settings */}
            <div className="bg-gray-800 p-6 rounded-lg">
                <h2 className="text-xl font-semibold mb-4 text-white">Payment Settings</h2>
                <div className="space-y-4">
                    <input type="text" placeholder="Method Name" value={paymentDetails.methodName} onChange={e => setPaymentDetails(p => ({ ...p, methodName: e.target.value }))} className="w-full bg-gray-700 p-2 rounded" />
                    <input type="text" placeholder="Account Number" value={paymentDetails.accountNumber} onChange={e => setPaymentDetails(p => ({ ...p, accountNumber: e.target.value }))} className="w-full bg-gray-700 p-2 rounded" />
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">QR Code</label>
                        <input type="file" accept="image/*" onChange={handleQrUpload} className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
                        {paymentDetails.qrCodeUrl && <img src={paymentDetails.qrCodeUrl} alt="QR Code" className="mt-2 h-24 w-24 rounded bg-white p-1" />}
                    </div>
                    <button onClick={handlePaymentDetailsSave} className="bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded">Save Payment Details</button>
                </div>
            </div>

            {/* Credit Packages */}
            <div className="bg-gray-800 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-white">Credit Packages</h2>
                    <button onClick={() => openPackageModal(null)} className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded"><AddIcon className="h-5 w-5"/> Add Package</button>
                </div>
                <div className="space-y-2">
                    {settings.creditPackages.map(pkg => (
                        <div key={pkg.id} className="flex justify-between items-center p-3 bg-gray-700 rounded">
                            <span>{pkg.name} - {pkg.credits} Credits - ৳{pkg.price}</span>
                            <div className="flex gap-2">
                                <button onClick={() => openPackageModal(pkg)} className="text-blue-400 hover:text-blue-300"><EditIcon className="h-5 w-5"/></button>
                                <button onClick={() => handlePackageDelete(pkg.id)} className="text-red-400 hover:text-red-300"><DeleteIcon className="h-5 w-5"/></button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            
            <Modal isOpen={isPackageModalOpen} onClose={() => setPackageModalOpen(false)} title={editingPackage?.id ? "Edit Package" : "Add Package"}>
                <div className="space-y-4">
                    <input type="text" placeholder="Package Name" value={editingPackage?.name} onChange={e => setEditingPackage(p => p ? { ...p, name: e.target.value } : null)} className="w-full bg-gray-700 p-2 rounded" />
                    <input type="number" placeholder="Credits" value={editingPackage?.credits} onChange={e => setEditingPackage(p => p ? { ...p, credits: Number(e.target.value) } : null)} className="w-full bg-gray-700 p-2 rounded" />
                    <input type="number" placeholder="Price (৳)" value={editingPackage?.price} onChange={e => setEditingPackage(p => p ? { ...p, price: Number(e.target.value) } : null)} className="w-full bg-gray-700 p-2 rounded" />
                    <button onClick={handlePackageSave} className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-2 px-4 rounded">Save Package</button>
                </div>
            </Modal>
        </div>
    );
};


export default AdminPanel;

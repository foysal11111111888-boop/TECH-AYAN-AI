
import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { CreditPackage, PaymentRequest } from '../types';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import { CoinsIcon } from '../components/icons';

const BuyCreditsPage: React.FC = () => {
    const { settings, currentUser, dispatch } = useGlobalState();
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);
    const [trxId, setTrxId] = useState('');

    const handleBuyNow = (pkg: CreditPackage) => {
        setSelectedPackage(pkg);
        setModalOpen(true);
    };

    const handleSubmitPayment = () => {
        if (!trxId.trim()) {
            toast.error("Please enter the Transaction ID.");
            return;
        }
        if (selectedPackage && currentUser) {
            const newPaymentRequest: PaymentRequest = {
                id: `payment-${Date.now()}`,
                userId: currentUser.id,
                userEmail: currentUser.email,
                packageId: selectedPackage.id,
                packageName: selectedPackage.name,
                trxId: trxId,
                status: 'pending',
                createdAt: new Date().toISOString()
            };
            dispatch({ type: 'ADD_PAYMENT_REQUEST', payload: newPaymentRequest });
            toast.success("Payment request submitted! Please wait for approval.");
            setModalOpen(false);
            setTrxId('');
            setSelectedPackage(null);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Buy Credits</h1>
                <p className="text-gray-400 mt-1">Choose a package that suits your needs.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {settings.creditPackages.map(pkg => (
                    <div key={pkg.id} className="bg-gray-800 rounded-lg shadow-lg p-6 flex flex-col text-center items-center transform hover:scale-105 transition-transform duration-300">
                        <div className="bg-brand-500/20 p-4 rounded-full mb-4">
                            <CoinsIcon className="h-10 w-10 text-brand-400" />
                        </div>
                        <h2 className="text-2xl font-semibold text-white">{pkg.name}</h2>
                        <p className="text-yellow-400 text-4xl font-bold my-4">{pkg.credits.toLocaleString()}</p>
                        <p className="text-gray-400 mb-6">Credits</p>
                        <div className="text-3xl font-bold text-white mb-6">
                            <span className="text-brand-400">৳</span>{pkg.price}
                        </div>
                        <button
                            onClick={() => handleBuyNow(pkg)}
                            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
                        >
                            Buy Now
                        </button>
                    </div>
                ))}
            </div>
            
            <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title={`Purchase: ${selectedPackage?.name || ''}`}>
                <div className="space-y-4">
                    <div className="bg-gray-700 p-4 rounded-lg text-center">
                        <h4 className="font-semibold text-lg text-white">Payment Method: {settings.paymentDetails.methodName}</h4>
                        <p className="text-gray-300">Account Number: <span className="font-mono">{settings.paymentDetails.accountNumber}</span></p>
                        {settings.paymentDetails.qrCodeUrl && (
                            <img src={settings.paymentDetails.qrCodeUrl} alt="Payment QR Code" className="mx-auto mt-4 rounded-lg h-48 w-48 object-contain" />
                        )}
                        <p className="mt-4 text-white font-bold text-xl">Amount to Pay: ৳{selectedPackage?.price}</p>
                    </div>
                    <div>
                        <label htmlFor="trxId" className="block mb-2 text-sm font-medium text-gray-300">Transaction ID (TrxID)</label>
                        <input
                            type="text"
                            id="trxId"
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            className="bg-gray-600 border border-gray-500 text-white text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 block w-full p-2.5"
                            placeholder="Enter your TrxID here"
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg bg-gray-600 hover:bg-gray-500 text-white font-semibold transition">Cancel</button>
                        <button onClick={handleSubmitPayment} className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold transition">Submit Request</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default BuyCreditsPage;

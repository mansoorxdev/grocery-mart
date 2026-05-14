import { useState, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import type { Product, BillDetails } from '../types';
import ProductList from '../components/ProductList';
import CartSummary from '../components/CartSummary';
import EmiOptions from '../components/EmiOptions';

const UserDashboard = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [billDetails, setBillDetails] = useState<BillDetails | null>(null);
    const [billId, setBillId] = useState<number | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState('');
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [hasCelebrated, setHasCelebrated] = useState(false);

    useEffect(() => {
        fetchProducts();
        initializeBill();
    }, []);

    useEffect(() => {
        const filtered = products.filter(product => 
            product.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setFilteredProducts(filtered);
    }, [searchQuery, products]);

    useEffect(() => {
        if (billDetails?.bill?.discountAmount && billDetails.bill.discountAmount > 0 && !hasCelebrated) {
            triggerCelebration();
            setHasCelebrated(true);
        } else if (!billDetails?.bill?.discountAmount || billDetails.bill.discountAmount === 0) {
            setHasCelebrated(false);
        }
    }, [billDetails?.bill?.discountAmount]);

    const triggerCelebration = () => {
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 200 };

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        toast.success('Congratulations! 10% Discount Applied! 🎉', {
            duration: 4000,
            position: 'top-center',
            style: {
                background: '#10b981',
                color: '#fff',
                fontWeight: 'bold'
            }
        });
    };

    const fetchProducts = async () => {
        try {
            const res = await api.get('/products');
            setProducts(res.data.data);
            setFilteredProducts(res.data.data);
        } catch (err: any) {
            console.error('Failed to fetch products', err);
        }
    };

    const initializeBill = async () => {
        try {
            setLoading(true);
            const res = await api.post('/bills');
            setBillId(res.data.data.id);
            fetchBillDetails(res.data.data.id);
        } catch (err: any) {
            setError('Failed to initialize bill');
            setLoading(false);
        }
    };

    const fetchBillDetails = async (id: number) => {
        try {
            const res = await api.get(`/bills/${id}`);
            setBillDetails(res.data.data);
        } catch (err: any) {
            setError('Failed to fetch bill details');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (productId: number) => {
        if (!billId) return;
        try {
            await api.post(`/bills/${billId}/items`, { productId, quantity: 1 });
            fetchBillDetails(billId);
            fetchProducts();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to add item');
        }
    };

    const handleUpdateQuantity = async (productId: number, change: number) => {
        if (!billId) return;
        try {
            await api.post(`/bills/${billId}/items`, { productId, quantity: change });
            fetchBillDetails(billId);
            fetchProducts();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to update quantity');
        }
    };

    const handleRemoveItem = async (itemId: number) => {
        if (!billId) return;
        try {
            await api.delete(`/bills/${billId}/items/${itemId}`);
            fetchBillDetails(billId);
            fetchProducts();
        } catch (err: any) {
            toast.error('Failed to remove item');
        }
    };

    const handleCheckoutInit = () => {
        if (!billId) return;
        setShowPaymentModal(true);
    };

    const handleConfirmCheckout = async () => {
        if (!billId || !selectedPayment) return;
        try {
            await api.post(`/bills/${billId}/checkout`, { paymentMethod: selectedPayment });
            toast.success('Checkout successful!');
            setShowPaymentModal(false);
            
            // Start a new bill to clear the cart UI
            initializeBill();
            setSelectedPayment('');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to checkout');
        }
    };

    const handleNewBill = () => {
        setBillDetails(null);
        setSelectedPayment('');
        initializeBill();
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 mt-8 pb-12">
            {error && (
                <div className="bg-rose-500/20 border border-rose-500 text-rose-300 px-4 py-3 rounded-lg mb-6">
                    {error}
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h2 className="text-3xl font-bold text-[var(--color-text)]">Marketplace</h2>
                <div className="relative w-full md:w-96">
                    <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] px-4 py-2 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[var(--color-text-muted)] absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                {billDetails?.bill.status === 'COMPLETED' && (
                    <button 
                        onClick={handleNewBill}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg font-semibold transition-all shadow-lg shadow-emerald-600/20"
                    >
                        Start New Bill
                    </button>
                )}
            </div>

            <div>
                <ProductList 
                    products={filteredProducts} 
                    cartItems={billDetails?.bill?.items || []}
                    onAddToCart={handleAddToCart} 
                    onUpdateQuantity={handleUpdateQuantity}
                />
            </div>

            {/* Floating Cart Button */}
            <button 
                onClick={() => setIsCartOpen(true)}
                className="fixed bottom-8 right-8 bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] transition-transform hover:scale-110 z-40"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                {billDetails?.bill?.items && billDetails.bill.items.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-lg border-2 border-[var(--color-background)]">
                        {billDetails.bill.items.length}
                    </span>
                )}
            </button>

            {/* Floating Cart Drawer */}
            <div className={`fixed inset-0 z-50 transition-opacity duration-300 ${isCartOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                {/* Backdrop */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
                
                {/* Drawer */}
                <div className={`absolute top-0 right-0 h-full w-full max-w-md bg-[var(--color-background)] border-l border-[var(--color-border)] shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="p-6 border-b border-[var(--color-border)] flex justify-between items-center bg-[var(--color-surface)]">
                        <div className="flex items-center space-x-3">
                            <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-[var(--color-text)]">Your Cart</h3>
                        </div>
                        <button onClick={() => setIsCartOpen(false)} className="text-[var(--color-text-muted)] hover:text-rose-400 transition-colors bg-[var(--color-surface-hover)] p-2 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                        <CartSummary 
                            bill={billDetails?.bill || null} 
                            onRemoveItem={handleRemoveItem}
                            onUpdateQuantity={handleUpdateQuantity}
                            onCheckout={() => {
                                setIsCartOpen(false);
                                handleCheckoutInit();
                            }} 
                        />
                        {billDetails?.emi.isEligible && (
                            <div className="mt-6">
                                <EmiOptions 
                                    isEligible={billDetails.emi.isEligible} 
                                    options={billDetails.emi.options} 
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Payment Selection Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center px-4">
                    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] w-full max-w-md rounded-2xl p-8 shadow-2xl animate-fade-in-up">
                        <h3 className="text-2xl font-bold text-[var(--color-text)] mb-6">Select Payment Method</h3>
                        <div className="space-y-3 mb-8">
                            {['Cash', 'Credit Card', 'UPI', 'EMI Plan'].map((method) => {
                                const isEmi = method === 'EMI Plan';
                                const isEligible = billDetails?.emi.isEligible;
                                const isDisabled = isEmi && !isEligible;

                                return (
                                    <label 
                                        key={method}
                                        className={`flex flex-col p-4 rounded-xl border transition-all cursor-pointer ${
                                            selectedPayment === method 
                                            ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' 
                                            : isDisabled
                                            ? 'bg-[var(--color-surface)] border-[var(--color-border)] opacity-40 cursor-not-allowed'
                                            : 'bg-[var(--color-surface-hover)] border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-emerald-500/50'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <span className="font-bold">{method}</span>
                                                {isEmi && (
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                                        isEligible ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-rose-500/10 border-rose-500/50 text-rose-400'
                                                    }`}>
                                                        {isEligible ? 'Eligible' : 'Needs >$100'}
                                                    </span>
                                                )}
                                            </div>
                                            <input 
                                                type="radio" 
                                                name="payment" 
                                                className="hidden"
                                                disabled={isDisabled}
                                                checked={selectedPayment === method}
                                                onChange={() => setSelectedPayment(method)}
                                            />
                                            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                                                selectedPayment === method ? 'border-emerald-500' : 'border-[var(--color-text-muted)]'
                                            }`}>
                                                {selectedPayment === method && <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />}
                                            </div>
                                        </div>
                                        {isEmi && isEligible && selectedPayment === method && (
                                            <div className="mt-4 pt-4 border-t border-emerald-500/20 grid grid-cols-3 gap-2 animate-fade-in">
                                                {billDetails?.emi.options.map(opt => (
                                                    <div key={opt.months} className="bg-emerald-500/5 p-2 rounded-lg text-center border border-emerald-500/20">
                                                        <div className="text-[10px] text-emerald-300 uppercase font-black">{opt.months} Mo</div>
                                                        <div className="text-sm font-bold text-emerald-400">${opt.emiPerMonth}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </label>
                                );
                            })}
                        </div>
                        <div className="flex space-x-4">
                            <button 
                                onClick={() => setShowPaymentModal(false)}
                                className="flex-1 px-4 py-3 rounded-xl bg-[var(--color-surface-hover)] hover:bg-[var(--color-border)] text-[var(--color-text)] font-bold transition-all"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleConfirmCheckout}
                                disabled={!selectedPayment}
                                className="flex-1 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-[var(--color-surface-hover)] text-white font-bold transition-all shadow-lg shadow-emerald-600/20"
                            >
                                Pay & Finish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserDashboard;

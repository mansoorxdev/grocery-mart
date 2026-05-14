import { useState, useEffect } from 'react';
import api from '../api';

const OrderHistory = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await api.get('/bills/history');
                setOrders(res.data.data);
            } catch (err) {
                console.error('Failed to fetch order history');
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 mt-8 pb-12">
            <h2 className="text-3xl font-bold text-[var(--color-text)] mb-8">My Purchase History</h2>
            
            <div className="space-y-6">
                {orders.map((order) => (
                    <div key={order.id} className="bg-[var(--color-surface)] rounded-2xl overflow-hidden border border-[var(--color-border)] shadow-lg">
                        <div className="bg-[var(--color-surface-hover)]/50 px-6 py-4 flex justify-between items-center border-b border-[var(--color-border)]">
                            <div>
                                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest font-black">Order ID: #{order.id}</p>
                                <p className="text-[var(--color-text-muted)] text-sm">{new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString()}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-widest font-black">Payment Method</p>
                                <p className="text-emerald-400 font-bold">{order.paymentMethod}</p>
                            </div>
                        </div>
                        
                        <div className="px-6 py-4">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="text-[var(--color-text-muted)] text-xs uppercase">
                                        <th className="pb-3">Product</th>
                                        <th className="pb-3 text-center">Qty</th>
                                        <th className="pb-3 text-right">Price</th>
                                    </tr>
                                </thead>
                                <tbody className="text-[var(--color-text)] text-sm">
                                    {order.items.map((item: any) => (
                                        <tr key={item.id} className="border-b border-[var(--color-border)]/30 last:border-0">
                                            <td className="py-2 font-medium">{item.product.name}</td>
                                            <td className="py-2 text-center">{item.quantity}</td>
                                            <td className="py-2 text-right">${item.totalPrice}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        
                        <div className="bg-[var(--color-surface-hover)]/30 px-6 py-4 border-t border-[var(--color-border)]/50 flex justify-end">
                            <div className="text-right space-y-1">
                                <div className="flex justify-between w-48 text-sm">
                                    <span className="text-[var(--color-text-muted)]">Subtotal</span>
                                    <span className="text-[var(--color-text)]">${order.subTotal}</span>
                                </div>
                                <div className="flex justify-between w-48 text-sm">
                                    <span className="text-[var(--color-text-muted)]">Tax (18%)</span>
                                    <span className="text-[var(--color-text)]">${order.taxAmount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between w-48 text-lg font-bold">
                                    <span className="text-[var(--color-text)]">Total</span>
                                    <span className="text-emerald-400">${order.grandTotal.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                
                {orders.length === 0 && (
                    <div className="text-center py-20 bg-[var(--color-surface)]/50 rounded-2xl border-2 border-dashed border-[var(--color-border)]">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-[var(--color-text-muted)] mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                        </svg>
                        <p className="text-[var(--color-text-muted)] text-lg">You haven't made any purchases yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistory;

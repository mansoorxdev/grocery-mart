import React from 'react';
import type { Bill } from '../types';

interface CartSummaryProps {
    bill: Bill | null;
    onRemoveItem: (itemId: number) => void;
    onUpdateQuantity: (productId: number, change: number) => void;
    onCheckout: () => void;
}

const CartSummary: React.FC<CartSummaryProps> = ({ bill, onRemoveItem, onUpdateQuantity, onCheckout }) => {
    const BACKEND_URL = 'http://localhost:3000';
    if (!bill || !bill.items || bill.items.length === 0) {
        return (
            <div className="bg-[var(--color-surface)] rounded-xl p-6 shadow-lg border border-[var(--color-border)] text-center">
                <p className="text-[var(--color-text-muted)]">Your cart is empty.</p>
            </div>
        );
    }

    return (
        <div className="bg-[var(--color-surface)] rounded-xl p-6 shadow-lg border border-[var(--color-border)]">
            <h2 className="text-2xl font-bold text-[var(--color-text)] mb-6 border-b border-[var(--color-border)] pb-2">Cart Summary</h2>
            <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                {bill.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-center bg-[var(--color-surface-hover)]/50 p-3 rounded-lg">
                        <div className="flex items-center space-x-3">
                            {item.product.imageUrl ? (
                                <img 
                                    src={`${BACKEND_URL}${item.product.imageUrl}`} 
                                    alt={item.product.name} 
                                    className="h-10 w-10 rounded object-cover border border-[var(--color-border)]"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded bg-[var(--color-surface-hover)] flex items-center justify-center text-[var(--color-text-muted)] border border-[var(--color-border)]">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                    </svg>
                                </div>
                            )}
                            <div>
                            <h4 className="text-[var(--color-text)] font-medium">{item.product.name}</h4>
                            <div className="flex items-center space-x-2 mt-1">
                                <button 
                                    onClick={() => onUpdateQuantity(item.product.id, -1)}
                                    className="bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-border)] w-6 h-6 rounded flex items-center justify-center transition-colors font-bold"
                                >
                                    -
                                </button>
                                <span className="text-sm text-[var(--color-text-muted)] font-medium w-4 text-center">{item.quantity}</span>
                                <button 
                                    onClick={() => onUpdateQuantity(item.product.id, 1)}
                                    disabled={item.quantity >= 5 || item.quantity >= item.product.stock}
                                    className="bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-border)] disabled:opacity-50 disabled:cursor-not-allowed w-6 h-6 rounded flex items-center justify-center transition-colors font-bold"
                                >
                                    +
                                </button>
                                <span className="text-xs text-[var(--color-text-muted)] ml-1">× ${item.priceAtPurchase.toLocaleString('en-US')}</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                            <span className="text-[var(--color-text)] font-semibold">${item.totalPrice.toLocaleString('en-US')}</span>
                            <button
                                onClick={() => onRemoveItem(item.id)}
                                className="text-rose-400 hover:text-rose-300 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="border-t border-[var(--color-border)] pt-4 space-y-2 mb-6">
                <div className="flex justify-between text-[var(--color-text-muted)]">
                    <span>Subtotal</span>
                    <span>${bill.subTotal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-[var(--color-text-muted)]">
                    <span>Tax (18%)</span>
                    <span>${bill.taxAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                </div>
                {bill.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400 font-bold animate-pulse">
                        <span>Discount ({bill.discountPercentage}%)</span>
                        <span>-${bill.discountAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                    </div>
                )}
                <div className="flex justify-between text-xl font-bold text-emerald-400 mt-2 pt-2 border-t border-[var(--color-border)]/50">
                    <span>Grand Total</span>
                    <span>${bill.grandTotal.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
                </div>
            </div>
            
            <button
                onClick={onCheckout}
                disabled={bill.status === 'COMPLETED'}
                className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-[var(--color-surface-hover)] text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-lg shadow-emerald-500/20"
            >
                {bill.status === 'COMPLETED' ? 'Completed' : 'Checkout Now'}
            </button>
        </div>
    );
};

export default CartSummary;

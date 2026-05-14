import React from 'react';
import type { Product, BillItem } from '../types';

interface ProductListProps {
    products: Product[];
    cartItems: BillItem[];
    onAddToCart: (productId: number) => void;
    onUpdateQuantity: (productId: number, change: number) => void;
}

const ProductList: React.FC<ProductListProps> = ({ products, cartItems, onAddToCart, onUpdateQuantity }) => {
    const BACKEND_URL = 'http://localhost:3000';
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
                const cartItem = cartItems.find(item => item.product.id === product.id);
                return (
                    <div key={product.id} className="bg-[var(--color-surface)] rounded-2xl p-5 shadow-lg border border-[var(--color-border)] transition-transform transform hover:-translate-y-1 hover:shadow-2xl flex flex-col h-full">
                        {/* Product Image */}
                        <div className="w-full aspect-square bg-[var(--color-surface-hover)] rounded-xl mb-4 flex items-center justify-center text-[var(--color-text-muted)] border border-[var(--color-border)]/50 overflow-hidden">
                            {product.imageUrl ? (
                                <img 
                                    src={`${BACKEND_URL}${product.imageUrl}`} 
                                    alt={product.name} 
                                    className="w-full h-full object-cover transition-transform hover:scale-110 duration-500"
                                />
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                            )}
                        </div>
                        
                        <div className="flex-1 flex flex-col">
                            <h3 className="text-lg font-bold text-[var(--color-text)] mb-2 line-clamp-2">{product.name}</h3>
                            <div className="flex justify-between items-end mb-4 mt-auto">
                            <span className="text-emerald-400 font-semibold text-lg">${product.price.toLocaleString('en-US')}</span>
                            {product.stock > 10 ? (
                                <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                                    In Stock
                                </span>
                            ) : product.stock > 0 ? (
                                <span className="text-xs font-bold text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full border border-rose-500/20 animate-pulse">
                                    Few items left
                                </span>
                            ) : (
                                <span className="text-xs font-bold text-slate-500 bg-slate-500/10 px-2.5 py-1 rounded-full border border-slate-500/20">
                                    Out of Stock
                                </span>
                            )}
                        </div>
                        {cartItem ? (
                            <div className="flex items-center justify-between bg-[var(--color-surface-hover)] rounded-lg p-1 border border-[var(--color-border)]">
                                <button 
                                    onClick={() => onUpdateQuantity(product.id, -1)}
                                    className="w-10 h-10 flex items-center justify-center text-[var(--color-text)] hover:bg-rose-500/20 hover:text-rose-400 rounded-md font-bold transition-colors"
                                >
                                    -
                                </button>
                                <span className="font-bold text-[var(--color-text)] text-lg">{cartItem.quantity}</span>
                                <button 
                                    onClick={() => onUpdateQuantity(product.id, 1)}
                                    disabled={cartItem.quantity >= 5 || cartItem.quantity >= product.stock}
                                    className="w-10 h-10 flex items-center justify-center text-[var(--color-text)] hover:bg-emerald-500/20 hover:text-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-md font-bold transition-colors"
                                >
                                    +
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => onAddToCart(product.id)}
                                disabled={product.stock <= 0}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-[var(--color-surface-hover)] text-white font-medium py-2.5 px-4 rounded-lg transition-colors"
                            >
                                {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                            </button>
                        )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default ProductList;

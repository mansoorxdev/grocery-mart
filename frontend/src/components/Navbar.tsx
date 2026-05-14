import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="bg-[var(--color-surface)]/80 backdrop-blur-md border-b border-[var(--color-border)] sticky top-0 z-50 shadow-lg transition-colors">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center space-x-8">
                    <Link to="/" className="flex items-center space-x-3">
                        <div className="bg-gradient-to-br from-emerald-500 to-lime-600 p-2 rounded-lg shadow-lg shadow-emerald-500/30">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-lime-400 tracking-tight">
                            FreshMart
                        </h1>
                    </Link>
                    
                    <nav className="hidden md:flex space-x-1">
                        {user && user.role !== 'ADMIN' && (
                            <Link 
                                to="/" 
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${location.pathname === '/' ? 'bg-emerald-500/10 text-emerald-400' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg(--color-surface-hover)/50'}`}
                            >
                                Shop
                            </Link>
                        )}
                        {user && user.role !== 'ADMIN' && (
                            <Link 
                                to="/history" 
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${location.pathname === '/history' ? 'bg-emerald-500/10 text-emerald-400' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]/50'}`}
                            >
                                My Orders
                            </Link>
                        )}
                        {user?.role === 'ADMIN' && (
                            <>
                                <Link 
                                    to="/admin" 
                                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${location.pathname === '/admin' ? 'bg-emerald-500/10 text-emerald-400' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]/50'}`}
                                >
                                    Inventory
                                </Link>
                                <Link 
                                    to="/admin/orders" 
                                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${location.pathname === '/admin/orders' ? 'bg-emerald-500/10 text-emerald-400' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]/50'}`}
                                >
                                    All Orders
                                </Link>
                            </>
                        )}
                    </nav>
                </div>

                <div className="flex items-center space-x-4">
                    <button 
                        onClick={toggleTheme}
                        className="p-2 rounded-lg bg-[var(--color-surface-hover)] text-[var(--color-text)] hover:bg-emerald-500/20 hover:text-emerald-400 transition-all border border-[var(--color-border)]"
                        aria-label="Toggle Theme"
                    >
                        {theme === 'dark' ? (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                            </svg>
                        )}
                    </button>

                    {user ? (
                        <>
                            <div className="text-right hidden sm:block">
                                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Logged in as</p>
                                <p className="text-sm text-emerald-400 font-bold">{user.email} ({user.role})</p>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="bg-[var(--color-surface-hover)] hover:bg-rose-500/10 hover:text-rose-400 text-[var(--color-text)] px-4 py-2 rounded-lg text-sm font-bold transition-all border border-[var(--color-border)]"
                            >
                                Log Out
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center space-x-4">
                            <Link to="/login" className="text-[var(--color-text-muted)] hover:text-emerald-400 font-bold text-sm transition-colors">
                                Sign In
                            </Link>
                            <Link to="/register" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-lg shadow-emerald-600/20">
                                Register
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;

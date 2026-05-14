import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await api.post('/auth/login', { email, password });
            // Extra frontend guard: user login should never return admin role
            if (res.data.data.user.role === 'ADMIN') {
                setError('Admins must use the Admin Portal to login.');
                return;
            }
            login(res.data.data.user, res.data.data.token);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-[var(--color-surface)] rounded-2xl p-8 shadow-2xl border border-[var(--color-border)]">
                <div className="text-center mb-8">
                    <div className="inline-flex bg-emerald-500/10 p-3 rounded-full mb-4 text-emerald-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 00-2 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-3xl font-bold text-[var(--color-text)]">Sign In</h2>
                    <p className="text-[var(--color-text-muted)] mt-2">Welcome back to FreshMart</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    {error && (
                        <div className="bg-rose-500/20 border border-rose-500 text-rose-300 px-4 py-2 rounded-lg text-sm text-center">
                            {error}
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">Email Address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[var(--color-text)] px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                            placeholder="your@email.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-[var(--color-text-muted)] mb-2">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-[var(--color-text)] px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                            placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-[var(--color-surface-hover)] text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20"
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>
                
                <div className="mt-8 pt-6 border-t border-[var(--color-border)] text-center space-y-3">
                    <p className="text-[var(--color-text-muted)] text-sm">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-bold">
                            Create Account
                        </Link>
                    </p>
                    <p className="text-xs text-[var(--color-text-muted)]/60">
                        Admin?{' '}
                        <Link to="/admin/login" className="text-amber-500 hover:text-amber-400 font-bold">
                            Go to Admin Portal →
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

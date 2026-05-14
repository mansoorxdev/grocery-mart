import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import OrderHistory from './pages/OrderHistory';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import ProtectedRoute from './components/ProtectedRoute';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';

function App() {
    return (
        <ThemeProvider>
            <AuthProvider>
                <Router>
                    <div className="min-h-screen font-sans">
                        <Toaster 
                            position="top-center" 
                            toastOptions={{
                                style: {
                                    background: 'var(--color-surface)',
                                    color: 'var(--color-text)',
                                    border: '1px solid var(--color-border)',
                                },
                            }} 
                        />
                        <Navbar />
                        <main>
                        <Routes>
                            <Route 
                                path="/" 
                                element={
                                    <ProtectedRoute userOnly>
                                        <UserDashboard />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/admin/login" element={<AdminLogin />} />
                            <Route 
                                path="/history" 
                                element={
                                    <ProtectedRoute userOnly>
                                        <OrderHistory />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/admin" 
                                element={
                                    <ProtectedRoute adminOnly>
                                        <AdminDashboard />
                                    </ProtectedRoute>
                                } 
                            />
                            <Route 
                                path="/admin/orders" 
                                element={
                                    <ProtectedRoute adminOnly>
                                        <AdminOrders />
                                    </ProtectedRoute>
                                } 
                            />
                        </Routes>
                    </main>
                </div>
                </Router>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;

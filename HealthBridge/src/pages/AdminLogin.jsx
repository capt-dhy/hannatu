import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/common/AuthLayout';

const AdminLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, logout } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const { user } = await login(formData);
            if (!['pharmacist', 'admin'].includes(user?.role)) {
                await logout();
                setError('This sign-in is for Hijirah pharmacists and administrators.');
                return;
            }
            navigate('/admin');
        } catch (loginError) {
            setError(loginError.response?.data?.message || 'We could not verify these details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout variant="staff">
            <div className="auth-heading">
                <span className="auth-heading-kicker"><i className="bi bi-shield-lock"></i> Secure staff portal</span>
                <h2>Welcome to your workspace</h2>
                <p>Sign in with your pharmacist or administrator account.</p>
            </div>
            {error && <div className="auth-error" role="alert"><i className="bi bi-exclamation-circle-fill"></i><span>{error}</span></div>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-field">
                    <label htmlFor="staff-email">Work email</label>
                    <div className="auth-input-wrap"><i className="bi bi-envelope"></i><input id="staff-email" type="email" autoComplete="username" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} required placeholder="name@hijirah.com" /></div>
                </div>
                <div className="auth-field">
                    <label htmlFor="staff-password">Password</label>
                    <div className="auth-input-wrap"><i className="bi bi-lock"></i><input id="staff-password" type="password" autoComplete="current-password" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} required placeholder="Enter your password" /></div>
                </div>
                <button type="submit" className="auth-submit" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm"></span>Signing in…</> : <>Sign in to workspace <i className="bi bi-arrow-right"></i></>}</button>
            </form>
            <div className="auth-staff-notice"><i className="bi bi-shield-check"></i><span>Authorized for Hijirah pharmacists and administrators. Your account role is verified before workspace access.</span></div>
            <p className="auth-staff-links"><Link to="/login">Customer sign in</Link><span>·</span><Link to="/">Return to store</Link></p>
        </AuthLayout>
    );
};

export default AdminLogin;

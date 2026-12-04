import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/common/AuthLayout';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(formData);
            navigate('/');
        } catch (loginError) {
            setError(loginError.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <span className="auth-heading-kicker"><i className="bi bi-stars"></i> Welcome back</span>
                <h2>Sign in to your account</h2>
                <p>Access your orders, prescriptions, and saved pharmacy details.</p>
            </div>
            {error && <div className="auth-error" role="alert"><i className="bi bi-exclamation-circle-fill"></i><span>{error}</span></div>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-field">
                    <label htmlFor="login-email">Email address</label>
                    <div className="auth-input-wrap"><i className="bi bi-envelope"></i><input id="login-email" type="email" autoComplete="email" value={formData.email} onChange={(event) => setFormData({ ...formData, email: event.target.value })} required placeholder="you@example.com" /></div>
                </div>
                <div className="auth-field">
                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input-wrap"><i className="bi bi-lock"></i><input id="login-password" type="password" autoComplete="current-password" value={formData.password} onChange={(event) => setFormData({ ...formData, password: event.target.value })} required placeholder="Enter your password" /></div>
                </div>
                <button type="submit" className="auth-submit" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm"></span>Signing in…</> : <>Sign in <i className="bi bi-arrow-right"></i></>}</button>
            </form>
            <p className="auth-form-switch">New to Hijirah Pharmacy? <Link to="/register">Create an account</Link></p>
            <p className="auth-staff-links">Are you a pharmacy team member? <Link to="/admin-login">Staff sign in</Link></p>
        </AuthLayout>
    );
};

export default Login;

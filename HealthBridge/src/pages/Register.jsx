import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../components/common/AuthLayout';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '', address: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const updateField = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        if (formData.password !== formData.password_confirmation) {
            setError('Your passwords do not match. Please check and try again.');
            return;
        }
        setLoading(true);
        try {
            await register(formData);
            navigate('/');
        } catch (registerError) {
            setError(registerError.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout>
            <div className="auth-heading">
                <span className="auth-heading-kicker"><i className="bi bi-heart-pulse"></i> Join Hijirah</span>
                <h2>Create your account</h2>
                <p>Save your details for a smoother, more personal pharmacy experience.</p>
            </div>
            {error && <div className="auth-error" role="alert"><i className="bi bi-exclamation-circle-fill"></i><span>{error}</span></div>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <div className="auth-form-grid">
                    <div className="auth-field auth-field-full">
                        <label htmlFor="register-name">Full name</label>
                        <div className="auth-input-wrap"><i className="bi bi-person"></i><input id="register-name" name="name" type="text" autoComplete="name" value={formData.name} onChange={updateField} required placeholder="Your full name" /></div>
                    </div>
                    <div className="auth-field auth-field-full">
                        <label htmlFor="register-email">Email address</label>
                        <div className="auth-input-wrap"><i className="bi bi-envelope"></i><input id="register-email" name="email" type="email" autoComplete="email" value={formData.email} onChange={updateField} required placeholder="you@example.com" /></div>
                    </div>
                    <div className="auth-field">
                        <label htmlFor="register-phone">Phone <span className="auth-optional">Optional</span></label>
                        <div className="auth-input-wrap"><i className="bi bi-telephone"></i><input id="register-phone" name="phone" type="tel" autoComplete="tel" value={formData.phone} onChange={updateField} placeholder="+234…" /></div>
                    </div>
                    <div className="auth-field">
                        <label htmlFor="register-address">Delivery address <span className="auth-optional">Optional</span></label>
                        <div className="auth-input-wrap"><i className="bi bi-geo-alt"></i><input id="register-address" name="address" type="text" autoComplete="street-address" value={formData.address} onChange={updateField} placeholder="Street or area" /></div>
                    </div>
                    <div className="auth-field">
                        <label htmlFor="register-password">Password</label>
                        <div className="auth-input-wrap"><i className="bi bi-lock"></i><input id="register-password" name="password" type="password" autoComplete="new-password" value={formData.password} onChange={updateField} required minLength={8} placeholder="At least 8 characters" /></div>
                    </div>
                    <div className="auth-field">
                        <label htmlFor="register-password-confirm">Confirm password</label>
                        <div className="auth-input-wrap"><i className="bi bi-lock-fill"></i><input id="register-password-confirm" name="password_confirmation" type="password" autoComplete="new-password" value={formData.password_confirmation} onChange={updateField} required minLength={8} placeholder="Enter it again" /></div>
                    </div>
                </div>
                <small className="auth-form-help">Use at least 8 characters for your password.</small>
                <button type="submit" className="auth-submit" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm"></span>Creating your account…</> : <>Create account <i className="bi bi-arrow-right"></i></>}</button>
            </form>
            <p className="auth-form-switch">Already have an account? <Link to="/login">Sign in</Link></p>
        </AuthLayout>
    );
};

export default Register;

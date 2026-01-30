import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(formData.email, formData.password);

            // Check if user is a pharmacist
            if (user.role !== 'pharmacist') {
                setError('Access denied. Admin/Pharmacist credentials required.');
                setLoading(false);
                return;
            }

            navigate('/admin');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page min-vh-100 d-flex align-items-center" style={{
            background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-5">
                        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
                            <div className="card-body p-5">
                                {/* Header */}
                                <div className="text-center mb-4">
                                    <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                        style={{ width: '80px', height: '80px' }}>
                                        <i className="bi bi-shield-lock text-primary" style={{ fontSize: '2.5rem' }}></i>
                                    </div>
                                    <h2 className="fw-bold mb-2">Admin Login</h2>
                                    <p className="text-muted">Access the admin dashboard</p>
                                </div>

                                {/* Error Alert */}
                                {error && (
                                    <div className="alert alert-danger" role="alert">
                                        <i className="bi bi-exclamation-triangle me-2"></i>
                                        {error}
                                    </div>
                                )}

                                {/* Login Form */}
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Email Address</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0">
                                                <i className="bi bi-envelope"></i>
                                            </span>
                                            <input
                                                type="email"
                                                className="form-control border-start-0"
                                                placeholder="admin@hijirah.com"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-semibold">Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0">
                                                <i className="bi bi-lock"></i>
                                            </span>
                                            <input
                                                type="password"
                                                className="form-control border-start-0"
                                                placeholder="Enter your password"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary w-100 py-3 fw-semibold mb-3"
                                        disabled={loading}
                                        style={{ borderRadius: '10px' }}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Signing in...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-shield-check me-2"></i>
                                                Sign In to Admin Panel
                                            </>
                                        )}
                                    </button>
                                </form>

                                {/* Divider */}
                                <div className="text-center">
                                    <hr className="my-4" />
                                    <Link to="/login" className="text-decoration-none">
                                        <i className="bi bi-arrow-left me-2"></i>
                                        Customer Login
                                    </Link>
                                    <span className="mx-2 text-muted">•</span>
                                    <Link to="/" className="text-decoration-none">
                                        Back to Store
                                    </Link>
                                </div>

                                {/* Info Box */}
                                <div className="alert alert-info mt-4 mb-0">
                                    <small>
                                        <i className="bi bi-info-circle me-2"></i>
                                        <strong>Admin Access Only:</strong> This login is for pharmacists and administrators only.
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;

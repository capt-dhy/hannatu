import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        phone: '',
        address: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(formData);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center py-5" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">
                        <div className="card border-0 shadow-lg" style={{ borderRadius: '20px' }}>
                            <div className="card-body p-5">
                                <div className="text-center mb-4">
                                    <div className="bg-success bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                                        style={{ width: '80px', height: '80px' }}>
                                        <i className="bi bi-person-plus-fill text-white" style={{ fontSize: '3rem' }}></i>
                                    </div>
                                    <h2 className="fw-bold mb-2">Create Account</h2>
                                    <p className="text-muted">Join Hijirah Pharmacy and Store</p>
                                </div>

                                {error && (
                                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                                        <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                        {error}
                                        <button type="button" className="btn-close" onClick={() => setError('')}></button>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-12">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-person me-2"></i>Full Name
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                                placeholder="John Doe"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-envelope me-2"></i>Email Address
                                            </label>
                                            <input
                                                type="email"
                                                className="form-control form-control-lg"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                required
                                                placeholder="your@email.com"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-telephone me-2"></i>Phone <span className="text-muted small">(Optional)</span>
                                            </label>
                                            <input
                                                type="tel"
                                                className="form-control form-control-lg"
                                                value={formData.phone}
                                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                placeholder="+234 800 000 0000"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-geo-alt me-2"></i>Address <span className="text-muted small">(Optional)</span>
                                            </label>
                                            <input
                                                type="text"
                                                className="form-control form-control-lg"
                                                value={formData.address}
                                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                                placeholder="Your delivery address"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-lock me-2"></i>Password
                                            </label>
                                            <input
                                                type="password"
                                                className="form-control form-control-lg"
                                                value={formData.password}
                                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                required
                                                minLength="8"
                                                placeholder="••••••••"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">
                                                <i className="bi bi-lock-fill me-2"></i>Confirm Password
                                            </label>
                                            <input
                                                type="password"
                                                className="form-control form-control-lg"
                                                value={formData.password_confirmation}
                                                onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                                                required
                                                placeholder="••••••••"
                                                style={{ borderRadius: '10px' }}
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-success btn-lg w-100 mt-4 fw-semibold"
                                        disabled={loading}
                                        style={{ borderRadius: '10px' }}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Creating Account...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-person-check me-2"></i>
                                                Create Account
                                            </>
                                        )}
                                    </button>
                                </form>

                                <div className="text-center mt-4">
                                    <p className="text-muted mb-0">
                                        Already have an account?
                                        <Link to="/login" className="text-primary fw-semibold text-decoration-none ms-1">
                                            Login here
                                        </Link>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;

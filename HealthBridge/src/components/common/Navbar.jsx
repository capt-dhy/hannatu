import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const { cartCount } = useCart();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark sticky-top" style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
            backdropFilter: 'blur(10px)',
        }}>
            <div className="container">
                <Link to="/" className="navbar-brand d-flex align-items-center fw-bold fs-4">
                    <span className="me-2" style={{ fontSize: '2rem' }}>💊</span>
                    <span className="d-none d-md-inline">Hijirah Pharmacy and Store</span>
                    <span className="d-md-none">Hijirah</span>
                </Link>

                <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    <ul className="navbar-nav ms-auto align-items-lg-center">
                        <li className="nav-item">
                            <Link to="/" className="nav-link px-3 py-2 rounded-3 mx-1">
                                <i className="bi bi-house-door me-2"></i>Home
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link to="/medicines" className="nav-link px-3 py-2 rounded-3 mx-1">
                                <i className="bi bi-capsule me-2"></i>Medicines
                            </Link>
                        </li>

                        {isAuthenticated ? (
                            <>
                                <li className="nav-item">
                                    <Link to="/cart" className="nav-link px-3 py-2 rounded-3 mx-1 position-relative">
                                        <i className="bi bi-cart3 me-2"></i>Cart
                                        {cartCount > 0 && (
                                            <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                                                {cartCount}
                                            </span>
                                        )}
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link to="/orders" className="nav-link px-3 py-2 rounded-3 mx-1">
                                        <i className="bi bi-box-seam me-2"></i>Orders
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link to="/prescriptions" className="nav-link px-3 py-2 rounded-3 mx-1">
                                        <i className="bi bi-file-medical me-2"></i>Prescriptions
                                    </Link>
                                </li>

                                <li className="nav-item dropdown ms-2">
                                    <a className="nav-link dropdown-toggle px-3 py-2 rounded-3 bg-white bg-opacity-10"
                                        href="#" role="button" data-bs-toggle="dropdown">
                                        <i className="bi bi-person-circle me-2"></i>
                                        {user?.name}
                                    </a>
                                    <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0">
                                        <li><span className="dropdown-item-text small text-muted">Role: {user?.role}</span></li>
                                        <li><hr className="dropdown-divider" /></li>
                                        {user?.role === 'pharmacist' && (
                                            <>
                                                <li>
                                                    <Link to="/admin" className="dropdown-item text-primary">
                                                        <i className="bi bi-shield-check me-2"></i>
                                                        Admin Dashboard
                                                    </Link>
                                                </li>
                                                <li><hr className="dropdown-divider" /></li>
                                            </>
                                        )}
                                        <li>
                                            <button onClick={handleLogout} className="dropdown-item text-danger">
                                                <i className="bi bi-box-arrow-right me-2"></i>Logout
                                            </button>
                                        </li>
                                    </ul>
                                </li>
                            </>
                        ) : (
                            <>
                                <li className="nav-item">
                                    <Link to="/login" className="nav-link px-3 py-2 rounded-3 mx-1">
                                        <i className="bi bi-box-arrow-in-right me-2"></i>Login
                                    </Link>
                                </li>
                                <li className="nav-item ms-2">
                                    <Link to="/register" className="btn btn-light px-4 py-2 rounded-pill fw-semibold">
                                        Get Started
                                    </Link>
                                </li>
                                <li className="nav-item ms-2">
                                    <Link to="/admin-login" className="nav-link px-3 py-2 rounded-3 text-warning">
                                        <i className="bi bi-shield-lock me-1"></i>
                                        <small>Admin</small>
                                    </Link>
                                </li>
                            </>
                        )}
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const { cartCount } = useCart();
    const [quickSearch, setQuickSearch] = useState('');
    const navigate = useNavigate();
    const isStaff = user?.role === 'pharmacist' || user?.role === 'admin';

    const handleSearchSubmit = (event) => {
        event.preventDefault();
        const query = quickSearch.trim();
        navigate(query ? `/medicines?search=${encodeURIComponent(query)}` : '/medicines');
    };

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error('Logout error:', error);
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top hb-store-navbar">
            <div className="container hb-store-navbar-inner">
                <Link to="/" className="navbar-brand hb-store-brand">
                    <span className="hb-store-brand-mark"><i className="bi bi-plus-lg"></i></span>
                    <span><strong>Hijirah</strong><small>PHARMACY & STORE</small></span>
                </Link>
                <button className="navbar-toggler hb-store-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#storeNavbar" aria-controls="storeNavbar" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse hb-store-nav-collapse" id="storeNavbar">
                    <NavLink to="/medicines" className="hb-category-link"><i className="bi bi-grid"></i><span>All categories</span><i className="bi bi-chevron-down hb-category-chevron"></i></NavLink>
                    <form onSubmit={handleSearchSubmit} className="hb-navbar-search" role="search">
                        <i className="bi bi-search"></i>
                        <input type="search" aria-label="Search medicines" placeholder="Search medicines and health products" value={quickSearch} onChange={(event) => setQuickSearch(event.target.value)} />
                        <button type="submit" aria-label="Submit search"><i className="bi bi-arrow-right"></i></button>
                    </form>
                    <div className="hb-nav-actions">
                        {isAuthenticated && (
                            <Link to="/cart" className="hb-cart-link" aria-label={`Cart, ${cartCount} items`}>
                                <i className="bi bi-bag"></i><span className="hb-cart-label">Cart</span>
                                {cartCount > 0 && <span className="hb-cart-count">{cartCount}</span>}
                            </Link>
                        )}
                        <Link to={isAuthenticated ? '/prescriptions' : '/login'} className="hb-upload-link"><i className="bi bi-file-earmark-medical"></i><span>Upload prescription</span></Link>
                        {isAuthenticated ? (
                            <div className="dropdown">
                                <button className="hb-account-button dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Account menu"><i className="bi bi-person-circle"></i></button>
                                <ul className="dropdown-menu dropdown-menu-end shadow-sm">
                                    <li><span className="dropdown-item-text small text-muted">{user?.name}</span></li>
                                    <li><Link to="/orders" className="dropdown-item">My orders</Link></li>
                                    {isStaff && <><li><Link to="/admin" className="dropdown-item">Inventory workspace</Link></li><li><Link to="/admin/pos" className="dropdown-item">Counter POS</Link></li></>}
                                    <li><hr className="dropdown-divider" /></li>
                                    <li><button type="button" onClick={handleLogout} className="dropdown-item text-danger">Sign out</button></li>
                                </ul>
                            </div>
                        ) : (
                            <Link to="/login" className="hb-login-link">Log in</Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

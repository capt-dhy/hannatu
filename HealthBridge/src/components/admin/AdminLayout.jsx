import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { inventoryService } from '../../services/inventoryService';
import AiSupportWidget from '../common/AiSupportWidget';
import './AdminLayout.css';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [alertCount, setAlertCount] = useState(0);

    useEffect(() => {
        if (!user || !['pharmacist', 'admin'].includes(user.role)) {
            navigate('/admin-login');
            return;
        }

        inventoryService
            .getSummary()
            .then((data) => setAlertCount(data?.kpis?.total_alerts ?? 0))
            .catch(() => setAlertCount(0));
    }, [user, navigate]);

    const handleLogout = async () => {
        await logout();
        navigate('/admin-login');
    };

    const navLinkClass = ({ isActive }) =>
        `nav-link d-flex align-items-center justify-content-between px-3 py-2 rounded-3 mb-1 ${
            isActive ? 'text-white fw-semibold' : 'text-white-50'
        }`;

    const navLinkStyle = ({ isActive }) =>
        isActive ? { backgroundColor: '#059669' } : undefined;

    return (
        <div className="admin-layout d-flex min-vh-100" style={{ backgroundColor: 'var(--hb-canvas)' }}>
            {/* Slate 900 Sidebar */}
            <aside
                className="admin-sidebar d-flex flex-column text-white flex-shrink-0"
                style={{ backgroundColor: '#0f172a' }}
            >
                <div className="p-4 border-bottom border-secondary border-opacity-25">
                    <Link to="/admin" className="text-decoration-none text-white d-flex align-items-center gap-2">
                        <span
                            className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
                            style={{ width: '36px', height: '36px', background: 'var(--hb-accent-gradient)' }}
                        >
                            <i className="bi bi-capsule-pill"></i>
                        </span>
                        <div className="admin-sidebar-brand-copy">
                            <div className="fw-bold lh-1">Hijirah Pharmacy</div>
                            <small className="text-white-50" style={{ fontSize: '0.72rem' }}>
                                Inventory & POS Suite
                            </small>
                        </div>
                    </Link>
                </div>

                <div className="p-3 flex-grow-1 overflow-auto">
                    <div className="admin-nav-heading text-uppercase text-white-50 fw-semibold px-3 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                        Operations
                    </div>
                    <nav className="nav flex-column mb-3">
                        <NavLink to="/admin" end title="Overview" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-speedometer2 me-2"></i><span className="admin-nav-text">Overview</span></span>
                        </NavLink>
                        <NavLink to="/admin/pos" title="Counter POS" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-upc-scan me-2"></i><span className="admin-nav-text">Counter POS</span></span>
                            <span className="admin-sidebar-badge badge bg-light text-dark" style={{ fontSize: '0.65rem' }}>POS</span>
                        </NavLink>
                    </nav>

                    <div className="admin-nav-heading text-uppercase text-white-50 fw-semibold px-3 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                        Inventory
                    </div>
                    <nav className="nav flex-column mb-3">
                        <NavLink to="/admin/medicines" title="Medicines & SKUs" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-boxes me-2"></i><span className="admin-nav-text">Medicines & SKUs</span></span>
                        </NavLink>
                        <NavLink to="/admin/batches" title="Batches & Expiry" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-calendar2-week me-2"></i><span className="admin-nav-text">Batches & Expiry</span></span>
                        </NavLink>
                        <NavLink to="/admin/alerts" title="Stock Alerts" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-exclamation-triangle me-2"></i><span className="admin-nav-text">Stock Alerts</span></span>
                            {alertCount > 0 && (
                                <span className="badge rounded-pill bg-warning text-dark">{alertCount}</span>
                            )}
                        </NavLink>
                    </nav>

                    <div className="admin-nav-heading text-uppercase text-white-50 fw-semibold px-3 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                        Fulfillment
                    </div>
                    <nav className="nav flex-column">
                        <NavLink to="/admin/orders" title="Orders & Sales" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-receipt me-2"></i><span className="admin-nav-text">Orders & Sales</span></span>
                        </NavLink>
                        <NavLink to="/admin/suppliers" title="Suppliers & Purchase Orders" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-truck me-2"></i><span className="admin-nav-text">Suppliers & POs</span></span>
                        </NavLink>
                        <NavLink to="/admin/reports" title="Sales Reports" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-bar-chart-line me-2"></i><span className="admin-nav-text">Sales Reports</span></span>
                        </NavLink>
                        <NavLink to="/admin/prescriptions" title="Prescriptions" className={navLinkClass} style={navLinkStyle}>
                            <span className="admin-nav-link-label"><i className="bi bi-file-medical me-2"></i><span className="admin-nav-text">Prescriptions</span></span>
                        </NavLink>
                    </nav>
                </div>

                <div className="admin-sidebar-footer p-3 border-top border-secondary border-opacity-25">
                    <Link to="/" className="nav-link text-white-50 px-3 py-2 rounded-3 mb-1" title="View Storefront">
                        <i className="bi bi-shop me-2"></i><span className="admin-nav-text">View Storefront</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="nav-link text-danger btn btn-link text-start w-100 px-3 py-2 text-decoration-none"
                        title="Logout"
                    >
                        <i className="bi bi-box-arrow-right me-2"></i><span className="admin-nav-text">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Workspace */}
            <div className="admin-workspace flex-grow-1 d-flex flex-column min-w-0">
                <header className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
                    <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-success bg-opacity-10 text-success px-2 py-1">
                            <i className="bi bi-circle-fill me-1" style={{ fontSize: '0.5rem' }}></i>
                            FEFO Active
                        </span>
                        <span className="text-muted small d-none d-md-inline">
                            Hijirah Pharmacy Operations Console
                        </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <Link to="/admin/pos" className="btn btn-primary btn-sm fw-semibold px-3">
                            <i className="bi bi-upc-scan me-1"></i>Open POS
                        </Link>
                        <div className="d-flex align-items-center gap-2 bg-light px-3 py-1 rounded-pill border">
                            <i className="bi bi-person-badge text-success"></i>
                            <span className="small fw-semibold">{user?.name}</span>
                            <span className="badge bg-secondary bg-opacity-25 text-dark text-capitalize">
                                {user?.role}
                            </span>
                        </div>
                    </div>
                </header>

                <main className="flex-grow-1 p-4 overflow-auto">
                    <Outlet />
                </main>
            </div>
            <AiSupportWidget mode="staff" />
        </div>
    );
};

export default AdminLayout;

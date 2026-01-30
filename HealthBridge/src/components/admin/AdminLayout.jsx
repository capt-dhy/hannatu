import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect } from 'react';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user || user.role !== 'pharmacist') {
            alert('Access denied. Admin/Pharmacist only.');
            navigate('/');
        }
    }, [user, navigate]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="admin-layout d-flex">
            {/* Sidebar */}
            <div className="admin-sidebar bg-dark text-white" style={{ width: '250px', minHeight: '100vh' }}>
                <div className="p-4">
                    <h4 className="fw-bold mb-4">
                        <i className="bi bi-shield-check me-2"></i>
                        Admin Panel
                    </h4>

                    <nav className="nav flex-column">
                        <Link to="/admin" className="nav-link text-white mb-2">
                            <i className="bi bi-speedometer2 me-2"></i>
                            Dashboard
                        </Link>
                        <Link to="/admin/medicines" className="nav-link text-white mb-2">
                            <i className="bi bi-capsule me-2"></i>
                            Medicines
                        </Link>
                        <Link to="/admin/prescriptions" className="nav-link text-white mb-2">
                            <i className="bi bi-file-medical me-2"></i>
                            Prescriptions
                        </Link>
                        <Link to="/admin/orders" className="nav-link text-white mb-2">
                            <i className="bi bi-box-seam me-2"></i>
                            Orders
                        </Link>
                        <hr className="bg-white" />
                        <Link to="/" className="nav-link text-white mb-2">
                            <i className="bi bi-house me-2"></i>
                            Back to Store
                        </Link>
                        <button onClick={handleLogout} className="nav-link text-white btn btn-link text-start">
                            <i className="bi bi-box-arrow-right me-2"></i>
                            Logout
                        </button>
                    </nav>
                </div>
            </div>

            {/* Main Content */}
            <div className="admin-content flex-grow-1 bg-light">
                <Outlet />
            </div>

            <style>{`
        .admin-sidebar .nav-link {
          border-radius: 8px;
          transition: all 0.3s ease;
        }
        
        .admin-sidebar .nav-link:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
        </div>
    );
};

export default AdminLayout;

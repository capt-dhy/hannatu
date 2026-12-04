import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="text-white py-5 mt-auto" style={{ backgroundColor: '#0f172a' }}>
            <div className="container">
                <div className="row g-4">
                    <div className="col-lg-4">
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <span
                                className="d-inline-flex align-items-center justify-content-center rounded-3 text-white"
                                style={{ width: '34px', height: '34px', background: 'var(--hb-accent-gradient)' }}
                            >
                                <i className="bi bi-plus-lg"></i>
                            </span>
                            <h5 className="fw-bold mb-0">Hijirah Pharmacy & Store</h5>
                        </div>
                        <p className="text-white-50 small mb-3">
                            Verified medicines, batch-tracked quality assurance, pharmacist prescription review,
                            and fast dispatch to your doorstep.
                        </p>
                        <div className="d-flex gap-2">
                            <span className="badge bg-success bg-opacity-25 text-success border border-success border-opacity-25">
                                <i className="bi bi-shield-check me-1"></i>FEFO Verified Stock
                            </span>
                            <span className="badge bg-light bg-opacity-10 text-light">
                                Licensed Dispensary
                            </span>
                        </div>
                    </div>

                    <div className="col-lg-2 col-md-4">
                        <h6 className="fw-semibold mb-3 text-uppercase small text-white-50">Pharmacy</h6>
                        <ul className="list-unstyled small">
                            <li className="mb-2">
                                <Link to="/" className="text-white-50 text-decoration-none">Home</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/medicines" className="text-white-50 text-decoration-none">Browse Medicines</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/prescriptions" className="text-white-50 text-decoration-none">Upload Prescription</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/orders" className="text-white-50 text-decoration-none">Track Orders</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="col-lg-3 col-md-4">
                        <h6 className="fw-semibold mb-3 text-uppercase small text-white-50">Policies & Staff</h6>
                        <ul className="list-unstyled small">
                            <li className="mb-2">
                                <Link to="/terms" className="text-white-50 text-decoration-none">Terms of Service</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/privacy" className="text-white-50 text-decoration-none">Privacy Policy</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/contact" className="text-white-50 text-decoration-none">Contact Support</Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/admin-login" className="text-emerald text-success text-decoration-none">
                                    Staff & Inventory Portal
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="col-lg-3 col-md-4">
                        <h6 className="fw-semibold mb-3 text-uppercase small text-white-50">Dispensary Desk</h6>
                        <ul className="list-unstyled text-white-50 small">
                            <li className="mb-2">
                                <i className="bi bi-envelope me-2 text-success"></i>support@hijirah.com
                            </li>
                            <li className="mb-2">
                                <i className="bi bi-telephone me-2 text-success"></i>+234 800 000 0000
                            </li>
                            <li className="mb-2">
                                <i className="bi bi-clock me-2 text-success"></i>Mon–Sat: 8:00 AM – 8:00 PM
                            </li>
                        </ul>
                    </div>
                </div>

                <hr className="my-4 border-secondary border-opacity-25" />

                <div className="d-flex flex-column flex-md-row justify-content-between align-items-center small text-white-50">
                    <span>© {new Date().getFullYear()} Hijirah Pharmacy and Store. All rights reserved.</span>
                    <span>Clinical Emerald Inventory & Dispensing Platform</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

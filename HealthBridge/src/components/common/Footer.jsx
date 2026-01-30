import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-dark text-white py-5 mt-auto">
            <div className="container">
                <div className="row g-4">
                    {/* About Section */}
                    <div className="col-lg-4">
                        <h5 className="fw-bold mb-3">
                            <span className="me-2">💊</span>
                            Hijirah Pharmacy and Store
                        </h5>
                        <p className="text-white-50">
                            Your trusted online pharmacy for quality medicines and healthcare products.
                            Fast delivery, verified prescriptions, and expert care.
                        </p>
                        <div className="d-flex gap-2 mt-3">
                            <a href="#" className="btn btn-outline-light btn-sm">
                                <i className="bi bi-facebook"></i>
                            </a>
                            <a href="#" className="btn btn-outline-light btn-sm">
                                <i className="bi bi-twitter"></i>
                            </a>
                            <a href="#" className="btn btn-outline-light btn-sm">
                                <i className="bi bi-instagram"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-2 col-md-4">
                        <h6 className="fw-bold mb-3">Quick Links</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2">
                                <Link to="/" className="text-white-50 text-decoration-none">
                                    Home
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/medicines" className="text-white-50 text-decoration-none">
                                    Medicines
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/orders" className="text-white-50 text-decoration-none">
                                    My Orders
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/contact" className="text-white-50 text-decoration-none">
                                    Contact Us
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div className="col-lg-3 col-md-4">
                        <h6 className="fw-bold mb-3">Legal</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2">
                                <Link to="/terms" className="text-white-50 text-decoration-none">
                                    Terms of Service
                                </Link>
                            </li>
                            <li className="mb-2">
                                <Link to="/privacy" className="text-white-50 text-decoration-none">
                                    Privacy Policy
                                </Link>
                            </li>
                            <li className="mb-2">
                                <a href="#" className="text-white-50 text-decoration-none">
                                    Return Policy
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="col-lg-3 col-md-4">
                        <h6 className="fw-bold mb-3">Contact</h6>
                        <ul className="list-unstyled text-white-50">
                            <li className="mb-2">
                                <i className="bi bi-envelope me-2"></i>
                                support@hijirah.com
                            </li>
                            <li className="mb-2">
                                <i className="bi bi-telephone me-2"></i>
                                +234 800 000 0000
                            </li>
                            <li className="mb-2">
                                <i className="bi bi-clock me-2"></i>
                                Mon-Sat: 8AM - 8PM
                            </li>
                        </ul>
                    </div>
                </div>

                <hr className="my-4 border-secondary" />

                <div className="row align-items-center">
                    <div className="col-md-6 text-center text-md-start">
                        <p className="mb-0 text-white-50">
                            © {new Date().getFullYear()} Hijirah Pharmacy and Store. All rights reserved.
                        </p>
                    </div>
                    <div className="col-md-6 text-center text-md-end">
                        <p className="mb-0 text-white-50">
                            <i className="bi bi-shield-check me-1"></i>
                            Secure & Verified Pharmacy
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

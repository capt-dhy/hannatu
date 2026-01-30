import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { isAuthenticated } = useAuth();

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section position-relative overflow-hidden" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                minHeight: '90vh',
            }}>
                <div className="container py-5">
                    <div className="row align-items-center min-vh-75">
                        <div className="col-lg-6 text-white" data-aos="fade-right">
                            <h1 className="display-3 fw-bold mb-4 text-white">
                                Welcome to Hijirah Pharmacy and Store
                            </h1>
                            <p className="lead mb-5 text-white-50">
                                Your trusted online pharmacy for quality medicines and healthcare products.
                                Fast delivery, verified prescriptions, and expert care.
                            </p>
                            <div className="d-flex gap-3 flex-wrap">
                                <Link to="/medicines" className="btn btn-light btn-lg px-5 py-3 rounded-pill shadow-lg">
                                    <i className="bi bi-search me-2"></i>Browse Medicines
                                </Link>
                                {!isAuthenticated && (
                                    <Link to="/register" className="btn btn-outline-light btn-lg px-5 py-3 rounded-pill">
                                        <i className="bi bi-person-plus me-2"></i>Get Started
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="col-lg-6 mt-5 mt-lg-0" data-aos="fade-left">
                            <div className="position-relative">
                                <div className="floating-card card border-0 shadow-lg p-4 mb-4" style={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(10px)',
                                    animation: 'float 3s ease-in-out infinite',
                                }}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-primary bg-gradient rounded-circle p-3 me-3">
                                            <i className="bi bi-capsule text-white fs-3"></i>
                                        </div>
                                        <div>
                                            <h5 className="mb-0 fw-bold">1000+ Medicines</h5>
                                            <p className="mb-0 text-muted small">Wide selection available</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="floating-card card border-0 shadow-lg p-4 mb-4 ms-5" style={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(10px)',
                                    animation: 'float 3s ease-in-out infinite 1s',
                                }}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-success bg-gradient rounded-circle p-3 me-3">
                                            <i className="bi bi-truck text-white fs-3"></i>
                                        </div>
                                        <div>
                                            <h5 className="mb-0 fw-bold">Fast Delivery</h5>
                                            <p className="mb-0 text-muted small">Same day shipping</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="floating-card card border-0 shadow-lg p-4 ms-3" style={{
                                    background: 'rgba(255, 255, 255, 0.95)',
                                    backdropFilter: 'blur(10px)',
                                    animation: 'float 3s ease-in-out infinite 2s',
                                }}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-info bg-gradient rounded-circle p-3 me-3">
                                            <i className="bi bi-shield-check text-white fs-3"></i>
                                        </div>
                                        <div>
                                            <h5 className="mb-0 fw-bold">Verified Quality</h5>
                                            <p className="mb-0 text-muted small">100% authentic</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Wave Divider */}
                <div className="position-absolute bottom-0 start-0 w-100">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320">
                        <path fill="#ffffff" fillOpacity="1" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,138.7C960,139,1056,117,1152,101.3C1248,85,1344,75,1392,69.3L1440,64L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path>
                    </svg>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-5 bg-light">
                <div className="container py-5">
                    <div className="text-center mb-5" data-aos="fade-up">
                        <h2 className="display-4 fw-bold mb-3">Why Choose Hijirah?</h2>
                        <p className="lead text-muted">
                            Join thousands of satisfied customers who trust Hijirah for their pharmacy needs
                        </p>
                    </div>
                    <div className="row g-4">
                        {[
                            { icon: 'search', title: 'Easy Search', desc: 'Find medicines quickly with our advanced search and filter system', color: 'primary' },
                            { icon: 'file-medical', title: 'Prescription Upload', desc: 'Upload your prescription and get it verified by licensed pharmacists', color: 'success' },
                            { icon: 'cart-check', title: 'Simple Ordering', desc: 'Add to cart, checkout, and track your order in real-time', color: 'info' },
                            { icon: 'house-heart', title: 'Home Delivery', desc: 'Get your medicines delivered safely to your doorstep', color: 'warning' },
                        ].map((feature, idx) => (
                            <div key={idx} className="col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay={idx * 100}>
                                <div className="card h-100 border-0 shadow-sm hover-lift">
                                    <div className="card-body text-center p-4">
                                        <div className={`bg-${feature.color} bg-gradient rounded-circle d-inline-flex align-items-center justify-content-center mb-3`}
                                            style={{ width: '80px', height: '80px' }}>
                                            <i className={`bi bi-${feature.icon} text-white fs-1`}></i>
                                        </div>
                                        <h5 className="fw-bold mb-3">{feature.title}</h5>
                                        <p className="text-muted mb-0">{feature.desc}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-5" style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}>
                <div className="container py-5 text-center text-white">
                    <h2 className="display-4 fw-bold mb-4" data-aos="zoom-in">Ready to Get Started?</h2>
                    <p className="lead mb-4 opacity-90" data-aos="zoom-in" data-aos-delay="100">
                        Join thousands of satisfied customers who trust HealthBridge for their pharmacy needs
                    </p>
                    <Link to="/medicines" className="btn btn-light btn-lg px-5 py-3 rounded-pill shadow-lg" data-aos="zoom-in" data-aos-delay="200">
                        <i className="bi bi-arrow-right-circle me-2"></i>Explore Medicines
                    </Link>
                </div>
            </section>

            <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-10px);
          box-shadow: 0 1rem 3rem rgba(0,0,0,.175) !important;
        }
        
        .min-vh-75 {
          min-height: 75vh;
        }
      `}</style>
        </div>
    );
};

export default Home;

import { useState } from 'react';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        // In production, this would send to backend
        console.log('Contact form submitted:', formData);
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', subject: '', message: '' });
        }, 3000);
    };

    return (
        <div className="contact-page bg-light min-vh-100 py-5">
            <div className="container">
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-3">Contact Us</h1>
                    <p className="lead text-muted">We're here to help! Reach out to us anytime.</p>
                </div>

                <div className="row g-4">
                    {/* Contact Information */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm h-100" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                <h4 className="fw-bold mb-4">Get in Touch</h4>

                                <div className="mb-4">
                                    <div className="d-flex align-items-start mb-3">
                                        <div className="bg-primary bg-opacity-10 rounded p-3 me-3">
                                            <i className="bi bi-envelope text-primary fs-4"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1">Email</h6>
                                            <p className="text-muted mb-0">support@hijirah.com</p>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-start mb-3">
                                        <div className="bg-success bg-opacity-10 rounded p-3 me-3">
                                            <i className="bi bi-telephone text-success fs-4"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1">Phone</h6>
                                            <p className="text-muted mb-0">+234 800 000 0000</p>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-start mb-3">
                                        <div className="bg-info bg-opacity-10 rounded p-3 me-3">
                                            <i className="bi bi-geo-alt text-info fs-4"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1">Address</h6>
                                            <p className="text-muted mb-0">Hijirah Pharmacy and Store HQ<br />Nigeria</p>
                                        </div>
                                    </div>

                                    <div className="d-flex align-items-start">
                                        <div className="bg-warning bg-opacity-10 rounded p-3 me-3">
                                            <i className="bi bi-clock text-warning fs-4"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1">Business Hours</h6>
                                            <p className="text-muted mb-0">
                                                Mon - Sat: 8:00 AM - 8:00 PM<br />
                                                Sunday: 10:00 AM - 6:00 PM
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <hr />

                                <div className="mt-4">
                                    <h6 className="fw-bold mb-3">Follow Us</h6>
                                    <div className="d-flex gap-2">
                                        <a href="#" className="btn btn-outline-primary btn-sm">
                                            <i className="bi bi-facebook"></i>
                                        </a>
                                        <a href="#" className="btn btn-outline-info btn-sm">
                                            <i className="bi bi-twitter"></i>
                                        </a>
                                        <a href="#" className="btn btn-outline-danger btn-sm">
                                            <i className="bi bi-instagram"></i>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                <h4 className="fw-bold mb-4">Send us a Message</h4>

                                {submitted && (
                                    <div className="alert alert-success">
                                        <i className="bi bi-check-circle me-2"></i>
                                        Thank you! Your message has been sent successfully.
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Your Name *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Your Email *</label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                value={formData.email}
                                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label fw-semibold">Subject *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.subject}
                                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label fw-semibold">Message *</label>
                                            <textarea
                                                className="form-control"
                                                rows="6"
                                                value={formData.message}
                                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                required
                                            ></textarea>
                                        </div>

                                        <div className="col-12">
                                            <button type="submit" className="btn btn-primary btn-lg px-5">
                                                <i className="bi bi-send me-2"></i>
                                                Send Message
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;

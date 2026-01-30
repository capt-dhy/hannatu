const PrivacyPolicy = () => {
    return (
        <div className="privacy-page bg-light min-vh-100 py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-5">
                                <h1 className="fw-bold mb-4">Privacy Policy</h1>
                                <p className="text-muted mb-4">Last Updated: January 28, 2026</p>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">1. Information We Collect</h3>
                                    <p>
                                        We collect information that you provide directly to us when using Hijirah Pharmacy and Store:
                                    </p>
                                    <ul>
                                        <li><strong>Account Information:</strong> Name, email address, phone number, delivery address</li>
                                        <li><strong>Order Information:</strong> Purchase history, payment method, delivery preferences</li>
                                        <li><strong>Prescription Information:</strong> Uploaded prescription documents and related medical information</li>
                                        <li><strong>Usage Information:</strong> How you interact with our website, pages visited, features used</li>
                                    </ul>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">2. How We Use Your Information</h3>
                                    <p>We use the information we collect to:</p>
                                    <ul>
                                        <li>Process and fulfill your orders</li>
                                        <li>Verify prescriptions with licensed pharmacists</li>
                                        <li>Communicate with you about your orders and account</li>
                                        <li>Improve our services and user experience</li>
                                        <li>Comply with legal obligations</li>
                                        <li>Prevent fraud and ensure security</li>
                                    </ul>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">3. Information Sharing</h3>
                                    <p>
                                        We do not sell your personal information. We may share your information with:
                                    </p>
                                    <ul>
                                        <li><strong>Licensed Pharmacists:</strong> To verify prescriptions and ensure safe medication dispensing</li>
                                        <li><strong>Delivery Partners:</strong> To fulfill and deliver your orders</li>
                                        <li><strong>Payment Processors:</strong> To process payments securely</li>
                                        <li><strong>Legal Authorities:</strong> When required by law or to protect our rights</li>
                                    </ul>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">4. Data Security</h3>
                                    <p>
                                        We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. This includes:
                                    </p>
                                    <ul>
                                        <li>Encryption of sensitive data</li>
                                        <li>Secure server infrastructure</li>
                                        <li>Regular security audits</li>
                                        <li>Access controls and authentication</li>
                                    </ul>
                                    <p>
                                        However, no method of transmission over the Internet is 100% secure, and we cannot guarantee absolute security.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">5. Prescription Privacy</h3>
                                    <p>
                                        We understand the sensitive nature of medical information. Prescription data is:
                                    </p>
                                    <ul>
                                        <li>Stored securely and encrypted</li>
                                        <li>Accessible only to authorized pharmacists</li>
                                        <li>Used solely for verification and order fulfillment</li>
                                        <li>Retained in accordance with legal requirements</li>
                                    </ul>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">6. Cookies and Tracking</h3>
                                    <p>
                                        We use cookies and similar technologies to enhance your experience, analyze usage, and improve our services. You can control cookie settings through your browser preferences.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">7. Your Rights</h3>
                                    <p>You have the right to:</p>
                                    <ul>
                                        <li>Access your personal information</li>
                                        <li>Correct inaccurate information</li>
                                        <li>Request deletion of your data (subject to legal requirements)</li>
                                        <li>Opt-out of marketing communications</li>
                                        <li>Export your data</li>
                                    </ul>
                                    <p>
                                        To exercise these rights, please contact us at privacy@hijirah.com
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">8. Children's Privacy</h3>
                                    <p>
                                        Our service is not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">9. Changes to Privacy Policy</h3>
                                    <p>
                                        We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">10. Contact Us</h3>
                                    <p>
                                        If you have questions or concerns about this Privacy Policy, please contact us:
                                    </p>
                                    <p>
                                        <strong>Email:</strong> privacy@hijirah.com<br />
                                        <strong>Phone:</strong> +234 800 000 0000<br />
                                        <strong>Address:</strong> Hijirah Pharmacy and Store HQ
                                    </p>
                                </section>

                                <div className="alert alert-success mt-5">
                                    <i className="bi bi-shield-check me-2"></i>
                                    Your privacy and security are our top priorities. We are committed to protecting your personal information.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;

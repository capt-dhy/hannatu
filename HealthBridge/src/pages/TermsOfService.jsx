const TermsOfService = () => {
    return (
        <div className="terms-page bg-light min-vh-100 py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-5">
                                <h1 className="fw-bold mb-4">Terms of Service</h1>
                                <p className="text-muted mb-4">Last Updated: January 28, 2026</p>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">1. Acceptance of Terms</h3>
                                    <p>
                                        By accessing and using Hijirah Pharmacy and Store ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">2. Use of Service</h3>
                                    <p>
                                        Hijirah Pharmacy and Store provides an online platform for purchasing pharmaceutical products and healthcare items. You agree to use this service only for lawful purposes and in accordance with these Terms.
                                    </p>
                                    <ul>
                                        <li>You must be at least 18 years old to use this service</li>
                                        <li>You are responsible for maintaining the confidentiality of your account</li>
                                        <li>You agree to provide accurate and complete information</li>
                                        <li>You will not use the service for any illegal or unauthorized purpose</li>
                                    </ul>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">3. Prescription Medicines</h3>
                                    <p>
                                        Prescription medicines require a valid prescription from a licensed healthcare provider. By uploading a prescription, you confirm that:
                                    </p>
                                    <ul>
                                        <li>The prescription is genuine and issued by a licensed practitioner</li>
                                        <li>The prescription is for your personal use</li>
                                        <li>You understand the risks and proper usage of the medication</li>
                                    </ul>
                                    <p>
                                        We reserve the right to verify prescriptions and refuse orders if prescriptions are invalid or suspicious.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">4. Orders and Payment</h3>
                                    <p>
                                        All orders are subject to acceptance and availability. We reserve the right to refuse or cancel any order for any reason. Payment methods accepted include:
                                    </p>
                                    <ul>
                                        <li>Cash on Delivery</li>
                                        <li>Bank Transfer</li>
                                        <li>Card Payment (where available)</li>
                                    </ul>
                                    <p>
                                        Prices are subject to change without notice. All prices are in Nigerian Naira (₦).
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">5. Delivery</h3>
                                    <p>
                                        We aim to deliver orders within the timeframe specified at checkout. However, delivery times are estimates and not guaranteed. Delivery fees apply as indicated during checkout.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">6. Returns and Refunds</h3>
                                    <p>
                                        Due to the nature of pharmaceutical products, we cannot accept returns on opened or used items. Refunds may be issued for:
                                    </p>
                                    <ul>
                                        <li>Damaged or defective products</li>
                                        <li>Incorrect items delivered</li>
                                        <li>Orders cancelled before shipment</li>
                                    </ul>
                                    <p>
                                        Please contact our customer service within 24 hours of delivery for any issues.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">7. Privacy and Data Protection</h3>
                                    <p>
                                        Your privacy is important to us. Please review our Privacy Policy to understand how we collect, use, and protect your personal information.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">8. Limitation of Liability</h3>
                                    <p>
                                        Hijirah Pharmacy and Store shall not be liable for any indirect, incidental, special, consequential or punitive damages resulting from your use of or inability to use the service.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">9. Changes to Terms</h3>
                                    <p>
                                        We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting to the website. Your continued use of the service constitutes acceptance of modified terms.
                                    </p>
                                </section>

                                <section className="mb-4">
                                    <h3 className="fw-bold mb-3">10. Contact Information</h3>
                                    <p>
                                        For questions about these Terms of Service, please contact us at:
                                    </p>
                                    <p>
                                        <strong>Email:</strong> support@hijirah.com<br />
                                        <strong>Phone:</strong> +234 800 000 0000
                                    </p>
                                </section>

                                <div className="alert alert-info mt-5">
                                    <i className="bi bi-info-circle me-2"></i>
                                    By using Hijirah Pharmacy and Store, you acknowledge that you have read, understood, and agree to be bound by these Terms of Service.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;

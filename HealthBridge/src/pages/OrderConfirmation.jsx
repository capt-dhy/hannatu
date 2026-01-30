import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';

const OrderConfirmation = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const order = location.state?.order;

    useEffect(() => {
        if (!order) {
            navigate('/');
        }
    }, [order, navigate]);

    if (!order) return null;

    return (
        <div className="order-confirmation-page bg-light min-vh-100 d-flex align-items-center py-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">
                        <div className="card border-0 shadow-lg text-center" style={{ borderRadius: '20px' }}>
                            <div className="card-body p-5">
                                {/* Success Icon */}
                                <div className="bg-success bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
                                    style={{ width: '100px', height: '100px' }}>
                                    <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
                                </div>

                                <h2 className="fw-bold mb-3">Order Placed Successfully!</h2>
                                <p className="text-muted mb-4">
                                    Thank you for your order. We've received your order and will process it shortly.
                                </p>

                                {/* Order Details */}
                                <div className="bg-light rounded p-4 mb-4 text-start">
                                    <div className="row g-3">
                                        <div className="col-6">
                                            <small className="text-muted d-block">Order Number</small>
                                            <strong>#{order.id}</strong>
                                        </div>
                                        <div className="col-6">
                                            <small className="text-muted d-block">Total Amount</small>
                                            <strong className="text-primary">₦{parseFloat(order.total_amount).toFixed(2)}</strong>
                                        </div>
                                        <div className="col-6">
                                            <small className="text-muted d-block">Status</small>
                                            <span className="badge bg-warning text-dark">{order.status}</span>
                                        </div>
                                        <div className="col-6">
                                            <small className="text-muted d-block">Payment</small>
                                            <span className="badge bg-info">{order.payment_status}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Next Steps */}
                                <div className="alert alert-info text-start mb-4">
                                    <h6 className="fw-bold mb-2">
                                        <i className="bi bi-info-circle me-2"></i>
                                        What's Next?
                                    </h6>
                                    <ul className="mb-0 ps-4">
                                        <li>We'll prepare your order for delivery</li>
                                        <li>You'll receive updates on your order status</li>
                                        <li>Expected delivery: 2-3 business days</li>
                                    </ul>
                                </div>

                                {/* Action Buttons */}
                                <div className="d-grid gap-3">
                                    <Link to="/orders" className="btn btn-primary btn-lg" style={{ borderRadius: '10px' }}>
                                        <i className="bi bi-box-seam me-2"></i>
                                        View My Orders
                                    </Link>
                                    <Link to="/medicines" className="btn btn-outline-primary btn-lg" style={{ borderRadius: '10px' }}>
                                        <i className="bi bi-arrow-left me-2"></i>
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;

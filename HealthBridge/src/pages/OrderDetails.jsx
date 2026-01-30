import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { orderService } from '../services/orderService';

const OrderDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        fetchOrderDetails();
    }, [id]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            const data = await orderService.getById(id);
            setOrder(data);
        } catch (error) {
            console.error('Error fetching order:', error);
            alert('Order not found');
            navigate('/orders');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async () => {
        if (!confirm('Are you sure you want to cancel this order?')) return;

        try {
            setCancelling(true);
            await orderService.cancel(id);
            alert('Order cancelled successfully');
            fetchOrderDetails();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to cancel order');
        } finally {
            setCancelling(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            pending: 'bg-warning text-dark',
            processing: 'bg-info',
            shipped: 'bg-primary',
            delivered: 'bg-success',
            cancelled: 'bg-danger',
        };
        return badges[status] || 'bg-secondary';
    };

    if (loading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading order details...</p>
                </div>
            </div>
        );
    }

    if (!order) return null;

    return (
        <div className="order-details-page bg-light min-vh-100 py-5">
            <div className="container">
                {/* Header */}
                <div className="mb-4">
                    <Link to="/orders" className="btn btn-outline-primary mb-3">
                        <i className="bi bi-arrow-left me-2"></i>
                        Back to Orders
                    </Link>
                    <div className="d-flex justify-content-between align-items-start">
                        <div>
                            <h1 className="display-6 fw-bold">Order #{order.id}</h1>
                            <p className="text-muted">
                                Placed on {new Date(order.created_at).toLocaleDateString()} at{' '}
                                {new Date(order.created_at).toLocaleTimeString()}
                            </p>
                        </div>
                        <span className={`badge ${getStatusBadge(order.status)} fs-6`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                    </div>
                </div>

                <div className="row g-4">
                    {/* Order Items */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-box-seam text-primary me-2"></i>
                                    Order Items
                                </h5>

                                {order.order_items?.map((item) => (
                                    <div key={item.id} className="d-flex align-items-center border-bottom pb-3 mb-3">
                                        <div className="rounded me-3" style={{
                                            width: '60px',
                                            height: '60px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}>
                                            <i className="bi bi-capsule text-white fs-4"></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-1">{item.medicine?.name || 'Medicine'}</h6>
                                            <small className="text-muted">
                                                ₦{parseFloat(item.price).toFixed(2)} × {item.quantity}
                                            </small>
                                        </div>
                                        <div className="text-end">
                                            <strong className="text-primary">
                                                ₦{(parseFloat(item.price) * item.quantity).toFixed(2)}
                                            </strong>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Shipping Information */}
                        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-truck text-primary me-2"></i>
                                    Shipping Information
                                </h5>
                                <div className="row g-3">
                                    <div className="col-12">
                                        <small className="text-muted d-block">Delivery Address</small>
                                        <p className="mb-0">{order.shipping_address}</p>
                                    </div>
                                    {order.phone && (
                                        <div className="col-12">
                                            <small className="text-muted d-block">Phone Number</small>
                                            <p className="mb-0">{order.phone}</p>
                                        </div>
                                    )}
                                    {order.notes && (
                                        <div className="col-12">
                                            <small className="text-muted d-block">Delivery Notes</small>
                                            <p className="mb-0">{order.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">Order Summary</h5>

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Subtotal</span>
                                    <span>₦{(parseFloat(order.total_amount) - 500).toFixed(2)}</span>
                                </div>

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-muted">Delivery Fee</span>
                                    <span>₦500.00</span>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between mb-4">
                                    <span className="h5 fw-bold">Total</span>
                                    <span className="h5 fw-bold text-primary">
                                        ₦{parseFloat(order.total_amount).toFixed(2)}
                                    </span>
                                </div>

                                <div className="d-grid gap-2">
                                    <div className="alert alert-info py-2 px-3 mb-0">
                                        <small>
                                            <i className="bi bi-info-circle me-1"></i>
                                            Payment Status: <strong>{order.payment_status}</strong>
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Prescription Info */}
                        {order.prescription_id && (
                            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                                <div className="card-body p-4">
                                    <h6 className="fw-bold mb-3">
                                        <i className="bi bi-file-medical text-warning me-2"></i>
                                        Prescription
                                    </h6>
                                    <p className="text-muted small mb-0">
                                        Prescription #{order.prescription_id} attached to this order
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        {order.status === 'pending' && (
                            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                                <div className="card-body p-4">
                                    <h6 className="fw-bold mb-3">Actions</h6>
                                    <button
                                        onClick={handleCancelOrder}
                                        className="btn btn-danger w-100"
                                        disabled={cancelling}
                                        style={{ borderRadius: '10px' }}
                                    >
                                        {cancelling ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Cancelling...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-x-circle me-2"></i>
                                                Cancel Order
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetails;

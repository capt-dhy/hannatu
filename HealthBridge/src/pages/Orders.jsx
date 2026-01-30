import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/orderService';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const data = await orderService.getAll();
            const orderList = Array.isArray(data) ? data : (data.data || []);
            setOrders(orderList);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders([]);
        } finally {
            setLoading(false);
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

    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter(order => order.status === filter);

    if (loading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-page bg-light min-vh-100 py-5">
            <div className="container">
                {/* Header */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h1 className="display-5 fw-bold">
                            <i className="bi bi-box-seam text-primary me-3"></i>
                            My Orders
                        </h1>
                        <p className="text-muted">Track and manage your orders</p>
                    </div>
                </div>

                {/* Filters */}
                <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                    <div className="card-body p-3">
                        <div className="btn-group" role="group">
                            <button
                                className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('all')}
                            >
                                All Orders
                            </button>
                            <button
                                className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('pending')}
                            >
                                Pending
                            </button>
                            <button
                                className={`btn ${filter === 'processing' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('processing')}
                            >
                                Processing
                            </button>
                            <button
                                className={`btn ${filter === 'delivered' ? 'btn-primary' : 'btn-outline-primary'}`}
                                onClick={() => setFilter('delivered')}
                            >
                                Delivered
                            </button>
                        </div>
                    </div>
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                    <div className="text-center py-5">
                        <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
                            style={{ width: '120px', height: '120px' }}>
                            <i className="bi bi-box-seam text-primary" style={{ fontSize: '4rem' }}></i>
                        </div>
                        <h4 className="fw-bold mb-3">No Orders Found</h4>
                        <p className="text-muted mb-4">
                            {filter === 'all'
                                ? "You haven't placed any orders yet"
                                : `No ${filter} orders found`}
                        </p>
                        <Link to="/medicines" className="btn btn-primary btn-lg px-5 rounded-pill">
                            <i className="bi bi-search me-2"></i>
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="row g-4">
                        {filteredOrders.map((order) => (
                            <div key={order.id} className="col-12">
                                <div className="card border-0 shadow-sm hover-lift" style={{ borderRadius: '15px' }}>
                                    <div className="card-body p-4">
                                        <div className="row align-items-center">
                                            <div className="col-md-8">
                                                <div className="d-flex align-items-start mb-3">
                                                    <div className="bg-primary bg-opacity-10 rounded p-3 me-3">
                                                        <i className="bi bi-receipt text-primary fs-3"></i>
                                                    </div>
                                                    <div>
                                                        <h5 className="fw-bold mb-1">Order #{order.id}</h5>
                                                        <p className="text-muted small mb-2">
                                                            <i className="bi bi-calendar me-1"></i>
                                                            Placed on {new Date(order.created_at).toLocaleDateString()}
                                                        </p>
                                                        <span className={`badge ${getStatusBadge(order.status)}`}>
                                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                        </span>
                                                        {order.prescription_id && (
                                                            <span className="badge bg-warning text-dark ms-2">
                                                                <i className="bi bi-file-medical me-1"></i>
                                                                Prescription Required
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Order Items Preview */}
                                                <div className="ms-5">
                                                    <small className="text-muted">
                                                        <i className="bi bi-box me-1"></i>
                                                        {order.order_items?.length || 0} item(s)
                                                    </small>
                                                </div>
                                            </div>

                                            <div className="col-md-4 text-md-end mt-3 mt-md-0">
                                                <div className="mb-3">
                                                    <small className="text-muted d-block">Total Amount</small>
                                                    <h4 className="text-primary fw-bold mb-0">
                                                        ₦{parseFloat(order.total_amount).toFixed(2)}
                                                    </h4>
                                                </div>
                                                <Link
                                                    to={`/orders/${order.id}`}
                                                    className="btn btn-outline-primary"
                                                    style={{ borderRadius: '10px' }}
                                                >
                                                    <i className="bi bi-eye me-2"></i>
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-5px);
          box-shadow: 0 0.5rem 2rem rgba(0,0,0,.15) !important;
        }
      `}</style>
        </div>
    );
};

export default Orders;

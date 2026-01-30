import { useState, useEffect } from 'react';
import { orderService } from '../../services/orderService';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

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

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            setUpdatingStatus(true);
            await orderService.updateStatus(orderId, newStatus);
            alert('Order status updated successfully!');
            setSelectedOrder(null);
            fetchOrders();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update order status');
        } finally {
            setUpdatingStatus(false);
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
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-orders p-4">
            <h2 className="fw-bold mb-4">Order Management</h2>

            {/* Filters */}
            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                <div className="card-body p-3">
                    <div className="btn-group" role="group">
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setFilter('all')}
                        >
                            All ({orders.length})
                        </button>
                        <button
                            className={`btn ${filter === 'pending' ? 'btn-warning' : 'btn-outline-warning'}`}
                            onClick={() => setFilter('pending')}
                        >
                            Pending
                        </button>
                        <button
                            className={`btn ${filter === 'processing' ? 'btn-info' : 'btn-outline-info'}`}
                            onClick={() => setFilter('processing')}
                        >
                            Processing
                        </button>
                        <button
                            className={`btn ${filter === 'shipped' ? 'btn-primary' : 'btn-outline-primary'}`}
                            onClick={() => setFilter('shipped')}
                        >
                            Shipped
                        </button>
                        <button
                            className={`btn ${filter === 'delivered' ? 'btn-success' : 'btn-outline-success'}`}
                            onClick={() => setFilter('delivered')}
                        >
                            Delivered
                        </button>
                    </div>
                </div>
            </div>

            {/* Orders Table */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                <div className="card-body p-4">
                    {filteredOrders.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="bi bi-box-seam text-muted" style={{ fontSize: '4rem' }}></i>
                            <h4 className="fw-bold mt-3">No {filter} Orders</h4>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td className="fw-semibold">#{order.id}</td>
                                            <td>
                                                <div>
                                                    <div className="fw-semibold">{order.user?.name || 'N/A'}</div>
                                                    <small className="text-muted">{order.user?.email}</small>
                                                </div>
                                            </td>
                                            <td>{order.order_items?.length || 0} items</td>
                                            <td className="fw-semibold">₦{parseFloat(order.total_amount).toFixed(2)}</td>
                                            <td>
                                                <span className={`badge ${getStatusBadge(order.status)}`}>
                                                    {order.status}
                                                </span>
                                                {order.prescription_id && (
                                                    <span className="badge bg-warning text-dark ms-1">Rx</span>
                                                )}
                                            </td>
                                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                            <td>
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Update Status Modal */}
            {selectedOrder && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '15px' }}>
                            <div className="modal-header border-0">
                                <h5 className="modal-title fw-bold">Update Order #{selectedOrder.id}</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSelectedOrder(null)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <p className="mb-2"><strong>Customer:</strong> {selectedOrder.user?.name}</p>
                                    <p className="mb-2"><strong>Total:</strong> ₦{parseFloat(selectedOrder.total_amount).toFixed(2)}</p>
                                    <p className="mb-3"><strong>Current Status:</strong> <span className={`badge ${getStatusBadge(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">Update Status To:</label>
                                    <div className="d-grid gap-2">
                                        {selectedOrder.status === 'pending' && (
                                            <button
                                                onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')}
                                                className="btn btn-info"
                                                disabled={updatingStatus}
                                            >
                                                Mark as Processing
                                            </button>
                                        )}
                                        {selectedOrder.status === 'processing' && (
                                            <button
                                                onClick={() => handleUpdateStatus(selectedOrder.id, 'shipped')}
                                                className="btn btn-primary"
                                                disabled={updatingStatus}
                                            >
                                                Mark as Shipped
                                            </button>
                                        )}
                                        {selectedOrder.status === 'shipped' && (
                                            <button
                                                onClick={() => handleUpdateStatus(selectedOrder.id, 'delivered')}
                                                className="btn btn-success"
                                                disabled={updatingStatus}
                                            >
                                                Mark as Delivered
                                            </button>
                                        )}
                                        {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
                                            <button
                                                onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled')}
                                                className="btn btn-danger"
                                                disabled={updatingStatus}
                                            >
                                                Cancel Order
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {updatingStatus && (
                                    <div className="text-center">
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Updating...
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminOrders;

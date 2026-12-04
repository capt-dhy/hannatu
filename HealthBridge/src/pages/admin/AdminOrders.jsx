import { useState, useEffect, useCallback } from 'react';
import { orderService } from '../../services/orderService';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [channelFilter, setChannelFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            const params = {};
            if (channelFilter !== 'all') params.channel = channelFilter;
            const data = await orderService.getAll(params);
            const orderList = Array.isArray(data) ? data : (data.data || []);
            setOrders(orderList);
        } catch (error) {
            console.error('Error fetching orders:', error);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    }, [channelFilter]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const handleUpdateStatus = async (orderId, newStatus) => {
        try {
            setUpdatingStatus(true);
            await orderService.updateStatus(orderId, newStatus);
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
            confirmed: 'bg-info text-dark',
            processing: 'bg-info text-dark',
            shipped: 'bg-primary',
            delivered: 'bg-success',
            cancelled: 'bg-danger',
        };
        return badges[status] || 'bg-secondary';
    };

    const filteredOrders = filter === 'all'
        ? orders
        : orders.filter((order) => order.status === filter);

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center py-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    return (
        <div className="admin-orders">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
                <div>
                    <h3 className="fw-bold mb-1">Orders &amp; POS Sales</h3>
                    <p className="text-muted small mb-0">
                        Manage online fulfillment and review walk-in Counter POS receipts.
                    </p>
                </div>
                <div className="btn-group">
                    {[
                        { key: 'all', label: 'All Channels' },
                        { key: 'online', label: 'Online' },
                        { key: 'pos', label: 'Counter POS' },
                    ].map((ch) => (
                        <button
                            key={ch.key}
                            className={`btn btn-sm ${channelFilter === ch.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                            onClick={() => setChannelFilter(ch.key)}
                        >
                            {ch.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Status Filters */}
            <div className="hb-card p-3 mb-4">
                <div className="btn-group flex-wrap" role="group">
                    <button
                        className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}`}
                        onClick={() => setFilter('all')}
                    >
                        All ({orders.length})
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'pending' ? 'btn-warning' : 'btn-outline-warning'}`}
                        onClick={() => setFilter('pending')}
                    >
                        Pending
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'processing' ? 'btn-info' : 'btn-outline-info'}`}
                        onClick={() => setFilter('processing')}
                    >
                        Processing
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'shipped' ? 'btn-primary' : 'btn-outline-primary'}`}
                        onClick={() => setFilter('shipped')}
                    >
                        Shipped
                    </button>
                    <button
                        className={`btn btn-sm ${filter === 'delivered' ? 'btn-success' : 'btn-outline-success'}`}
                        onClick={() => setFilter('delivered')}
                    >
                        Delivered
                    </button>
                </div>
            </div>

            {/* Orders Table */}
            <div className="hb-card p-4">
                {filteredOrders.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <i className="bi bi-box-seam fs-1 d-block mb-2"></i>
                        No {filter === 'all' ? '' : filter} orders found.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr className="text-muted small">
                                    <th>Ref / ID</th>
                                    <th>Channel</th>
                                    <th>Customer</th>
                                    <th>Items</th>
                                    <th className="text-end">Total</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td className="font-mono fw-semibold small">
                                            {order.receipt_number || `#${order.id}`}
                                        </td>
                                        <td>
                                            <span className={`badge ${order.channel === 'pos' ? 'bg-dark' : 'bg-info text-dark'}`}>
                                                {order.channel === 'pos' ? 'POS' : 'Online'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="fw-semibold">
                                                {order.customer_name || order.user?.name || 'Walk-in'}
                                            </div>
                                            <small className="text-muted">
                                                {order.user?.email || (order.cashier?.name ? `Cashier: ${order.cashier.name}` : '')}
                                            </small>
                                        </td>
                                        <td>{order.order_items?.length || 0} items</td>
                                        <td className="text-end font-mono fw-semibold">
                                            ₦{parseFloat(order.total_amount).toFixed(2)}
                                        </td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(order.status)}`}>
                                                {order.status}
                                            </span>
                                            {order.prescription_id && (
                                                <span className="badge hb-badge-rx ms-1">Rx</span>
                                            )}
                                        </td>
                                        <td className="small text-muted">
                                            {new Date(order.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="text-end">
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="btn btn-sm btn-outline-primary"
                                                title="View / Update Status"
                                            >
                                                <i className="bi bi-eye"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Order Detail / Update Modal */}
            {selectedOrder && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">
                                    {selectedOrder.receipt_number || `Order #${selectedOrder.id}`}
                                </h5>
                                <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="bg-light p-3 rounded-3 small mb-3">
                                    <div><strong>Customer:</strong> {selectedOrder.customer_name || selectedOrder.user?.name || 'Walk-in'}</div>
                                    <div><strong>Channel:</strong> {selectedOrder.channel === 'pos' ? 'Counter POS' : 'Online Store'}</div>
                                    <div><strong>Payment:</strong> <span className="text-capitalize">{selectedOrder.payment_method}</span> ({selectedOrder.payment_status})</div>
                                    <div><strong>Total:</strong> <span className="font-mono fw-bold">₦{parseFloat(selectedOrder.total_amount).toFixed(2)}</span></div>
                                </div>

                                {selectedOrder.order_items?.length > 0 && (
                                    <div className="mb-3">
                                        <div className="small fw-semibold mb-2">Dispensed Items</div>
                                        <ul className="list-group list-group-flush small">
                                            {selectedOrder.order_items.map((item) => (
                                                <li key={item.id} className="list-group-item px-0 d-flex justify-content-between">
                                                    <span>
                                                        {item.medicine?.name || 'Medicine'} × {item.quantity}
                                                        {item.batch?.batch_number && (
                                                            <span className="font-mono text-muted ms-2">(Lot {item.batch.batch_number})</span>
                                                        )}
                                                    </span>
                                                    <span className="font-mono">₦{(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {selectedOrder.channel !== 'pos' && (
                                    <div className="d-grid gap-2">
                                        {selectedOrder.status === 'pending' && (
                                            <button onClick={() => handleUpdateStatus(selectedOrder.id, 'processing')} className="btn btn-info" disabled={updatingStatus}>
                                                Mark as Processing
                                            </button>
                                        )}
                                        {selectedOrder.status === 'processing' && (
                                            <button onClick={() => handleUpdateStatus(selectedOrder.id, 'shipped')} className="btn btn-primary" disabled={updatingStatus}>
                                                Mark as Shipped
                                            </button>
                                        )}
                                        {selectedOrder.status === 'shipped' && (
                                            <button onClick={() => handleUpdateStatus(selectedOrder.id, 'delivered')} className="btn btn-success" disabled={updatingStatus}>
                                                Mark as Delivered
                                            </button>
                                        )}
                                        {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'delivered' && (
                                            <button onClick={() => handleUpdateStatus(selectedOrder.id, 'cancelled')} className="btn btn-outline-danger" disabled={updatingStatus}>
                                                Cancel Order
                                            </button>
                                        )}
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

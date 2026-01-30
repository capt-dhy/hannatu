import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import { medicineService } from '../../services/medicineService';
import { prescriptionService } from '../../services/orderService';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        totalRevenue: 0,
        pendingPrescriptions: 0,
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);

            // Fetch orders
            const ordersData = await orderService.getAll();
            const orders = Array.isArray(ordersData) ? ordersData : (ordersData.data || []);

            // Fetch prescriptions
            const prescriptionsData = await prescriptionService.getAll();
            const prescriptions = Array.isArray(prescriptionsData) ? prescriptionsData : (prescriptionsData.data || []);

            // Calculate stats
            const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
            const pendingOrders = orders.filter(o => o.status === 'pending').length;
            const pendingPrescriptions = prescriptions.filter(p => p.status === 'pending').length;

            setStats({
                totalOrders: orders.length,
                pendingOrders,
                totalRevenue,
                pendingPrescriptions,
            });

            setRecentOrders(orders.slice(0, 5));
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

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
        <div className="admin-dashboard p-4">
            <h2 className="fw-bold mb-4">Dashboard</h2>

            {/* Stats Cards */}
            <div className="row g-4 mb-4">
                <div className="col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted mb-1">Total Orders</p>
                                    <h3 className="fw-bold mb-0">{stats.totalOrders}</h3>
                                </div>
                                <div className="bg-primary bg-opacity-10 rounded p-3">
                                    <i className="bi bi-box-seam text-primary fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted mb-1">Pending Orders</p>
                                    <h3 className="fw-bold mb-0">{stats.pendingOrders}</h3>
                                </div>
                                <div className="bg-warning bg-opacity-10 rounded p-3">
                                    <i className="bi bi-clock text-warning fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted mb-1">Total Revenue</p>
                                    <h3 className="fw-bold mb-0">₦{stats.totalRevenue.toFixed(2)}</h3>
                                </div>
                                <div className="bg-success bg-opacity-10 rounded p-3">
                                    <i className="bi bi-currency-dollar text-success fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                        <div className="card-body p-4">
                            <div className="d-flex justify-content-between align-items-start">
                                <div>
                                    <p className="text-muted mb-1">Pending Prescriptions</p>
                                    <h3 className="fw-bold mb-0">{stats.pendingPrescriptions}</h3>
                                </div>
                                <div className="bg-info bg-opacity-10 rounded p-3">
                                    <i className="bi bi-file-medical text-info fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                <div className="card-body p-4">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <h5 className="fw-bold mb-0">Recent Orders</h5>
                        <Link to="/admin/orders" className="btn btn-outline-primary btn-sm">
                            View All
                        </Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <p className="text-muted text-center py-4">No orders yet</p>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td>#{order.id}</td>
                                            <td>{order.user?.name || 'N/A'}</td>
                                            <td>₦{parseFloat(order.total_amount).toFixed(2)}</td>
                                            <td>
                                                <span className={`badge bg-${order.status === 'pending' ? 'warning' : 'success'}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td>{new Date(order.created_at).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

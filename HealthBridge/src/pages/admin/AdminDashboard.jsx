import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { inventoryService } from '../../services/inventoryService';
import './AdminDashboard.css';

const formatCurrency = (value) => `₦${Number(value || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const formatDate = (value) => value ? new Date(value).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const AdminDashboard = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const fetchDashboard = useCallback(async (isRefresh = false) => {
        try {
            setError('');
            if (isRefresh) setRefreshing(true);
            else setLoading(true);
            setSummary(await inventoryService.getSummary());
        } catch (err) {
            setError(err.response?.data?.message || 'We could not load the inventory summary. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    if (loading) {
        return <div className="admin-dashboard-loading"><span className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading dashboard</span></span><span>Loading inventory overview…</span></div>;
    }

    if (error && !summary) {
        return <div className="admin-dashboard-error"><div><i className="bi bi-cloud-slash"></i><h2>Dashboard unavailable</h2><p>{error}</p><button type="button" className="btn btn-primary" onClick={() => fetchDashboard()}>Try again</button></div></div>;
    }

    const kpis = summary?.kpis || {};
    const lowStock = summary?.low_stock_medicines || [];
    const expired = summary?.expired_batches || [];
    const expiring = summary?.expiring_soon_batches || [];
    const transactions = summary?.recent_transactions || [];
    const movements = summary?.recent_movements || [];
    const expiryAlerts = [...expired, ...expiring].slice(0, 5);
    const lowCount = Number(kpis.low_stock_count || 0);
    const expiredCount = Number(kpis.expired_batches_count || 0);
    const expiringCount = Number(kpis.expiring_30_count || 0);

    const cards = [
        {
            label: 'Retail stock value',
            value: formatCurrency(kpis.retail_valuation),
            detail: `${Number(kpis.total_units || 0).toLocaleString()} units across ${Number(kpis.total_skus || 0)} SKUs`,
            icon: 'bi-box-seam',
            tone: 'emerald',
        },
        {
            label: 'Needs replenishment',
            value: String(lowCount),
            detail: `${Number(kpis.out_of_stock_count || 0)} currently out of stock`,
            icon: 'bi-box-arrow-in-down',
            tone: 'amber',
            href: '/admin/alerts',
        },
        {
            label: 'Expiry watch · 30 days',
            value: String(expiringCount + expiredCount),
            detail: `${expiredCount} expired · ${expiringCount} approaching expiry`,
            icon: 'bi-calendar2-week',
            tone: 'rose',
            href: '/admin/batches',
        },
        {
            label: "Today's revenue",
            value: formatCurrency(kpis.today_revenue),
            detail: `Counter ${formatCurrency(kpis.today_pos_revenue)} · Online ${formatCurrency(kpis.today_online_revenue)}`,
            icon: 'bi-graph-up-arrow',
            tone: 'blue',
        },
    ];

    return (
        <div className="admin-dashboard">
            <header className="dashboard-heading">
                <div>
                    <div className="dashboard-eyebrow"><span></span> Pharmacy operations</div>
                    <h1>Inventory overview</h1>
                    <p>Keep stock healthy, act on expiry alerts, and track today’s activity.</p>
                </div>
                <div className="dashboard-heading-actions">
                    <span className="dashboard-date"><i className="bi bi-calendar3"></i>{new Date().toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    <button type="button" className="dashboard-refresh" onClick={() => fetchDashboard(true)} disabled={refreshing} aria-label="Refresh dashboard"><i className={`bi bi-arrow-clockwise ${refreshing ? 'dashboard-spinning' : ''}`}></i></button>
                    <Link to="/admin/batches" className="btn btn-outline-primary dashboard-action"><i className="bi bi-box-arrow-in-down"></i><span>Receive stock</span></Link>
                    <Link to="/admin/pos" className="btn btn-primary dashboard-action"><i className="bi bi-upc-scan"></i><span>New sale</span></Link>
                </div>
            </header>

            {error && <div className="dashboard-refresh-error" role="status">{error}</div>}

            <section className="dashboard-kpi-grid" aria-label="Inventory key metrics">
                {cards.map((card) => {
                    const content = <>
                        <div className="dashboard-kpi-top"><span>{card.label}</span><span className={`dashboard-kpi-icon tone-${card.tone}`}><i className={`bi ${card.icon}`}></i></span></div>
                        <strong className="dashboard-kpi-value">{card.value}</strong>
                        <small>{card.detail}</small>
                    </>;
                    return card.href ? <Link to={card.href} className="dashboard-kpi-card" key={card.label}>{content}</Link> : <article className="dashboard-kpi-card" key={card.label}>{content}</article>;
                })}
            </section>

            <section className="dashboard-secondary-stats" aria-label="Additional operations metrics">
                <div><span className="dashboard-stat-icon"><i className="bi bi-currency-exchange"></i></span><span><small>Stock at cost</small><strong>{formatCurrency(kpis.cost_valuation)}</strong></span></div>
                <div><span className="dashboard-stat-icon"><i className="bi bi-receipt"></i></span><span><small>Pending orders</small><strong>{Number(kpis.pending_orders || 0)}</strong></span><Link to="/admin/orders" aria-label="View orders"><i className="bi bi-arrow-up-right"></i></Link></div>
                <div><span className="dashboard-stat-icon"><i className="bi bi-file-earmark-medical"></i></span><span><small>Pending prescriptions</small><strong>{Number(kpis.pending_prescriptions || 0)}</strong></span><Link to="/admin/prescriptions" aria-label="View prescriptions"><i className="bi bi-arrow-up-right"></i></Link></div>
            </section>

            <section className="dashboard-alert-grid">
                <article className="dashboard-panel">
                    <div className="dashboard-panel-heading">
                        <div className="dashboard-panel-title"><span className="dashboard-panel-icon tone-amber"><i className="bi bi-box-arrow-in-down"></i></span><div><h2>Reorder queue</h2><p>Medicines at or below their reorder level</p></div></div>
                        <Link to="/admin/alerts" className="dashboard-panel-link">All alerts <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {lowStock.length === 0 ? (
                        <div className="dashboard-empty"><i className="bi bi-check2-circle"></i><span>All active medicines are above their reorder level.</span></div>
                    ) : (
                        <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Medicine</th><th>SKU</th><th>On hand</th><th>Reorder at</th></tr></thead><tbody>
                            {lowStock.slice(0, 5).map((medicine) => <tr key={medicine.id}><td><strong>{medicine.name}</strong><small>{medicine.generic_name || medicine.category?.name || 'Medicine'}</small></td><td className="dashboard-mono">{medicine.sku || '—'}</td><td><span className={`dashboard-qty ${Number(medicine.stock_quantity) === 0 ? 'qty-empty' : 'qty-low'}`}>{medicine.stock_quantity}</span></td><td className="dashboard-mono">{medicine.reorder_level}</td></tr>)}
                        </tbody></table></div>
                    )}
                    <Link to="/admin/batches" className="dashboard-inline-action"><i className="bi bi-plus-circle"></i>Receive a restock batch</Link>
                </article>

                <article className="dashboard-panel">
                    <div className="dashboard-panel-heading">
                        <div className="dashboard-panel-title"><span className="dashboard-panel-icon tone-rose"><i className="bi bi-hourglass-split"></i></span><div><h2>Expiry watch</h2><p>Expired and soon-to-expire batches</p></div></div>
                        <Link to="/admin/batches" className="dashboard-panel-link">View batches <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {expiryAlerts.length === 0 ? (
                        <div className="dashboard-empty"><i className="bi bi-check2-circle"></i><span>No active expiry alerts in the next 30 days.</span></div>
                    ) : (
                        <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Medicine / batch</th><th>Expiry date</th><th>Remaining</th></tr></thead><tbody>
                            {expiryAlerts.map((batch) => {
                                const isExpired = new Date(batch.expiry_date) <= new Date();
                                return <tr key={batch.id}><td><strong>{batch.medicine?.name || 'Medicine'}</strong><small className="dashboard-mono">Batch {batch.batch_number}</small></td><td><span className={`dashboard-expiry ${isExpired ? 'expiry-past' : 'expiry-soon'}`}>{isExpired ? 'Expired' : formatDate(batch.expiry_date)}</span></td><td className="dashboard-mono">{batch.quantity_remaining}</td></tr>;
                            })}
                        </tbody></table></div>
                    )}
                    <Link to="/admin/batches" className="dashboard-inline-action"><i className="bi bi-sliders"></i>Review and manage batches</Link>
                </article>
            </section>

            <section className="dashboard-activity-grid">
                <article className="dashboard-panel dashboard-transactions">
                    <div className="dashboard-panel-heading">
                        <div className="dashboard-panel-title"><span className="dashboard-panel-icon tone-blue"><i className="bi bi-receipt-cutoff"></i></span><div><h2>Recent transactions</h2><p>Online orders and counter sales</p></div></div>
                        <Link to="/admin/orders" className="dashboard-panel-link">All orders <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {transactions.length === 0 ? <div className="dashboard-empty"><i className="bi bi-receipt"></i><span>No transactions recorded yet.</span></div> : (
                        <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Reference</th><th>Channel</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead><tbody>
                            {transactions.slice(0, 6).map((order) => <tr key={order.id}><td className="dashboard-mono">{order.receipt_number || `#${order.id}`}</td><td><span className={`dashboard-channel ${order.channel === 'pos' ? 'channel-pos' : 'channel-online'}`}><i className={`bi ${order.channel === 'pos' ? 'bi-shop' : 'bi-globe2'}`}></i>{order.channel === 'pos' ? 'Counter' : 'Online'}</span></td><td>{order.customer_name || order.user?.name || 'Walk-in'}</td><td className="dashboard-mono">{formatCurrency(order.total_amount)}</td><td><span className={`dashboard-status status-${order.status || 'unknown'}`}>{order.status || 'Unknown'}</span></td></tr>)}
                        </tbody></table></div>
                    )}
                </article>

                <article className="dashboard-panel dashboard-movements">
                    <div className="dashboard-panel-heading">
                        <div className="dashboard-panel-title"><span className="dashboard-panel-icon tone-emerald"><i className="bi bi-arrow-left-right"></i></span><div><h2>Stock movements</h2><p>Latest inventory changes</p></div></div>
                        <Link to="/admin/batches" className="dashboard-panel-link">Ledger <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {movements.length === 0 ? <div className="dashboard-empty"><i className="bi bi-box-seam"></i><span>No stock movements recorded yet.</span></div> : (
                        <div className="dashboard-movement-list">{movements.slice(0, 6).map((movement) => <div className="dashboard-movement" key={movement.id}><span className={`dashboard-movement-sign ${Number(movement.quantity_change) >= 0 ? 'movement-in' : 'movement-out'}`}><i className={`bi ${Number(movement.quantity_change) >= 0 ? 'bi-arrow-down-left' : 'bi-arrow-up-right'}`}></i></span><div className="dashboard-movement-copy"><strong>{movement.medicine?.name || 'Medicine'}</strong><small>{String(movement.type || 'movement').replaceAll('_', ' ')}{movement.batch?.batch_number ? ` · ${movement.batch.batch_number}` : ''}</small></div><div className="dashboard-movement-value"><strong className={Number(movement.quantity_change) >= 0 ? 'movement-positive' : 'movement-negative'}>{Number(movement.quantity_change) > 0 ? '+' : ''}{movement.quantity_change}</strong><small>Bal. {movement.balance_after}</small></div></div>)}</div>
                    )}
                </article>
            </section>
        </div>
    );
};

export default AdminDashboard;

import { useCallback, useEffect, useState } from 'react';
import { reportService } from '../../services/reportService';

const toDateInput = (date) => {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
};

const formatCurrency = (value) =>
    `₦${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const valueOr = (object, ...keys) => {
    for (const key of keys) {
        if (object?.[key] !== undefined && object?.[key] !== null) return object[key];
    }
    return '—';
};

const AdminReports = () => {
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 29);
    const [filters, setFilters] = useState({ from: toDateInput(monthAgo), to: toDateInput(today) });
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [exporting, setExporting] = useState(false);
    const [error, setError] = useState('');

    const loadReport = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            setReport(await reportService.getSummary(filters));
        } catch (loadError) {
            setError(loadError.response?.data?.message || 'Unable to load sales report.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        loadReport();
    }, [loadReport]);

    const downloadCsv = async () => {
        setExporting(true);
        setError('');
        try {
            const csv = await reportService.downloadCsv(filters);
            const url = window.URL.createObjectURL(csv);
            const link = document.createElement('a');
            link.href = url;
            link.download = `sales-report-${filters.from}-to-${filters.to}.csv`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (downloadError) {
            setError(downloadError.response?.data?.message || 'Unable to download the CSV report.');
        } finally {
            setExporting(false);
        }
    };

    const totals = report?.totals || {};
    const byPaymentMethod = report?.by_payment_method || [];
    const byCashier = report?.by_cashier || [];
    const topMedicines = report?.top_medicines || [];
    const slowMedicines = report?.slow_medicines || [];

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div><h3 className="fw-bold mb-1">Sales Reports</h3><p className="text-muted small mb-0">Revenue, margin, and medicine movement for the selected period.</p></div>
                <button className="btn btn-outline-primary fw-semibold" type="button" onClick={downloadCsv} disabled={exporting}>
                    <i className={`bi ${exporting ? 'bi-arrow-repeat' : 'bi-download'} me-2`} />{exporting ? 'Preparing CSV…' : 'Download CSV'}
                </button>
            </div>

            <form className="hb-card p-3 mb-4 d-flex flex-wrap align-items-end gap-3" onSubmit={(event) => { event.preventDefault(); loadReport(); }}>
                <div><label className="form-label small fw-semibold mb-1" htmlFor="report-from">From</label><input id="report-from" className="form-control" type="date" value={filters.from} max={filters.to} onChange={(event) => setFilters({ ...filters, from: event.target.value })} /></div>
                <div><label className="form-label small fw-semibold mb-1" htmlFor="report-to">To</label><input id="report-to" className="form-control" type="date" value={filters.to} min={filters.from} onChange={(event) => setFilters({ ...filters, to: event.target.value })} /></div>
                <button className="btn btn-primary" type="submit" disabled={loading}><i className="bi bi-funnel me-2" />Apply dates</button>
                {report?.period && <span className="small text-muted ms-auto">Reporting {report.period.from} to {report.period.to}</span>}
            </form>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {loading ? <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary" /></div> : (
                <>
                    <div className="row g-3 mb-4">
                        {[
                            ['Revenue', formatCurrency(totals.revenue), 'bi-currency-exchange', 'text-success'],
                            ['Gross Profit', formatCurrency(totals.gross_profit), 'bi-graph-up-arrow', 'text-primary'],
                            ['Margin', `${Number(totals.margin_percent || 0).toFixed(1)}%`, 'bi-pie-chart', 'text-info'],
                            ['Online vs POS', `${formatCurrency(totals.online_revenue)} / ${formatCurrency(totals.pos_revenue)}`, 'bi-laptop', 'text-warning'],
                        ].map(([label, amount, icon, color]) => (
                            <div className="col-sm-6 col-xl-3" key={label}>
                                <div className="hb-card p-3 h-100">
                                    <div className="d-flex justify-content-between align-items-start"><span className="small text-muted fw-semibold">{label}</span><i className={`bi ${icon} ${color} fs-5`} /></div>
                                    <div className="font-mono fw-bold fs-5 mt-2">{amount}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="row g-4 mb-4">
                        <div className="col-lg-6">
                            <div className="hb-card p-4 h-100">
                                <h5 className="fw-bold mb-3">Top Selling Medicines</h5>
                                {topMedicines.length ? <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr className="text-muted small"><th>Medicine</th><th className="text-end">Units sold</th><th className="text-end">Revenue</th></tr></thead><tbody>{topMedicines.map((item, index) => <tr key={item.medicine_id || item.id || index}><td className="fw-semibold">{valueOr(item, 'medicine_name', 'name')}</td><td className="text-end font-mono">{valueOr(item, 'quantity_sold', 'units_sold', 'total_quantity')}</td><td className="text-end font-mono">{formatCurrency(valueOr(item, 'revenue', 'total_revenue') === '—' ? 0 : valueOr(item, 'revenue', 'total_revenue'))}</td></tr>)}</tbody></table></div> : <p className="text-muted small mb-0">No medicine sales in this period.</p>}
                            </div>
                        </div>
                        <div className="col-lg-6">
                            <div className="hb-card p-4 h-100">
                                <h5 className="fw-bold mb-3">Slow Moving Medicines</h5>
                                {slowMedicines.length ? <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr className="text-muted small"><th>Medicine</th><th className="text-end">Units sold</th><th className="text-end">Stock</th></tr></thead><tbody>{slowMedicines.map((item, index) => <tr key={item.medicine_id || item.id || index}><td className="fw-semibold">{valueOr(item, 'medicine_name', 'name')}</td><td className="text-end font-mono">{valueOr(item, 'quantity_sold', 'units_sold', 'total_quantity', 'sales_count')}</td><td className="text-end font-mono">{valueOr(item, 'stock_quantity', 'current_stock')}</td></tr>)}</tbody></table></div> : <p className="text-muted small mb-0">No slow-movement data for this period.</p>}
                            </div>
                        </div>
                    </div>

                    <div className="hb-card p-4">
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3"><h5 className="fw-bold mb-0">Cashier Shifts &amp; Payment Methods</h5><span className="small text-muted">{Number(totals.order_count || 0).toLocaleString()} orders · COGS {formatCurrency(totals.cost_of_goods)}</span></div>
                        <div className="row g-4">
                            <div className="col-lg-6">
                                <h6 className="small text-muted text-uppercase fw-bold">By cashier</h6>
                                {byCashier.length ? <div className="table-responsive"><table className="table table-sm table-hover mb-0"><thead><tr><th>Cashier</th><th className="text-end">Orders</th><th className="text-end">Revenue</th></tr></thead><tbody>{byCashier.map((item, index) => <tr key={item.cashier_id || item.id || index}><td>{valueOr(item, 'cashier_name', 'name', 'cashier')}</td><td className="text-end font-mono">{valueOr(item, 'order_count', 'orders_count')}</td><td className="text-end font-mono">{formatCurrency(valueOr(item, 'revenue', 'total_revenue') === '—' ? 0 : valueOr(item, 'revenue', 'total_revenue'))}</td></tr>)}</tbody></table></div> : <p className="text-muted small">No cashier sales to display.</p>}
                            </div>
                            <div className="col-lg-6">
                                <h6 className="small text-muted text-uppercase fw-bold">By payment method</h6>
                                {byPaymentMethod.length ? <div className="table-responsive"><table className="table table-sm table-hover mb-0"><thead><tr><th>Method</th><th className="text-end">Orders</th><th className="text-end">Revenue</th></tr></thead><tbody>{byPaymentMethod.map((item, index) => <tr key={item.payment_method || item.method || index}><td className="text-capitalize">{valueOr(item, 'payment_method', 'method')}</td><td className="text-end font-mono">{valueOr(item, 'order_count', 'orders_count')}</td><td className="text-end font-mono">{formatCurrency(valueOr(item, 'revenue', 'total_revenue') === '—' ? 0 : valueOr(item, 'revenue', 'total_revenue'))}</td></tr>)}</tbody></table></div> : <p className="text-muted small">No payment data to display.</p>}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AdminReports;

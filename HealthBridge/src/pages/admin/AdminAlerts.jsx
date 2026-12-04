import { useState, useEffect } from 'react';
import { inventoryService } from '../../services/inventoryService';

const AdminAlerts = () => {
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [restockTarget, setRestockTarget] = useState(null);
    const [batchForm, setBatchForm] = useState({
        batch_number: '',
        quantity_received: '',
        cost_price: '',
        expiry_date: '',
        notes: '',
    });

    const loadAlerts = async () => {
        try {
            setLoading(true);
            const data = await inventoryService.getSummary();
            setSummary(data);
        } catch (error) {
            console.error('Error loading alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAlerts();
    }, []);

    const handleQuickRestock = async (e) => {
        e.preventDefault();
        try {
            await inventoryService.receiveBatch({
                medicine_id: restockTarget.id,
                batch_number: batchForm.batch_number,
                quantity_received: Number(batchForm.quantity_received),
                cost_price: batchForm.cost_price !== '' ? Number(batchForm.cost_price) : null,
                expiry_date: batchForm.expiry_date,
                notes: batchForm.notes || 'Restock from Alerts Queue',
            });
            setRestockTarget(null);
            setBatchForm({ batch_number: '', quantity_received: '', cost_price: '', expiry_date: '', notes: '' });
            loadAlerts();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to receive batch');
        }
    };

    const handleWriteOff = async (batch) => {
        if (!confirm(`Write off remaining ${batch.quantity_remaining} units of ${batch.medicine?.name} (Lot ${batch.batch_number})?`)) {
            return;
        }
        try {
            await inventoryService.adjustBatch(batch.id, {
                quantity_remaining: 0,
                type: 'expired_writeoff',
                notes: 'Written off from Stock Alerts Center',
            });
            loadAlerts();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to write off batch');
        }
    };

    if (loading) {
        return (
            <div className="d-flex justify-content-center py-5">
                <div className="spinner-border text-primary"></div>
            </div>
        );
    }

    const lowStock = summary?.low_stock_medicines || [];
    const expired = summary?.expired_batches || [];
    const expiringSoon = summary?.expiring_soon_batches || [];

    return (
        <div className="admin-alerts">
            <div className="mb-4">
                <h3 className="fw-bold mb-1">Stock &amp; Expiry Alerts</h3>
                <p className="text-muted small mb-0">
                    Prioritized action queue for low-stock SKUs, expired lots, and batches expiring within 30 days.
                </p>
            </div>

            <div className="row g-4">
                {/* Low Stock Reorder Alerts */}
                <div className="col-lg-6">
                    <div className="hb-card p-4 h-100">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h5 className="fw-bold mb-0">
                                <i className="bi bi-arrow-down-circle text-warning me-2"></i>
                                Reorder Alerts ({lowStock.length})
                            </h5>
                        </div>

                        {lowStock.length === 0 ? (
                            <div className="text-center py-5 text-muted small">
                                <i className="bi bi-check-circle text-success fs-3 d-block mb-2"></i>
                                Every active SKU is above its reorder threshold.
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr className="text-muted small">
                                            <th>Medicine</th>
                                            <th className="text-end">Stock</th>
                                            <th className="text-end">Reorder At</th>
                                            <th className="text-end">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {lowStock.map((med) => (
                                            <tr key={med.id}>
                                                <td>
                                                    <div className="fw-semibold">{med.name}</div>
                                                    <small className="font-mono text-muted">{med.sku}</small>
                                                </td>
                                                <td className="text-end">
                                                    <span className={`badge ${med.stock_quantity === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                                                        {med.stock_quantity}
                                                    </span>
                                                </td>
                                                <td className="text-end font-mono">{med.reorder_level}</td>
                                                <td className="text-end">
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => {
                                                            setRestockTarget(med);
                                                            setBatchForm({
                                                                batch_number: '',
                                                                quantity_received: String(Math.max(20, med.reorder_level * 2)),
                                                                cost_price: med.cost_price ?? '',
                                                                expiry_date: '',
                                                                notes: '',
                                                            });
                                                        }}
                                                    >
                                                        Restock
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

                {/* Expired & Expiring Soon */}
                <div className="col-lg-6">
                    <div className="hb-card p-4 h-100">
                        <h5 className="fw-bold mb-3">
                            <i className="bi bi-calendar-x text-danger me-2"></i>
                            Expired &amp; Expiring ≤ 30 Days ({expired.length + expiringSoon.length})
                        </h5>

                        {expired.length === 0 && expiringSoon.length === 0 ? (
                            <div className="text-center py-5 text-muted small">
                                <i className="bi bi-check-circle text-success fs-3 d-block mb-2"></i>
                                No expired or near-expiry batches right now.
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr className="text-muted small">
                                            <th>Medicine / Lot</th>
                                            <th>Expiry</th>
                                            <th className="text-end">Qty</th>
                                            <th className="text-end">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {expired.map((b) => (
                                            <tr key={`exp-${b.id}`} className="table-danger">
                                                <td>
                                                    <div className="fw-semibold">{b.medicine?.name}</div>
                                                    <small className="font-mono">{b.batch_number} · EXPIRED</small>
                                                </td>
                                                <td className="font-mono small">{new Date(b.expiry_date).toLocaleDateString()}</td>
                                                <td className="text-end font-mono fw-bold">{b.quantity_remaining}</td>
                                                <td className="text-end">
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleWriteOff(b)}
                                                    >
                                                        Write Off
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {expiringSoon.map((b) => {
                                            const days = Math.ceil((new Date(b.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
                                            return (
                                                <tr key={`soon-${b.id}`}>
                                                    <td>
                                                        <div className="fw-semibold">{b.medicine?.name}</div>
                                                        <small className="font-mono text-muted">{b.batch_number}</small>
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-warning text-dark">
                                                            {new Date(b.expiry_date).toLocaleDateString()} ({days}d)
                                                        </span>
                                                    </td>
                                                    <td className="text-end font-mono fw-bold">{b.quantity_remaining}</td>
                                                    <td className="text-end">
                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => handleWriteOff(b)}
                                                        >
                                                            Write Off
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Restock Modal */}
            {restockTarget && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">Restock — {restockTarget.name}</h5>
                                <button type="button" className="btn-close" onClick={() => setRestockTarget(null)}></button>
                            </div>
                            <form onSubmit={handleQuickRestock}>
                                <div className="modal-body vstack gap-3">
                                    <div>
                                        <label className="form-label fw-semibold small">Batch / Lot Number *</label>
                                        <input
                                            type="text"
                                            className="form-control font-mono"
                                            value={batchForm.batch_number}
                                            onChange={(e) => setBatchForm({ ...batchForm, batch_number: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <label className="form-label fw-semibold small">Quantity Received *</label>
                                            <input
                                                type="number"
                                                min="1"
                                                className="form-control font-mono"
                                                value={batchForm.quantity_received}
                                                onChange={(e) => setBatchForm({ ...batchForm, quantity_received: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-6">
                                            <label className="form-label fw-semibold small">Cost Price (₦)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="form-control font-mono"
                                                value={batchForm.cost_price}
                                                onChange={(e) => setBatchForm({ ...batchForm, cost_price: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="form-label fw-semibold small">Expiry Date *</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={batchForm.expiry_date}
                                            onChange={(e) => setBatchForm({ ...batchForm, expiry_date: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={() => setRestockTarget(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary fw-semibold">
                                        Save Restock Batch
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminAlerts;

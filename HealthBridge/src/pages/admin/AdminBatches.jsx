import { useState, useEffect, useCallback, useRef } from 'react';
import { inventoryService } from '../../services/inventoryService';
import { medicineService } from '../../services/medicineService';
import { parseBarcodeInput, matchMedicineByScan } from '../../utils/barcodeParser';
import CameraScannerModal from '../../components/common/CameraScannerModal';

const AdminBatches = () => {
    const [tab, setTab] = useState('batches');
    const [batches, setBatches] = useState([]);
    const [movements, setMovements] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expiryFilter, setExpiryFilter] = useState('');
    const [search, setSearch] = useState('');

    const [showReceiveModal, setShowReceiveModal] = useState(false);
    const [showCameraScanner, setShowCameraScanner] = useState(false);
    const [scanInput, setScanInput] = useState('');
    const [scanFeedback, setScanFeedback] = useState(null);
    const [bulkCountMode, setBulkCountMode] = useState(true);
    const scanRef = useRef(null);
    const [receiveForm, setReceiveForm] = useState({
        medicine_id: '',
        batch_number: '',
        quantity_received: '',
        cost_price: '',
        expiry_date: '',
        notes: '',
    });

    const [adjustingBatch, setAdjustingBatch] = useState(null);
    const [adjustForm, setAdjustForm] = useState({
        quantity_remaining: '',
        type: 'adjustment',
        notes: '',
    });

    const fetchBatches = useCallback(async () => {
        try {
            setLoading(true);
            const data = await inventoryService.getBatches({
                expiry_status: expiryFilter || undefined,
                search: search.trim() || undefined,
                per_page: 50,
            });
            setBatches(data.data || []);
        } catch (error) {
            console.error('Error loading batches:', error);
        } finally {
            setLoading(false);
        }
    }, [expiryFilter, search]);

    const fetchMovements = useCallback(async () => {
        try {
            setLoading(true);
            const data = await inventoryService.getMovements({ per_page: 50 });
            setMovements(data.data || []);
        } catch (error) {
            console.error('Error loading movements:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        medicineService.getAll({ per_page: 100, status: 'all' })
            .then((res) => setMedicines(res.data || []))
            .catch(() => setMedicines([]));
    }, []);

    useEffect(() => {
        if (tab === 'batches') {
            fetchBatches();
        } else {
            fetchMovements();
        }
    }, [tab, fetchBatches, fetchMovements]);

    const openReceiveModal = () => {
        setScanInput('');
        setScanFeedback(null);
        setReceiveForm({ medicine_id: '', batch_number: '', quantity_received: '', cost_price: '', expiry_date: '', notes: '' });
        setShowReceiveModal(true);
        setTimeout(() => scanRef.current?.focus(), 60);
    };

    const processScanCode = (rawValue) => {
        const raw = String(rawValue || '').trim();
        if (!raw) return;

        const parsed = parseBarcodeInput(raw);
        const matched = matchMedicineByScan(medicines, parsed);

        if (!matched) {
            setScanFeedback({
                type: 'warning',
                text: `No medicine found for "${parsed.codes[0] || raw}". Select one below or add its barcode in Medicines & SKUs.`,
            });
            return;
        }

        setReceiveForm((prev) => {
            const sameMedicine = String(prev.medicine_id) === String(matched.id);
            const currentQty = Number(prev.quantity_received || 0);
            const nextQty = bulkCountMode
                ? String((sameMedicine ? currentQty : 0) + 1)
                : (prev.quantity_received || '1');

            return {
                ...prev,
                medicine_id: String(matched.id),
                cost_price: prev.cost_price !== '' && sameMedicine ? prev.cost_price : (matched.cost_price ?? ''),
                batch_number: parsed.batchNumber || prev.batch_number,
                expiry_date: parsed.expiryDate || prev.expiry_date,
                quantity_received: nextQty,
            };
        });

        const gs1Parts = [
            parsed.batchNumber ? `Lot ${parsed.batchNumber}` : null,
            parsed.expiryDate ? `Exp ${parsed.expiryDate}` : null,
        ].filter(Boolean);

        setScanFeedback({
            type: 'success',
            text: `Matched: ${matched.name} (${matched.sku})${gs1Parts.length ? ` · GS1 auto-filled: ${gs1Parts.join(', ')}` : ''}`,
        });
        setScanInput('');
        scanRef.current?.focus();
    };

    const handleBarcodeScan = (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        processScanCode(scanInput);
    };

    const handleReceiveSubmit = async (e) => {
        e.preventDefault();
        try {
            await inventoryService.receiveBatch({
                ...receiveForm,
                medicine_id: Number(receiveForm.medicine_id),
                quantity_received: Number(receiveForm.quantity_received),
                cost_price: receiveForm.cost_price !== '' ? Number(receiveForm.cost_price) : null,
            });
            setShowReceiveModal(false);
            setScanInput('');
            setScanFeedback(null);
            setReceiveForm({ medicine_id: '', batch_number: '', quantity_received: '', cost_price: '', expiry_date: '', notes: '' });
            fetchBatches();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to receive batch');
        }
    };

    const openAdjustModal = (batch, defaultType = 'adjustment') => {
        setAdjustingBatch(batch);
        setAdjustForm({
            quantity_remaining: defaultType === 'expired_writeoff' ? '0' : String(batch.quantity_remaining),
            type: defaultType,
            notes: '',
        });
    };

    const handleAdjustSubmit = async (e) => {
        e.preventDefault();
        try {
            await inventoryService.adjustBatch(adjustingBatch.id, {
                quantity_remaining: Number(adjustForm.quantity_remaining),
                type: adjustForm.type,
                notes: adjustForm.notes || null,
            });
            setAdjustingBatch(null);
            fetchBatches();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to adjust batch');
        }
    };

    const getExpiryBadge = (batch) => {
        if (batch.quantity_remaining <= 0) {
            return <span className="badge bg-secondary">Depleted</span>;
        }
        const days = Math.ceil((new Date(batch.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
        if (days <= 0) return <span className="badge bg-danger">Expired</span>;
        if (days <= 30) return <span className="badge bg-warning text-dark">Expiring in {days}d</span>;
        if (days <= 90) return <span className="badge bg-info text-dark">{days}d left</span>;
        return <span className="badge bg-success bg-opacity-10 text-success">Healthy ({days}d)</span>;
    };

    return (
        <div className="admin-batches">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
                <div>
                    <h3 className="fw-bold mb-1">Batches, Expiry (FEFO) &amp; Stock Ledger</h3>
                    <p className="text-muted small mb-0">
                        Track lot expiry dates, receive new stock deliveries, write off expired units, and inspect movements.
                    </p>
                </div>
                <button onClick={openReceiveModal} className="btn btn-primary fw-semibold">
                    <i className="bi bi-box-arrow-in-down me-1"></i>Receive New Batch
                </button>
            </div>

            {/* Mode Switch */}
            <ul className="nav nav-pills mb-4 gap-2">
                <li className="nav-item">
                    <button
                        className={`nav-link ${tab === 'batches' ? 'active bg-success' : 'bg-white border text-dark'}`}
                        onClick={() => setTab('batches')}
                    >
                        <i className="bi bi-calendar2-week me-1"></i>Batch Lots
                    </button>
                </li>
                <li className="nav-item">
                    <button
                        className={`nav-link ${tab === 'movements' ? 'active bg-success' : 'bg-white border text-dark'}`}
                        onClick={() => setTab('movements')}
                    >
                        <i className="bi bi-journal-text me-1"></i>Stock Movement Audit Log
                    </button>
                </li>
            </ul>

            {tab === 'batches' ? (
                <>
                    <div className="hb-card p-3 mb-4">
                        <div className="row g-2 align-items-center">
                            <div className="col-md-5">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search batch #, medicine, SKU, or barcode..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="col-md-7">
                                <div className="btn-group flex-wrap">
                                    {[
                                        { key: '', label: 'All Lots' },
                                        { key: 'expiring_30', label: '≤ 30 Days' },
                                        { key: 'expiring_90', label: '≤ 90 Days' },
                                        { key: 'expired', label: 'Expired' },
                                        { key: 'healthy', label: 'Healthy' },
                                        { key: 'depleted', label: 'Depleted' },
                                    ].map((opt) => (
                                        <button
                                            key={opt.key}
                                            className={`btn btn-sm ${expiryFilter === opt.key ? 'btn-primary' : 'btn-outline-secondary'}`}
                                            onClick={() => setExpiryFilter(opt.key)}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="hb-card p-4">
                        {loading ? (
                            <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                        ) : batches.length === 0 ? (
                            <div className="text-center py-5 text-muted">No batches found for this filter.</div>
                        ) : (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr className="text-muted small">
                                            <th>Batch #</th>
                                            <th>Medicine</th>
                                            <th>Expiry Date</th>
                                            <th>Status</th>
                                            <th className="text-end">Remaining / Received</th>
                                            <th className="text-end">Unit Cost</th>
                                            <th className="text-end">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {batches.map((b) => (
                                            <tr key={b.id}>
                                                <td className="font-mono fw-semibold">{b.batch_number}</td>
                                                <td>
                                                    <div className="fw-semibold">{b.medicine?.name}</div>
                                                    <small className="font-mono text-muted">{b.medicine?.sku}</small>
                                                </td>
                                                <td className="font-mono">{new Date(b.expiry_date).toLocaleDateString()}</td>
                                                <td>{getExpiryBadge(b)}</td>
                                                <td className="text-end font-mono">
                                                    <strong>{b.quantity_remaining}</strong> / {b.quantity_received}
                                                </td>
                                                <td className="text-end font-mono small">
                                                    {b.cost_price ? `₦${parseFloat(b.cost_price).toFixed(2)}` : '—'}
                                                </td>
                                                <td className="text-end text-nowrap">
                                                    <button
                                                        onClick={() => openAdjustModal(b, 'adjustment')}
                                                        className="btn btn-sm btn-outline-primary me-1"
                                                        title="Adjust Stock Count"
                                                    >
                                                        <i className="bi bi-sliders"></i>
                                                    </button>
                                                    {b.quantity_remaining > 0 && (
                                                        <button
                                                            onClick={() => openAdjustModal(b, 'expired_writeoff')}
                                                            className="btn btn-sm btn-outline-danger"
                                                            title="Write Off Expired"
                                                        >
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                <div className="hb-card p-4">
                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : movements.length === 0 ? (
                        <div className="text-center py-5 text-muted">No stock movements recorded yet.</div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead>
                                    <tr className="text-muted small">
                                        <th>Date</th>
                                        <th>Medicine</th>
                                        <th>Batch</th>
                                        <th>Type</th>
                                        <th className="text-end">Change</th>
                                        <th className="text-end">Balance After</th>
                                        <th>Notes / Staff</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {movements.map((mv) => (
                                        <tr key={mv.id}>
                                            <td className="small text-muted">{new Date(mv.created_at).toLocaleString()}</td>
                                            <td className="fw-semibold">{mv.medicine?.name}</td>
                                            <td className="font-mono small">{mv.batch?.batch_number || '—'}</td>
                                            <td>
                                                <span className="badge bg-light text-dark border text-uppercase">
                                                    {mv.type.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className={`text-end font-mono fw-bold ${mv.quantity_change >= 0 ? 'text-success' : 'text-danger'}`}>
                                                {mv.quantity_change >= 0 ? `+${mv.quantity_change}` : mv.quantity_change}
                                            </td>
                                            <td className="text-end font-mono">{mv.balance_after}</td>
                                            <td className="small text-muted">
                                                {mv.notes || '—'}
                                                {mv.user?.name ? ` · ${mv.user.name}` : ''}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Receive New Batch Modal */}
            {showReceiveModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">Receive Stock Batch</h5>
                                <button type="button" className="btn-close" onClick={() => setShowReceiveModal(false)}></button>
                            </div>
                            <form onSubmit={handleReceiveSubmit}>
                                <div className="modal-body vstack gap-3">
                                    <div className="p-3 rounded-3 bg-light border">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <label className="form-label fw-bold small mb-0 text-success">
                                                <i className="bi bi-upc-scan me-1"></i>Scan Barcode / SKU (1D or 2D GS1)
                                            </label>
                                            <div className="form-check form-switch mb-0">
                                                <input
                                                    type="checkbox"
                                                    id="bulkScanSwitch"
                                                    className="form-check-input"
                                                    checked={bulkCountMode}
                                                    onChange={(e) => setBulkCountMode(e.target.checked)}
                                                />
                                                <label htmlFor="bulkScanSwitch" className="form-check-label small text-muted">
                                                    +1 per repeat scan
                                                </label>
                                            </div>
                                        </div>
                                        <div className="input-group">
                                            <input
                                                ref={scanRef}
                                                type="text"
                                                className="form-control font-mono"
                                                placeholder="Scan pack barcode or paste GS1 (e.g. (01)08901234500011(17)270831(10)LOT1) & press Enter"
                                                value={scanInput}
                                                onChange={(e) => setScanInput(e.target.value)}
                                                onKeyDown={handleBarcodeScan}
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary"
                                                onClick={() => setShowCameraScanner(true)}
                                                title="Scan with Phone / Webcam Camera"
                                            >
                                                <i className="bi bi-camera me-1"></i>
                                                <span className="d-none d-sm-inline">Camera</span>
                                            </button>
                                        </div>
                                        {scanFeedback && (
                                            <div className={`alert alert-${scanFeedback.type} py-2 px-3 mt-2 mb-0 small`}>
                                                {scanFeedback.text}
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <label className="form-label fw-semibold small">Medicine *</label>
                                        <select
                                            className="form-select"
                                            value={receiveForm.medicine_id}
                                            onChange={(e) => setReceiveForm({ ...receiveForm, medicine_id: e.target.value })}
                                            required
                                        >
                                            <option value="">Select Medicine</option>
                                            {medicines.map((m) => (
                                                <option key={m.id} value={m.id}>
                                                    {m.name} ({m.sku})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="form-label fw-semibold small">Batch / Lot Number *</label>
                                        <input
                                            type="text"
                                            className="form-control font-mono"
                                            value={receiveForm.batch_number}
                                            onChange={(e) => setReceiveForm({ ...receiveForm, batch_number: e.target.value })}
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
                                                value={receiveForm.quantity_received}
                                                onChange={(e) => setReceiveForm({ ...receiveForm, quantity_received: e.target.value })}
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
                                                value={receiveForm.cost_price}
                                                onChange={(e) => setReceiveForm({ ...receiveForm, cost_price: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="form-label fw-semibold small">Expiry Date *</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={receiveForm.expiry_date}
                                            onChange={(e) => setReceiveForm({ ...receiveForm, expiry_date: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="form-label fw-semibold small">Notes</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={receiveForm.notes}
                                            onChange={(e) => setReceiveForm({ ...receiveForm, notes: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={() => setShowReceiveModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary fw-semibold">
                                        Receive Batch
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Adjust / Write-Off Modal */}
            {adjustingBatch && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">
                                    {adjustForm.type === 'expired_writeoff' ? 'Write Off Expired Batch' : 'Adjust Batch Count'}
                                </h5>
                                <button type="button" className="btn-close" onClick={() => setAdjustingBatch(null)}></button>
                            </div>
                            <form onSubmit={handleAdjustSubmit}>
                                <div className="modal-body vstack gap-3">
                                    <div className="bg-light p-3 rounded-3 small">
                                        <strong>{adjustingBatch.medicine?.name}</strong> · Lot{' '}
                                        <span className="font-mono">{adjustingBatch.batch_number}</span>
                                        <div className="text-muted">Current remaining: {adjustingBatch.quantity_remaining}</div>
                                    </div>
                                    <div>
                                        <label className="form-label fw-semibold small">Action Type</label>
                                        <select
                                            className="form-select"
                                            value={adjustForm.type}
                                            onChange={(e) =>
                                                setAdjustForm({
                                                    ...adjustForm,
                                                    type: e.target.value,
                                                    quantity_remaining: e.target.value === 'expired_writeoff' ? '0' : adjustForm.quantity_remaining,
                                                })
                                            }
                                        >
                                            <option value="adjustment">Physical Stock Count Adjustment</option>
                                            <option value="expired_writeoff">Expired / Damaged Write-Off (Zero Out)</option>
                                        </select>
                                    </div>
                                    {adjustForm.type === 'adjustment' && (
                                        <div>
                                            <label className="form-label fw-semibold small">New Remaining Quantity *</label>
                                            <input
                                                type="number"
                                                min="0"
                                                className="form-control font-mono"
                                                value={adjustForm.quantity_remaining}
                                                onChange={(e) => setAdjustForm({ ...adjustForm, quantity_remaining: e.target.value })}
                                                required
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <label className="form-label fw-semibold small">Reason / Notes</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Audit count / damaged packaging / expired disposal"
                                            value={adjustForm.notes}
                                            onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={() => setAdjustingBatch(null)}>
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className={`btn fw-semibold ${adjustForm.type === 'expired_writeoff' ? 'btn-danger' : 'btn-primary'}`}
                                    >
                                        Confirm Update
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            <CameraScannerModal
                show={showCameraScanner}
                onClose={() => setShowCameraScanner(false)}
                title="Scan Delivery Pack / Carton"
                keepOpenOnScan={bulkCountMode}
                onScan={(decoded) => processScanCode(decoded)}
            />
        </div>
    );
};

export default AdminBatches;

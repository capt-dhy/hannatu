import { useCallback, useEffect, useMemo, useState } from 'react';
import { medicineService } from '../../services/medicineService';
import { supplierService } from '../../services/supplierService';

const emptySupplier = {
    name: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    lead_time_days: '',
    notes: '',
    status: 'active',
};

const emptyPoLine = { medicine_id: '', quantity_ordered: '', unit_cost: '' };

const listFrom = (result) => (Array.isArray(result) ? result : result?.data || []);
const formatCurrency = (value) =>
    `₦${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const AdminSuppliers = () => {
    const [activeTab, setActiveTab] = useState('suppliers');
    const [suppliers, setSuppliers] = useState([]);
    const [purchaseOrders, setPurchaseOrders] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [supplierForm, setSupplierForm] = useState(emptySupplier);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [showSupplierForm, setShowSupplierForm] = useState(false);
    const [showPoForm, setShowPoForm] = useState(false);
    const [poForm, setPoForm] = useState({
        supplier_id: '',
        expected_at: '',
        notes: '',
        items: [{ ...emptyPoLine }],
    });
    const [selectedPo, setSelectedPo] = useState(null);
    const [receivingPo, setReceivingPo] = useState(null);
    const [receiveItems, setReceiveItems] = useState([]);
    const [saving, setSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [supplierResult, poResult, medicineResult] = await Promise.all([
                supplierService.getSuppliers({ per_page: 100 }),
                supplierService.getPurchaseOrders({ per_page: 100 }),
                medicineService.getAll({ per_page: 100, status: 'all' }),
            ]);
            setSuppliers(listFrom(supplierResult));
            setPurchaseOrders(listFrom(poResult));
            setMedicines(listFrom(medicineResult));
        } catch (loadError) {
            setError(loadError.response?.data?.message || 'Unable to load supplier and purchase order data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const medicineById = useMemo(
        () => new Map(medicines.map((medicine) => [String(medicine.id), medicine])),
        [medicines]
    );

    const openSupplierForm = (supplier = null) => {
        setEditingSupplier(supplier);
        setSupplierForm(supplier ? {
            name: supplier.name || '',
            contact_person: supplier.contact_person || '',
            phone: supplier.phone || '',
            email: supplier.email || '',
            address: supplier.address || '',
            lead_time_days: supplier.lead_time_days ?? '',
            notes: supplier.notes || '',
            status: supplier.status || 'active',
        } : { ...emptySupplier });
        setShowSupplierForm(true);
    };

    const saveSupplier = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            const payload = {
                ...supplierForm,
                lead_time_days: supplierForm.lead_time_days === '' ? null : Number(supplierForm.lead_time_days),
            };
            if (editingSupplier) {
                await supplierService.updateSupplier(editingSupplier.id, payload);
            } else {
                await supplierService.createSupplier(payload);
            }
            setShowSupplierForm(false);
            await loadData();
        } catch (saveError) {
            setError(saveError.response?.data?.message || 'Unable to save supplier.');
        } finally {
            setSaving(false);
        }
    };

    const updatePoLine = (index, key, value) => {
        setPoForm((current) => ({
            ...current,
            items: current.items.map((line, lineIndex) =>
                lineIndex === index ? { ...line, [key]: value } : line
            ),
        }));
    };

    const savePurchaseOrder = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await supplierService.createPurchaseOrder({
                supplier_id: Number(poForm.supplier_id),
                expected_at: poForm.expected_at || null,
                notes: poForm.notes || null,
                items: poForm.items.map((line) => ({
                    medicine_id: Number(line.medicine_id),
                    quantity_ordered: Number(line.quantity_ordered),
                    unit_cost: Number(line.unit_cost),
                })),
            });
            setShowPoForm(false);
            setPoForm({ supplier_id: '', expected_at: '', notes: '', items: [{ ...emptyPoLine }] });
            await loadData();
        } catch (saveError) {
            setError(saveError.response?.data?.message || 'Unable to create purchase order.');
        } finally {
            setSaving(false);
        }
    };

    const beginReceive = (purchaseOrder) => {
        setReceivingPo(purchaseOrder);
        setReceiveItems((purchaseOrder.items || []).map((item) => ({
            purchase_order_item_id: item.id,
            batch_number: '',
            quantity_received: '',
            cost_price: item.unit_cost ?? '',
            expiry_date: '',
        })));
    };

    const updateReceiveItem = (index, key, value) => {
        setReceiveItems((current) => current.map((item, itemIndex) =>
            itemIndex === index ? { ...item, [key]: value } : item
        ));
    };

    const submitReceive = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await supplierService.receivePurchaseOrder(
                receivingPo.id,
                receiveItems
                    .filter((item) => Number(item.quantity_received) > 0)
                    .map((item) => ({
                        ...item,
                        quantity_received: Number(item.quantity_received),
                        cost_price: item.cost_price === '' ? null : Number(item.cost_price),
                    }))
            );
            setReceivingPo(null);
            await loadData();
        } catch (receiveError) {
            setError(receiveError.response?.data?.message || 'Unable to receive delivery.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="d-flex justify-content-center py-5"><div className="spinner-border text-primary" /></div>;
    }

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                <div>
                    <h3 className="fw-bold mb-1">Suppliers &amp; Purchase Orders</h3>
                    <p className="text-muted small mb-0">Manage supplier records and track medicine deliveries.</p>
                </div>
                {activeTab === 'suppliers' ? (
                    <button className="btn btn-primary" onClick={() => openSupplierForm()}>
                        <i className="bi bi-plus-lg me-2" />Add Supplier
                    </button>
                ) : (
                    <button className="btn btn-primary" onClick={() => setShowPoForm(true)} disabled={!suppliers.length || !medicines.length}>
                        <i className="bi bi-file-earmark-plus me-2" />New Purchase Order
                    </button>
                )}
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'suppliers' ? 'active' : ''}`} onClick={() => setActiveTab('suppliers')}>
                        Suppliers <span className="badge text-bg-light ms-1">{suppliers.length}</span>
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
                        Purchase Orders <span className="badge text-bg-light ms-1">{purchaseOrders.length}</span>
                    </button>
                </li>
            </ul>

            {activeTab === 'suppliers' ? (
                <div className="hb-card p-3 p-lg-4">
                    {suppliers.length ? (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead><tr className="text-muted small"><th>Supplier</th><th>Contact</th><th>Lead time</th><th>Status</th><th /></tr></thead>
                                <tbody>
                                    {suppliers.map((supplier) => (
                                        <tr key={supplier.id}>
                                            <td>
                                                <div className="fw-semibold">{supplier.name}</div>
                                                <div className="small text-muted">{supplier.email || supplier.phone || 'No contact details'}</div>
                                            </td>
                                            <td>{supplier.contact_person || '—'}<div className="small text-muted">{supplier.phone || ''}</div></td>
                                            <td className="font-mono">{supplier.lead_time_days ?? '—'}{supplier.lead_time_days != null ? ' days' : ''}</td>
                                            <td><span className={`badge ${supplier.status === 'active' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>{supplier.status || 'active'}</span></td>
                                            <td className="text-end"><button className="btn btn-sm btn-outline-secondary" onClick={() => openSupplierForm(supplier)} aria-label={`Edit ${supplier.name}`}><i className="bi bi-pencil" /></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : <div className="text-center text-muted py-5">No suppliers yet. Add a supplier to start creating purchase orders.</div>}
                </div>
            ) : (
                <div className="row g-4">
                    <div className="col-xl-7">
                        <div className="hb-card p-3 p-lg-4">
                            {purchaseOrders.length ? (
                                <div className="table-responsive">
                                    <table className="table table-hover align-middle mb-0">
                                        <thead><tr className="text-muted small"><th>PO Number</th><th>Supplier</th><th>Status</th><th>Total</th><th /></tr></thead>
                                        <tbody>
                                            {purchaseOrders.map((purchaseOrder) => (
                                                <tr key={purchaseOrder.id} className={selectedPo?.id === purchaseOrder.id ? 'table-success' : ''}>
                                                    <td className="font-mono fw-semibold">{purchaseOrder.po_number}</td>
                                                    <td>{purchaseOrder.supplier?.name || '—'}</td>
                                                    <td><span className="badge bg-light text-dark text-capitalize">{purchaseOrder.status}</span></td>
                                                    <td className="font-mono">{formatCurrency(purchaseOrder.total_cost)}</td>
                                                    <td className="text-end text-nowrap">
                                                        <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setSelectedPo(purchaseOrder)} aria-label={`View ${purchaseOrder.po_number}`}><i className="bi bi-eye" /></button>
                                                        {['ordered', 'partial'].includes(purchaseOrder.status) && (
                                                            <button className="btn btn-sm btn-outline-primary" onClick={() => beginReceive(purchaseOrder)}>Receive</button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : <div className="text-center text-muted py-5">No purchase orders found.</div>}
                        </div>
                    </div>
                    <div className="col-xl-5">
                        <div className="hb-card p-4 h-100">
                            <h5 className="fw-bold mb-3">{selectedPo ? selectedPo.po_number : 'Purchase Order Details'}</h5>
                            {selectedPo ? (
                                <>
                                    <div className="small text-muted mb-3">
                                        {selectedPo.supplier?.name || 'Supplier'} · <span className="text-capitalize">{selectedPo.status}</span>
                                        {selectedPo.expected_at && <> · Expected {new Date(selectedPo.expected_at).toLocaleDateString()}</>}
                                    </div>
                                    {selectedPo.items?.length ? (
                                        <div className="vstack gap-3">
                                            {selectedPo.items.map((item) => {
                                                const medicine = item.medicine || medicineById.get(String(item.medicine_id));
                                                return (
                                                    <div className="d-flex justify-content-between border-bottom pb-2" key={item.id}>
                                                        <div><div className="fw-semibold">{medicine?.name || `Medicine #${item.medicine_id}`}</div><small className="text-muted">{item.quantity_received || 0} / {item.quantity_ordered} received</small></div>
                                                        <div className="text-end"><div className="font-mono">{formatCurrency(item.unit_cost)}</div><small className="text-muted">per unit</small></div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ) : <p className="text-muted small mb-0">No line item details were returned for this order.</p>}
                                    {selectedPo.notes && <p className="small text-muted mt-3 mb-0">{selectedPo.notes}</p>}
                                </>
                            ) : <p className="text-muted small mb-0">Select a purchase order to see its lines and delivery status.</p>}
                        </div>
                    </div>
                </div>
            )}

            {showSupplierForm && (
                <div className="modal show d-block" role="dialog" aria-modal="true" style={{ backgroundColor: 'rgba(15, 23, 42, .55)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={saveSupplier}>
                                <div className="modal-header"><h5 className="modal-title fw-bold">{editingSupplier ? 'Edit Supplier' : 'Add Supplier'}</h5><button type="button" className="btn-close" onClick={() => setShowSupplierForm(false)} aria-label="Close" /></div>
                                <div className="modal-body">
                                    <div className="row g-3">
                                        {[
                                            ['name', 'Supplier name', 'text', true],
                                            ['contact_person', 'Contact person', 'text'],
                                            ['phone', 'Phone', 'tel'],
                                            ['email', 'Email', 'email'],
                                            ['lead_time_days', 'Lead time (days)', 'number'],
                                        ].map(([field, label, type, required]) => (
                                            <div className="col-md-6" key={field}>
                                                <label className="form-label small fw-semibold">{label}</label>
                                                <input className={`form-control ${field === 'lead_time_days' ? 'font-mono' : ''}`} type={type} min={type === 'number' ? '0' : undefined} value={supplierForm[field]} onChange={(event) => setSupplierForm({ ...supplierForm, [field]: event.target.value })} required={required || false} />
                                            </div>
                                        ))}
                                        <div className="col-md-6">
                                            <label className="form-label small fw-semibold">Status</label>
                                            <select className="form-select" value={supplierForm.status} onChange={(event) => setSupplierForm({ ...supplierForm, status: event.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option></select>
                                        </div>
                                        <div className="col-12"><label className="form-label small fw-semibold">Address</label><textarea className="form-control" rows="2" value={supplierForm.address} onChange={(event) => setSupplierForm({ ...supplierForm, address: event.target.value })} /></div>
                                        <div className="col-12"><label className="form-label small fw-semibold">Notes</label><textarea className="form-control" rows="2" value={supplierForm.notes} onChange={(event) => setSupplierForm({ ...supplierForm, notes: event.target.value })} /></div>
                                    </div>
                                </div>
                                <div className="modal-footer"><button type="button" className="btn btn-outline-secondary" onClick={() => setShowSupplierForm(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Supplier'}</button></div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {showPoForm && (
                <div className="modal show d-block" role="dialog" aria-modal="true" style={{ backgroundColor: 'rgba(15, 23, 42, .55)' }}>
                    <div className="modal-dialog modal-xl modal-dialog-scrollable">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={savePurchaseOrder}>
                                <div className="modal-header"><h5 className="modal-title fw-bold">Create Purchase Order</h5><button type="button" className="btn-close" onClick={() => setShowPoForm(false)} aria-label="Close" /></div>
                                <div className="modal-body vstack gap-4">
                                    <div className="row g-3">
                                        <div className="col-md-6"><label className="form-label small fw-semibold">Supplier *</label><select className="form-select" value={poForm.supplier_id} onChange={(event) => setPoForm({ ...poForm, supplier_id: event.target.value })} required><option value="">Select supplier</option>{suppliers.filter((supplier) => supplier.status !== 'inactive').map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}</select></div>
                                        <div className="col-md-6"><label className="form-label small fw-semibold">Expected delivery</label><input className="form-control" type="date" value={poForm.expected_at} onChange={(event) => setPoForm({ ...poForm, expected_at: event.target.value })} /></div>
                                    </div>
                                    <div>
                                        <div className="d-flex justify-content-between align-items-center mb-2"><h6 className="fw-bold mb-0">Medicine lines</h6><button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setPoForm({ ...poForm, items: [...poForm.items, { ...emptyPoLine }] })}>Add line</button></div>
                                        {poForm.items.map((line, index) => (
                                            <div className="row g-2 align-items-end mb-2" key={`line-${index}`}>
                                                <div className="col-md-6"><label className="form-label small">Medicine *</label><select className="form-select" value={line.medicine_id} onChange={(event) => updatePoLine(index, 'medicine_id', event.target.value)} required><option value="">Select medicine</option>{medicines.map((medicine) => <option key={medicine.id} value={medicine.id}>{medicine.name} {medicine.strength ? `· ${medicine.strength}` : ''}</option>)}</select></div>
                                                <div className="col-5 col-md-2"><label className="form-label small">Quantity *</label><input className="form-control font-mono" type="number" min="1" value={line.quantity_ordered} onChange={(event) => updatePoLine(index, 'quantity_ordered', event.target.value)} required /></div>
                                                <div className="col-5 col-md-3"><label className="form-label small">Unit cost *</label><input className="form-control font-mono" type="number" min="0" step="0.01" value={line.unit_cost} onChange={(event) => updatePoLine(index, 'unit_cost', event.target.value)} required /></div>
                                                <div className="col-2"><button type="button" className="btn btn-outline-danger w-100" disabled={poForm.items.length === 1} onClick={() => setPoForm({ ...poForm, items: poForm.items.filter((_, lineIndex) => lineIndex !== index) })} aria-label="Remove line"><i className="bi bi-trash" /></button></div>
                                            </div>
                                        ))}
                                    </div>
                                    <div><label className="form-label small fw-semibold">Notes</label><textarea className="form-control" rows="2" value={poForm.notes} onChange={(event) => setPoForm({ ...poForm, notes: event.target.value })} /></div>
                                </div>
                                <div className="modal-footer"><button type="button" className="btn btn-outline-secondary" onClick={() => setShowPoForm(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating…' : 'Create Draft PO'}</button></div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {receivingPo && (
                <div className="modal show d-block" role="dialog" aria-modal="true" style={{ backgroundColor: 'rgba(15, 23, 42, .55)' }}>
                    <div className="modal-dialog modal-xl modal-dialog-scrollable">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={submitReceive}>
                                <div className="modal-header"><h5 className="modal-title fw-bold">Receive Delivery — {receivingPo.po_number}</h5><button type="button" className="btn-close" onClick={() => setReceivingPo(null)} aria-label="Close" /></div>
                                <div className="modal-body vstack gap-3">
                                    {receiveItems.map((item, index) => {
                                        const poItem = receivingPo.items?.find((line) => String(line.id) === String(item.purchase_order_item_id));
                                        const medicine = poItem?.medicine || medicineById.get(String(poItem?.medicine_id));
                                        const remaining = Math.max(0, Number(poItem?.quantity_ordered || 0) - Number(poItem?.quantity_received || 0));
                                        return (
                                            <div className="hb-card p-3" key={item.purchase_order_item_id}>
                                                <div className="fw-semibold mb-3">{medicine?.name || `Medicine #${poItem?.medicine_id}`} <small className="text-muted fw-normal">({remaining} remaining)</small></div>
                                                <div className="row g-2">
                                                    <div className="col-md-3"><label className="form-label small">Batch number *</label><input className="form-control font-mono" value={item.batch_number} onChange={(event) => updateReceiveItem(index, 'batch_number', event.target.value)} required={Number(item.quantity_received) > 0} /></div>
                                                    <div className="col-md-2"><label className="form-label small">Qty received</label><input className="form-control font-mono" type="number" min="0" max={remaining} value={item.quantity_received} onChange={(event) => updateReceiveItem(index, 'quantity_received', event.target.value)} /></div>
                                                    <div className="col-md-2"><label className="form-label small">Cost price</label><input className="form-control font-mono" type="number" min="0" step="0.01" value={item.cost_price} onChange={(event) => updateReceiveItem(index, 'cost_price', event.target.value)} /></div>
                                                    <div className="col-md-3"><label className="form-label small">Expiry date *</label><input className="form-control" type="date" value={item.expiry_date} onChange={(event) => updateReceiveItem(index, 'expiry_date', event.target.value)} required={Number(item.quantity_received) > 0} /></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="modal-footer"><button type="button" className="btn btn-outline-secondary" onClick={() => setReceivingPo(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving || !receiveItems.some((item) => Number(item.quantity_received) > 0)}>{saving ? 'Receiving…' : 'Receive Selected Quantities'}</button></div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminSuppliers;

import { useState, useEffect, useCallback } from 'react';
import { medicineService, categoryService } from '../../services/medicineService';
import { inventoryService } from '../../services/inventoryService';
import { parseBarcodeInput } from '../../utils/barcodeParser';
import CameraScannerModal from '../../components/common/CameraScannerModal';

const emptyForm = {
    sku: '',
    barcode: '',
    name: '',
    generic_name: '',
    dosage_form: '',
    strength: '',
    unit: 'pack',
    manufacturer: '',
    description: '',
    cost_price: '',
    price: '',
    stock_quantity: '0',
    reorder_level: '20',
    category_id: '',
    requires_prescription: false,
    status: 'active',
    initial_batch_number: '',
    initial_expiry_date: '',
};

const AdminMedicines = () => {
    const [medicines, setMedicines] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [stockFilter, setStockFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const [showMedModal, setShowMedModal] = useState(false);
    const [showCameraScanner, setShowCameraScanner] = useState(false);
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [formData, setFormData] = useState(emptyForm);

    const [showCatModal, setShowCatModal] = useState(false);
    const [catForm, setCatForm] = useState({ id: null, name: '', description: '' });

    const [batchMedicine, setBatchMedicine] = useState(null);
    const [batchForm, setBatchForm] = useState({
        batch_number: '',
        quantity_received: '',
        cost_price: '',
        expiry_date: '',
        notes: '',
    });

    const fetchMedicines = useCallback(async () => {
        try {
            setLoading(true);
            const data = await medicineService.getAll({
                per_page: 100,
                status: statusFilter,
                search: search.trim() || undefined,
                category_id: categoryFilter || undefined,
                stock_status: stockFilter || undefined,
            });
            setMedicines(data.data || []);
        } catch (error) {
            console.error('Error fetching medicines:', error);
        } finally {
            setLoading(false);
        }
    }, [search, categoryFilter, stockFilter, statusFilter]);

    const fetchCategories = useCallback(async () => {
        try {
            const data = await categoryService.getAll();
            setCategories(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        fetchMedicines();
    }, [fetchMedicines]);

    const handleMedSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                cost_price: formData.cost_price !== '' ? Number(formData.cost_price) : null,
                reorder_level: Number(formData.reorder_level || 20),
                stock_quantity: Number(formData.stock_quantity || 0),
            };

            if (editingMedicine) {
                delete payload.initial_batch_number;
                delete payload.initial_expiry_date;
                await medicineService.update(editingMedicine.id, payload);
            } else {
                await medicineService.create(payload);
            }

            closeMedModal();
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save medicine');
        }
    };

    const handleEdit = (med) => {
        setEditingMedicine(med);
        setFormData({
            sku: med.sku || '',
            barcode: med.barcode || '',
            name: med.name || '',
            generic_name: med.generic_name || '',
            dosage_form: med.dosage_form || '',
            strength: med.strength || '',
            unit: med.unit || 'pack',
            manufacturer: med.manufacturer || '',
            description: med.description || '',
            cost_price: med.cost_price ?? '',
            price: med.price ?? '',
            stock_quantity: String(med.stock_quantity ?? 0),
            reorder_level: String(med.reorder_level ?? 20),
            category_id: String(med.category_id ?? ''),
            requires_prescription: Boolean(med.requires_prescription),
            status: med.status || 'active',
            initial_batch_number: '',
            initial_expiry_date: '',
        });
        setShowMedModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this medicine and its batches?')) return;
        try {
            await medicineService.delete(id);
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to delete medicine');
        }
    };

    const closeMedModal = () => {
        setShowMedModal(false);
        setEditingMedicine(null);
        setFormData(emptyForm);
    };

    const openBatchModal = (med) => {
        setBatchMedicine(med);
        setBatchForm({
            batch_number: '',
            quantity_received: '',
            cost_price: med.cost_price ?? '',
            expiry_date: '',
            notes: '',
        });
    };

    const handleReceiveBatch = async (e) => {
        e.preventDefault();
        try {
            await inventoryService.receiveBatch({
                medicine_id: batchMedicine.id,
                batch_number: batchForm.batch_number,
                quantity_received: Number(batchForm.quantity_received),
                cost_price: batchForm.cost_price !== '' ? Number(batchForm.cost_price) : null,
                expiry_date: batchForm.expiry_date,
                notes: batchForm.notes || null,
            });
            setBatchMedicine(null);
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to receive batch');
        }
    };

    const handleSaveCategory = async (e) => {
        e.preventDefault();
        try {
            if (catForm.id) {
                await categoryService.update(catForm.id, { name: catForm.name, description: catForm.description });
            } else {
                await categoryService.create({ name: catForm.name, description: catForm.description });
            }
            setCatForm({ id: null, name: '', description: '' });
            fetchCategories();
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save category');
        }
    };

    const handleDeleteCategory = async (id) => {
        if (!confirm('Delete this category? Medicines in it will also be removed.')) return;
        try {
            await categoryService.delete(id);
            fetchCategories();
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to delete category');
        }
    };

    return (
        <div className="admin-medicines">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
                <div>
                    <h3 className="fw-bold mb-1">Medicines &amp; SKU Catalog</h3>
                    <p className="text-muted small mb-0">
                        Manage SKUs, barcodes, reorder thresholds, pricing, and quick batch intake.
                    </p>
                </div>
                <div className="d-flex gap-2">
                    <button onClick={() => setShowCatModal(true)} className="btn btn-outline-secondary fw-semibold">
                        <i className="bi bi-tags me-1"></i>Categories ({categories.length})
                    </button>
                    <button onClick={() => setShowMedModal(true)} className="btn btn-primary fw-semibold">
                        <i className="bi bi-plus-lg me-1"></i>Add Medicine
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="hb-card p-3 mb-4">
                <div className="row g-2">
                    <div className="col-md-4">
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0 text-muted">
                                <i className="bi bi-search"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control border-start-0"
                                placeholder="Search name, generic, SKU, barcode..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="col-md-3">
                        <select className="form-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-3">
                        <select className="form-select" value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                            <option value="">All Stock Levels</option>
                            <option value="in_stock">In Stock</option>
                            <option value="low_stock">Low Stock (≤ Reorder)</option>
                            <option value="out_of_stock">Out of Stock</option>
                            <option value="expiring_soon">Has Batch Expiring ≤ 30d</option>
                        </select>
                    </div>
                    <div className="col-md-2">
                        <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Catalog Table */}
            <div className="hb-card p-4">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary"></div>
                    </div>
                ) : medicines.length === 0 ? (
                    <div className="text-center py-5 text-muted">
                        <i className="bi bi-capsule fs-1 d-block mb-2"></i>
                        No medicines match your current filters.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr className="text-muted small">
                                    <th>SKU / Barcode</th>
                                    <th>Medicine</th>
                                    <th>Category</th>
                                    <th className="text-end">Price</th>
                                    <th className="text-end">Stock</th>
                                    <th>Next Expiry (FEFO)</th>
                                    <th>Type / Status</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {medicines.map((med) => {
                                    const stock = Number(med.stock_quantity ?? 0);
                                    const reorder = Number(med.reorder_level ?? 20);
                                    const isLow = stock > 0 && stock <= reorder;
                                    const nextBatch = med.active_batches?.[0];

                                    return (
                                        <tr key={med.id}>
                                            <td>
                                                <div className="font-mono small fw-semibold">{med.sku || `#${med.id}`}</div>
                                                {med.barcode && (
                                                    <small className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>
                                                        {med.barcode}
                                                    </small>
                                                )}
                                            </td>
                                            <td>
                                                <div className="fw-semibold">{med.name}</div>
                                                <small className="text-muted">
                                                    {[med.generic_name, med.dosage_form, med.strength].filter(Boolean).join(' · ')}
                                                </small>
                                            </td>
                                            <td>
                                                <span className="badge bg-light text-dark border">
                                                    {med.category?.name || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="text-end font-mono fw-semibold">
                                                ₦{parseFloat(med.price).toFixed(2)}
                                                {med.cost_price && (
                                                    <small className="d-block text-muted fw-normal" style={{ fontSize: '0.72rem' }}>
                                                        Cost: ₦{parseFloat(med.cost_price).toFixed(2)}
                                                    </small>
                                                )}
                                            </td>
                                            <td className="text-end">
                                                <span className={`badge ${stock === 0 ? 'bg-danger' : isLow ? 'bg-warning text-dark' : 'bg-success'}`}>
                                                    {stock} {med.unit || 'units'}
                                                </span>
                                                <small className="d-block text-muted font-mono" style={{ fontSize: '0.7rem' }}>
                                                    Min: {reorder}
                                                </small>
                                            </td>
                                            <td>
                                                {nextBatch ? (
                                                    <div>
                                                        <span className="font-mono small">{new Date(nextBatch.expiry_date).toLocaleDateString()}</span>
                                                        <small className="d-block text-muted font-mono" style={{ fontSize: '0.72rem' }}>
                                                            Lot: {nextBatch.batch_number}
                                                        </small>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted small">—</span>
                                                )}
                                            </td>
                                            <td>
                                                <span className={`badge me-1 ${med.requires_prescription ? 'hb-badge-rx' : 'hb-badge-otc'}`}>
                                                    {med.requires_prescription ? 'Rx' : 'OTC'}
                                                </span>
                                                <span className={`badge ${med.status === 'active' ? 'bg-success bg-opacity-10 text-success' : 'bg-secondary'}`}>
                                                    {med.status}
                                                </span>
                                            </td>
                                            <td className="text-end text-nowrap">
                                                <button
                                                    onClick={() => openBatchModal(med)}
                                                    className="btn btn-sm btn-outline-success me-1"
                                                    title="Receive New Batch"
                                                >
                                                    <i className="bi bi-box-arrow-in-down"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(med)}
                                                    className="btn btn-sm btn-outline-primary me-1"
                                                    title="Edit Medicine"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(med.id)}
                                                    className="btn btn-sm btn-outline-danger"
                                                    title="Delete Medicine"
                                                >
                                                    <i className="bi bi-trash"></i>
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

            {/* Add / Edit Medicine Modal */}
            {showMedModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">
                                    {editingMedicine ? `Edit ${editingMedicine.name}` : 'Add New Medicine'}
                                </h5>
                                <button type="button" className="btn-close" onClick={closeMedModal}></button>
                            </div>
                            <form onSubmit={handleMedSubmit}>
                                <div className="modal-body">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Medicine Name *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Generic Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.generic_name}
                                                onChange={(e) => setFormData({ ...formData, generic_name: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">SKU (auto if blank)</label>
                                            <input
                                                type="text"
                                                className="form-control font-mono"
                                                placeholder="HB-MED-0001"
                                                value={formData.sku}
                                                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Barcode (EAN / UPC)</label>
                                            <div className="input-group">
                                                <input
                                                    type="text"
                                                    className="form-control font-mono"
                                                    value={formData.barcode}
                                                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    onClick={() => setShowCameraScanner(true)}
                                                    title="Scan Barcode with Camera"
                                                >
                                                    <i className="bi bi-camera"></i>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Category *</label>
                                            <select
                                                className="form-select"
                                                value={formData.category_id}
                                                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                                required
                                            >
                                                <option value="">Select Category</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Dosage Form</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Tablet, Capsule, Syrup..."
                                                value={formData.dosage_form}
                                                onChange={(e) => setFormData({ ...formData, dosage_form: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Strength</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="500mg, 100ml..."
                                                value={formData.strength}
                                                onChange={(e) => setFormData({ ...formData, strength: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Dispense Unit</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="pack, bottle, strip"
                                                value={formData.unit}
                                                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Selling Price (₦) *</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="form-control font-mono"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Cost Price (₦)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                className="form-control font-mono"
                                                value={formData.cost_price}
                                                onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Reorder Level *</label>
                                            <input
                                                type="number"
                                                min="0"
                                                className="form-control font-mono"
                                                value={formData.reorder_level}
                                                onChange={(e) => setFormData({ ...formData, reorder_level: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Manufacturer</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.manufacturer}
                                                onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Status</label>
                                            <select
                                                className="form-select"
                                                value={formData.status}
                                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                            </select>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label fw-semibold small">Description</label>
                                            <textarea
                                                rows="2"
                                                className="form-control"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            />
                                        </div>
                                        <div className="col-12">
                                            <div className="form-check">
                                                <input
                                                    type="checkbox"
                                                    id="rxReqCheck"
                                                    className="form-check-input"
                                                    checked={formData.requires_prescription}
                                                    onChange={(e) => setFormData({ ...formData, requires_prescription: e.target.checked })}
                                                />
                                                <label htmlFor="rxReqCheck" className="form-check-label fw-semibold small">
                                                    Requires Pharmacist Prescription Verification (Rx)
                                                </label>
                                            </div>
                                        </div>

                                        {!editingMedicine && (
                                            <div className="col-12 pt-2 border-top">
                                                <div className="small fw-bold text-success mb-2">
                                                    Optional Initial Batch Stock
                                                </div>
                                                <div className="row g-2">
                                                    <div className="col-md-4">
                                                        <label className="form-label small">Initial Qty</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            className="form-control font-mono"
                                                            value={formData.stock_quantity}
                                                            onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <label className="form-label small">Batch / Lot #</label>
                                                        <input
                                                            type="text"
                                                            className="form-control font-mono"
                                                            placeholder="LOT-2026A"
                                                            value={formData.initial_batch_number}
                                                            onChange={(e) => setFormData({ ...formData, initial_batch_number: e.target.value })}
                                                        />
                                                    </div>
                                                    <div className="col-md-4">
                                                        <label className="form-label small">Expiry Date</label>
                                                        <input
                                                            type="date"
                                                            className="form-control"
                                                            value={formData.initial_expiry_date}
                                                            onChange={(e) => setFormData({ ...formData, initial_expiry_date: e.target.value })}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={closeMedModal}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary fw-semibold">
                                        {editingMedicine ? 'Save Changes' : 'Create Medicine'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Quick Receive Batch Modal */}
            {batchMedicine && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">Receive Batch — {batchMedicine.name}</h5>
                                <button type="button" className="btn-close" onClick={() => setBatchMedicine(null)}></button>
                            </div>
                            <form onSubmit={handleReceiveBatch}>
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
                                            <label className="form-label fw-semibold small">Unit Cost (₦)</label>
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
                                    <div>
                                        <label className="form-label fw-semibold small">Notes</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Supplier invoice or delivery ref"
                                            value={batchForm.notes}
                                            onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-outline-secondary" onClick={() => setBatchMedicine(null)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary fw-semibold">
                                        Add Batch to Stock
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Category Manager Modal */}
            {showCatModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog modal-lg modal-dialog-scrollable">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h5 className="modal-title fw-bold">Manage Categories</h5>
                                <button type="button" className="btn-close" onClick={() => setShowCatModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <form onSubmit={handleSaveCategory} className="row g-2 mb-4 pb-3 border-bottom">
                                    <div className="col-md-4">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Category name *"
                                            value={catForm.name}
                                            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="col-md-5">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Description"
                                            value={catForm.description}
                                            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-md-3 d-flex gap-1">
                                        <button type="submit" className="btn btn-primary flex-grow-1 fw-semibold">
                                            {catForm.id ? 'Update' : 'Add'}
                                        </button>
                                        {catForm.id && (
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary"
                                                onClick={() => setCatForm({ id: null, name: '', description: '' })}
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>
                                </form>

                                <div className="table-responsive">
                                    <table className="table table-sm align-middle mb-0">
                                        <thead>
                                            <tr className="text-muted small">
                                                <th>Name</th>
                                                <th>Description</th>
                                                <th className="text-end">SKUs</th>
                                                <th className="text-end">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {categories.map((cat) => (
                                                <tr key={cat.id}>
                                                    <td className="fw-semibold">{cat.name}</td>
                                                    <td className="text-muted small">{cat.description || '—'}</td>
                                                    <td className="text-end font-mono">{cat.medicines_count ?? 0}</td>
                                                    <td className="text-end">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary me-1"
                                                            onClick={() => setCatForm({ id: cat.id, name: cat.name, description: cat.description || '' })}
                                                        >
                                                            <i className="bi bi-pencil"></i>
                                                        </button>
                                                        <button
                                                            className="btn btn-sm btn-outline-danger"
                                                            onClick={() => handleDeleteCategory(cat.id)}
                                                        >
                                                            <i className="bi bi-trash"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <CameraScannerModal
                show={showCameraScanner}
                onClose={() => setShowCameraScanner(false)}
                title="Scan Medicine Barcode"
                onScan={(decoded) => {
                    const parsed = parseBarcodeInput(decoded);
                    const eanOrRaw = parsed.gtin
                        ? (parsed.gtin.startsWith('0') && parsed.gtin.length === 14 ? parsed.gtin.slice(1) : parsed.gtin)
                        : parsed.raw;
                    setFormData((prev) => ({
                        ...prev,
                        barcode: eanOrRaw,
                        initial_batch_number: prev.initial_batch_number || parsed.batchNumber || '',
                        initial_expiry_date: prev.initial_expiry_date || parsed.expiryDate || '',
                    }));
                }}
            />
        </div>
    );
};

export default AdminMedicines;

import { useState, useEffect } from 'react';
import { medicineService } from '../../services/medicineService';

const AdminMedicines = () => {
    const [medicines, setMedicines] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingMedicine, setEditingMedicine] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category_id: '',
        requires_prescription: false,
    });

    useEffect(() => {
        fetchMedicines();
        fetchCategories();
    }, []);

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const data = await medicineService.getAll();
            setMedicines(data.data || []);
        } catch (error) {
            console.error('Error fetching medicines:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await medicineService.getCategories();
            setCategories(data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingMedicine) {
                await medicineService.update(editingMedicine.id, formData);
                alert('Medicine updated successfully!');
            } else {
                await medicineService.create(formData);
                alert('Medicine added successfully!');
            }
            handleCloseModal();
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save medicine');
        }
    };

    const handleEdit = (medicine) => {
        setEditingMedicine(medicine);
        setFormData({
            name: medicine.name,
            description: medicine.description || '',
            price: medicine.price,
            stock: medicine.stock,
            category_id: medicine.category_id,
            requires_prescription: medicine.requires_prescription,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this medicine?')) return;

        try {
            await medicineService.delete(id);
            alert('Medicine deleted successfully!');
            fetchMedicines();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to delete medicine');
        }
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingMedicine(null);
        setFormData({
            name: '',
            description: '',
            price: '',
            stock: '',
            category_id: '',
            requires_prescription: false,
        });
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
        <div className="admin-medicines p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold mb-0">Medicine Management</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="btn btn-primary"
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Add Medicine
                </button>
            </div>

            {/* Medicines Table */}
            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                <div className="card-body p-4">
                    {medicines.length === 0 ? (
                        <div className="text-center py-5">
                            <i className="bi bi-capsule text-muted" style={{ fontSize: '4rem' }}></i>
                            <h4 className="fw-bold mt-3">No Medicines Yet</h4>
                            <p className="text-muted">Add your first medicine to get started</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Name</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Stock</th>
                                        <th>Prescription</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {medicines.map((medicine) => (
                                        <tr key={medicine.id}>
                                            <td>{medicine.id}</td>
                                            <td className="fw-semibold">{medicine.name}</td>
                                            <td>{medicine.category?.name || 'N/A'}</td>
                                            <td>₦{parseFloat(medicine.price).toFixed(2)}</td>
                                            <td>
                                                <span className={`badge ${medicine.stock > 10 ? 'bg-success' : medicine.stock > 0 ? 'bg-warning' : 'bg-danger'}`}>
                                                    {medicine.stock} units
                                                </span>
                                            </td>
                                            <td>
                                                {medicine.requires_prescription ? (
                                                    <span className="badge bg-warning text-dark">Required</span>
                                                ) : (
                                                    <span className="badge bg-secondary">Not Required</span>
                                                )}
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => handleEdit(medicine)}
                                                    className="btn btn-sm btn-outline-primary me-2"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(medicine.id)}
                                                    className="btn btn-sm btn-outline-danger"
                                                >
                                                    <i className="bi bi-trash"></i>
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

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '15px' }}>
                            <div className="modal-header border-0">
                                <h5 className="modal-title fw-bold">
                                    {editingMedicine ? 'Edit Medicine' : 'Add New Medicine'}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={handleCloseModal}
                                ></button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Medicine Name *</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Category *</label>
                                            <select
                                                className="form-select"
                                                value={formData.category_id}
                                                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                                required
                                            >
                                                <option value="">Select category...</option>
                                                {categories.map((cat) => (
                                                    <option key={cat.id} value={cat.id}>
                                                        {cat.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Price (₦) *</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className="form-control"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Stock Quantity *</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                value={formData.stock}
                                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="col-12">
                                            <label className="form-label fw-semibold">Description</label>
                                            <textarea
                                                className="form-control"
                                                rows="3"
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="Enter medicine description..."
                                            />
                                        </div>

                                        <div className="col-12">
                                            <div className="form-check">
                                                <input
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    id="requiresPrescription"
                                                    checked={formData.requires_prescription}
                                                    onChange={(e) => setFormData({ ...formData, requires_prescription: e.target.checked })}
                                                />
                                                <label className="form-check-label" htmlFor="requiresPrescription">
                                                    Requires Prescription
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer border-0">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={handleCloseModal}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        <i className="bi bi-check-circle me-2"></i>
                                        {editingMedicine ? 'Update Medicine' : 'Add Medicine'}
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

export default AdminMedicines;

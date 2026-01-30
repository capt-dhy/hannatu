import { useState, useEffect } from 'react';
import { medicineService, categoryService } from '../services/medicineService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const MedicineList = () => {
    const [medicines, setMedicines] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();

    useEffect(() => {
        fetchCategories();
        fetchMedicines(); // Initial load
    }, []);

    useEffect(() => {
        fetchMedicines();
    }, [search, selectedCategory, currentPage]);

    const fetchCategories = async () => {
        try {
            const data = await categoryService.getAll();
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchMedicines = async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                search,
                category_id: selectedCategory,
            };
            console.log('🔍 Fetching medicines with params:', params);
            const data = await medicineService.getAll(params);
            console.log('📦 Raw API response:', data);
            console.log('💊 Medicines array:', data.data);
            console.log('📊 Array length:', data.data?.length);
            setMedicines(data.data || []);
            setTotalPages(data.last_page || 1);
            console.log('✅ State updated - medicines count:', data.data?.length || 0);
        } catch (error) {
            console.error('❌ Error fetching medicines:', error);
            console.error('Error details:', error.response);
        } finally {
            setLoading(false);
            console.log('⏹️ Loading set to false');
        }
    };

    const handleAddToCart = async (medicineId) => {
        if (!isAuthenticated) {
            alert('Please login to add items to cart');
            return;
        }

        try {
            await addToCart(medicineId, 1);
            // Show success toast
            const toast = document.createElement('div');
            toast.className = 'toast show position-fixed bottom-0 end-0 m-3';
            toast.innerHTML = `
        <div class="toast-body bg-success text-white rounded">
          <i class="bi bi-check-circle me-2"></i>Added to cart successfully!
        </div>
      `;
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to add to cart');
        }
    };

    console.log('🎨 Rendering MedicineList - Loading:', loading, 'Medicines count:', medicines.length);

    return (
        <div className="medicine-list-page bg-light min-vh-100">
            <div className="container py-5">
                {/* Header */}
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-3">
                        <i className="bi bi-capsule text-primary me-3"></i>
                        Browse Medicines
                    </h1>
                    <p className="lead text-muted">Find the medicines you need</p>
                </div>

                {/* Filters */}
                <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                    <div className="card-body p-4">
                        <div className="row g-3">
                            <div className="col-md-8">
                                <div className="input-group input-group-lg">
                                    <span className="input-group-text bg-white border-end-0">
                                        <i className="bi bi-search"></i>
                                    </span>
                                    <input
                                        type="text"
                                        className="form-control border-start-0"
                                        placeholder="Search medicines by name or generic name..."
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>
                            </div>
                            <div className="col-md-4">
                                <select
                                    className="form-select form-select-lg"
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                >
                                    <option value="">All Categories</option>
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p className="mt-3 text-muted">Loading medicines...</p>
                    </div>
                ) : (
                    <>
                        {/* Medicines Grid */}
                        <div className="row g-4 mb-4">
                            {medicines.map((medicine) => (
                                <div key={medicine.id} className="col-md-6 col-lg-4">
                                    <div className="card h-100 border-0 shadow-sm hover-lift" style={{ borderRadius: '15px', overflow: 'hidden' }}>
                                        {/* Medicine Image */}
                                        <div className="position-relative" style={{
                                            height: '200px',
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        }}>
                                            {medicine.image_url ? (
                                                <img src={medicine.image_url} alt={medicine.name} className="w-100 h-100 object-fit-cover" />
                                            ) : (
                                                <div className="d-flex align-items-center justify-content-center h-100">
                                                    <i className="bi bi-capsule text-white" style={{ fontSize: '4rem' }}></i>
                                                </div>
                                            )}
                                            {medicine.requires_prescription && (
                                                <span className="position-absolute top-0 end-0 m-2 badge bg-warning text-dark">
                                                    <i className="bi bi-file-medical me-1"></i>Rx Required
                                                </span>
                                            )}
                                        </div>

                                        {/* Medicine Info */}
                                        <div className="card-body p-4">
                                            <h5 className="card-title fw-bold mb-2">{medicine.name}</h5>
                                            {medicine.generic_name && (
                                                <p className="text-muted small mb-2">
                                                    <i className="bi bi-info-circle me-1"></i>
                                                    {medicine.generic_name}
                                                </p>
                                            )}
                                            <p className="card-text text-muted small mb-3" style={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden',
                                            }}>
                                                {medicine.description}
                                            </p>

                                            {/* Category Badge */}
                                            {medicine.category && (
                                                <span className="badge bg-primary bg-opacity-10 text-primary mb-3">
                                                    {medicine.category.name}
                                                </span>
                                            )}

                                            {/* Price and Stock */}
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <div>
                                                    <div className="h4 mb-0 text-primary fw-bold">
                                                        ₦{parseFloat(medicine.price).toFixed(2)}
                                                    </div>
                                                </div>
                                                <div className="text-end">
                                                    <small className="text-muted d-block">
                                                        <i className="bi bi-box-seam me-1"></i>
                                                        Stock: {medicine.stock_quantity}
                                                    </small>
                                                </div>
                                            </div>

                                            {/* Add to Cart Button */}
                                            <button
                                                onClick={() => handleAddToCart(medicine.id)}
                                                className="btn btn-primary w-100 fw-semibold"
                                                disabled={medicine.stock_quantity === 0}
                                                style={{ borderRadius: '10px' }}
                                            >
                                                {medicine.stock_quantity === 0 ? (
                                                    <>
                                                        <i className="bi bi-x-circle me-2"></i>Out of Stock
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-cart-plus me-2"></i>Add to Cart
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* No Results */}
                        {medicines.length === 0 && (
                            <div className="text-center py-5">
                                <i className="bi bi-search text-muted" style={{ fontSize: '4rem' }}></i>
                                <h4 className="mt-3 text-muted">No medicines found</h4>
                                <p className="text-muted">Try adjusting your search or filters</p>
                            </div>
                        )}

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <nav>
                                <ul className="pagination justify-content-center">
                                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        >
                                            <i className="bi bi-chevron-left"></i> Previous
                                        </button>
                                    </li>

                                    {[...Array(totalPages)].map((_, idx) => (
                                        <li key={idx} className={`page-item ${currentPage === idx + 1 ? 'active' : ''}`}>
                                            <button className="page-link" onClick={() => setCurrentPage(idx + 1)}>
                                                {idx + 1}
                                            </button>
                                        </li>
                                    ))}

                                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        >
                                            Next <i className="bi bi-chevron-right"></i>
                                        </button>
                                    </li>
                                </ul>
                            </nav>
                        )}
                    </>
                )}
            </div>

            <style>{`
        .hover-lift {
          transition: all 0.3s ease;
        }
        
        .hover-lift:hover {
          transform: translateY(-10px);
          box-shadow: 0 1rem 3rem rgba(0,0,0,.175) !important;
        }
      `}</style>
        </div>
    );
};

export default MedicineList;

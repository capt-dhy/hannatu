import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { medicineService, categoryService } from '../services/medicineService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './MedicineList.css';

const formatPrice = (value) => `₦${Number(value || 0).toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MedicineList = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [medicines, setMedicines] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState(() => searchParams.get('search') || '');
    const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || '');
    const [rxFilter, setRxFilter] = useState('');
    const [sortBy, setSortBy] = useState('relevance');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalResults, setTotalResults] = useState(0);
    const [toastMessage, setToastMessage] = useState('');
    const { addToCart } = useCart();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        categoryService.getAll()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    useEffect(() => {
        const urlSearch = searchParams.get('search') || '';
        const urlCategory = searchParams.get('category') || '';
        setSearch((current) => current === urlSearch ? current : urlSearch);
        setSelectedCategory((current) => current === urlCategory ? current : urlCategory);
    }, [searchParams]);

    const fetchMedicines = useCallback(async () => {
        try {
            setLoading(true);
            setError('');
            const params = { page: currentPage };
            if (search.trim()) params.search = search.trim();
            if (selectedCategory) params.category_id = selectedCategory;
            if (rxFilter !== '') params.requires_prescription = rxFilter;

            const data = await medicineService.getAll(params);
            setMedicines(data.data || []);
            setTotalPages(data.last_page || 1);
            setTotalResults(data.total ?? data.data?.length ?? 0);
        } catch (fetchError) {
            setError(fetchError.response?.data?.message || 'We could not load the catalog. Please try again.');
            setMedicines([]);
            setTotalResults(0);
        } finally {
            setLoading(false);
        }
    }, [currentPage, search, selectedCategory, rxFilter]);

    useEffect(() => {
        fetchMedicines();
    }, [fetchMedicines]);

    const updateFilters = (nextSearch, nextCategory) => {
        const next = {};
        if (nextSearch.trim()) next.search = nextSearch.trim();
        if (nextCategory) next.category = nextCategory;
        setSearchParams(next, { replace: true });
    };

    const chooseCategory = (categoryId) => {
        setSelectedCategory(categoryId);
        setCurrentPage(1);
        updateFilters(search, categoryId);
    };

    const handleAddToCart = async (medicine) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await addToCart(medicine.id, 1);
            setToastMessage(`${medicine.name} added to your cart`);
        } catch (addError) {
            setToastMessage(addError.response?.data?.message || 'Could not add this medicine to your cart');
        }
        window.setTimeout(() => setToastMessage(''), 2800);
    };

    const sortedMedicines = useMemo(() => {
        const sorted = [...medicines];
        if (sortBy === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
        if (sortBy === 'price-low') sorted.sort((a, b) => Number(a.price) - Number(b.price));
        if (sortBy === 'price-high') sorted.sort((a, b) => Number(b.price) - Number(a.price));
        return sorted;
    }, [medicines, sortBy]);

    const resetFilters = () => {
        setSearch('');
        setSelectedCategory('');
        setRxFilter('');
        setSortBy('relevance');
        setCurrentPage(1);
        setSearchParams({}, { replace: true });
    };

    return (
        <main className="medicine-page">
            <section className="medicine-intro">
                <div className="container medicine-intro-inner">
                    <div>
                        <div className="medicine-breadcrumb"><span>Hijirah Pharmacy</span><i className="bi bi-chevron-right"></i><strong>Medicines</strong></div>
                        <span className="medicine-eyebrow"><i className="bi bi-patch-check-fill"></i> Carefully sourced · Pharmacist supported</span>
                        <h1>Find the care you need.</h1>
                        <p>Shop trusted medicines and health essentials, with stock information updated from our pharmacy.</p>
                    </div>
                    <div className="medicine-intro-mark" aria-hidden="true"><i className="bi bi-capsule-pill"></i><span>H</span></div>
                </div>
            </section>

            <div className="container medicine-catalog">
                <section className="medicine-filter-panel" aria-label="Search and filter medicines">
                    <form className="medicine-search" onSubmit={(event) => { event.preventDefault(); updateFilters(search, selectedCategory); setCurrentPage(1); }}>
                        <i className="bi bi-search"></i>
                        <input type="search" aria-label="Search medicines" placeholder="Search by medicine, ingredient, or SKU" value={search} onChange={(event) => { const value = event.target.value; setSearch(value); setCurrentPage(1); updateFilters(value, selectedCategory); }} />
                        {search && <button type="button" className="medicine-clear-search" onClick={() => { setSearch(''); setCurrentPage(1); updateFilters('', selectedCategory); }} aria-label="Clear search"><i className="bi bi-x-circle-fill"></i></button>}
                        <button className="medicine-search-submit" type="submit">Search</button>
                    </form>
                    <div className="medicine-filter-controls">
                        <label className="medicine-select-wrap"><i className="bi bi-grid"></i><select aria-label="Filter by category" value={selectedCategory} onChange={(event) => chooseCategory(event.target.value)}><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><i className="bi bi-chevron-down"></i></label>
                        <label className="medicine-select-wrap"><i className="bi bi-prescription2"></i><select aria-label="Filter by prescription type" value={rxFilter} onChange={(event) => { setRxFilter(event.target.value); setCurrentPage(1); }}><option value="">All medicine types</option><option value="0">Over the counter</option><option value="1">Prescription required</option></select><i className="bi bi-chevron-down"></i></label>
                    </div>
                </section>

                {categories.length > 0 && <nav className="medicine-category-pills" aria-label="Quick category filter">
                    <button type="button" className={!selectedCategory ? 'active' : ''} onClick={() => chooseCategory('')}>All medicines</button>
                    {categories.slice(0, 8).map((category) => <button type="button" className={String(selectedCategory) === String(category.id) ? 'active' : ''} key={category.id} onClick={() => chooseCategory(String(category.id))}>{category.name}</button>)}
                </nav>}

                <div className="medicine-results-heading">
                    <div><span className="medicine-section-kicker">The Hijirah collection</span><h2>{selectedCategory ? categories.find((category) => String(category.id) === String(selectedCategory))?.name || 'Filtered medicines' : 'Shop medicines'}</h2></div>
                    <div className="medicine-results-tools"><span>{loading ? 'Updating catalog…' : `${totalResults} ${totalResults === 1 ? 'item' : 'items'}`}</span><label><span>Sort by</span><select aria-label="Sort medicines" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="relevance">Recommended</option><option value="name">Name A–Z</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><i className="bi bi-chevron-down"></i></label></div>
                </div>

                {error && !loading && <div className="medicine-error"><i className="bi bi-cloud-slash"></i><div><strong>Catalog unavailable</strong><span>{error}</span></div><button type="button" onClick={fetchMedicines}>Try again</button></div>}

                {loading ? <div className="medicine-grid" aria-label="Loading medicines">{Array.from({ length: 6 }, (_, index) => <div className="medicine-skeleton" key={index}><div></div><span></span><span></span><span></span></div>)}</div> : !error && sortedMedicines.length > 0 ? (
                    <div className="medicine-grid">
                        {sortedMedicines.map((medicine) => {
                            const stock = Number(medicine.stock_quantity ?? 0);
                            const reorder = Number(medicine.reorder_level ?? 20);
                            const isLow = stock > 0 && stock <= reorder;
                            return <article className="medicine-product-card" key={medicine.id}>
                                <div className="medicine-product-visual">
                                    {medicine.image_url ? <img src={medicine.image_url} alt={medicine.name} loading="lazy" /> : <div className="medicine-product-placeholder"><span className="medicine-placeholder-glow"></span><i className="bi bi-capsule-pill"></i>{(medicine.dosage_form || medicine.strength) && <small>{[medicine.dosage_form, medicine.strength].filter(Boolean).join(' · ')}</small>}</div>}
                                    <span className={`medicine-product-rx ${medicine.requires_prescription ? 'rx-required' : 'rx-otc'}`}><i className={`bi ${medicine.requires_prescription ? 'bi-file-medical' : 'bi-check-circle'}`}></i>{medicine.requires_prescription ? 'Prescription' : 'OTC'}</span>
                                    {medicine.sku && <span className="medicine-product-sku">{medicine.sku}</span>}
                                </div>
                                <div className="medicine-product-content">
                                    <div className="medicine-product-category">{medicine.category?.name || 'Pharmacy essential'}</div>
                                    <h3>{medicine.name}</h3>
                                    <p className="medicine-product-generic">{[medicine.generic_name, medicine.strength, medicine.dosage_form].filter(Boolean).join(' · ') || medicine.manufacturer || 'Quality checked by our pharmacy team'}</p>
                                    {medicine.description && <p className="medicine-product-description">{medicine.description}</p>}
                                    <div className="medicine-product-stock-row"><span className={`medicine-stock-indicator ${stock === 0 ? 'stock-none' : isLow ? 'stock-low' : 'stock-good'}`}><i className="bi bi-circle-fill"></i>{stock === 0 ? 'Out of stock' : isLow ? `Low stock · ${stock} left` : 'In stock'}</span><span className="medicine-unit">per {medicine.unit || 'pack'}</span></div>
                                    <div className="medicine-product-footer"><strong>{formatPrice(medicine.price)}</strong><button type="button" onClick={() => handleAddToCart(medicine)} disabled={stock === 0} aria-label={`Add ${medicine.name} to cart`}><i className="bi bi-bag-plus"></i><span>{stock === 0 ? 'Unavailable' : 'Add to cart'}</span></button></div>
                                </div>
                            </article>;
                        })}
                    </div>
                ) : !error ? (
                    <div className="medicine-empty-state"><span className="medicine-empty-icon"><i className="bi bi-search"></i></span><span className="medicine-section-kicker">No matches this time</span><h3>We couldn’t find that medicine.</h3><p>Try another name, ingredient, or category to explore the catalog.</p><button type="button" onClick={resetFilters}>Clear filters</button></div>
                ) : null}

                {!loading && totalPages > 1 && <nav className="medicine-pagination" aria-label="Medicine pages"><button type="button" disabled={currentPage === 1} onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}><i className="bi bi-arrow-left"></i>Previous</button><div>{Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => <button type="button" aria-current={currentPage === page ? 'page' : undefined} className={currentPage === page ? 'active' : ''} key={page} onClick={() => setCurrentPage(page)}>{page}</button>)}</div><button type="button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}>Next<i className="bi bi-arrow-right"></i></button></nav>}
            </div>

            {toastMessage && <div className="medicine-toast" role="status"><i className="bi bi-check-circle-fill"></i>{toastMessage}</div>}
        </main>
    );
};

export default MedicineList;

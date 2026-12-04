import { useState, useEffect, useCallback, useRef } from 'react';
import { inventoryService } from '../../services/inventoryService';
import { categoryService } from '../../services/medicineService';
import { parseBarcodeInput, matchMedicineByScan } from '../../utils/barcodeParser';
import CameraScannerModal from '../../components/common/CameraScannerModal';

const formatCurrency = (val) =>
    `₦${Number(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const AdminPOS = () => {
    const [query, setQuery] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [cart, setCart] = useState([]);
    const [customerName, setCustomerName] = useState('Walk-in Customer');
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [discount, setDiscount] = useState('0');
    const [amountTendered, setAmountTendered] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [receiptOrder, setReceiptOrder] = useState(null);
    const [showCameraScanner, setShowCameraScanner] = useState(false);

    const searchInputRef = useRef(null);

    useEffect(() => {
        categoryService.getAll()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
    }, []);

    const fetchCatalog = useCallback(async () => {
        try {
            setLoading(true);
            const parsed = parseBarcodeInput(query);
            const searchTerm = parsed.isGs1 && parsed.codes[0] ? parsed.codes[0] : query.trim();
            const data = await inventoryService.posLookup({
                q: searchTerm || undefined,
                category_id: categoryId || undefined,
            });
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('POS lookup error:', error);
        } finally {
            setLoading(false);
        }
    }, [query, categoryId]);

    useEffect(() => {
        fetchCatalog();
    }, [fetchCatalog]);

    const addToCart = (med) => {
        if (Number(med.stock_quantity) <= 0) {
            alert(`${med.name} is out of stock.`);
            return;
        }

        setCart((prev) => {
            const existing = prev.find((item) => item.medicine.id === med.id);
            if (existing) {
                if (existing.quantity >= Number(med.stock_quantity)) {
                    alert(`Only ${med.stock_quantity} non-expired units available.`);
                    return prev;
                }
                return prev.map((item) =>
                    item.medicine.id === med.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, { medicine: med, quantity: 1 }];
        });
    };

    const processScan = async (rawValue) => {
        const raw = String(rawValue || '').trim();
        if (!raw) return;

        const parsed = parseBarcodeInput(raw);
        let exactMatch = matchMedicineByScan(products, parsed);

        if (!exactMatch && parsed.codes[0]) {
            try {
                const lookupRes = await inventoryService.posLookup({ q: parsed.codes[0] });
                exactMatch = matchMedicineByScan(Array.isArray(lookupRes) ? lookupRes : [], parsed);
            } catch {
                // fallback to current list
            }
        }

        if (exactMatch) {
            addToCart(exactMatch);
            setQuery('');
            searchInputRef.current?.focus();
            return true;
        }
        return false;
    };

    const handleScannerEnter = async (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const matched = await processScan(query);
        if (!matched && products.length === 1) {
            addToCart(products[0]);
            setQuery('');
            searchInputRef.current?.focus();
        }
    };

    const updateQty = (medId, delta) => {
        setCart((prev) =>
            prev
                .map((item) => {
                    if (item.medicine.id !== medId) return item;
                    const nextQty = item.quantity + delta;
                    if (nextQty > Number(item.medicine.stock_quantity)) {
                        alert(`Only ${item.medicine.stock_quantity} units available.`);
                        return item;
                    }
                    return { ...item, quantity: nextQty };
                })
                .filter((item) => item.quantity > 0)
        );
    };

    const subtotal = cart.reduce((sum, item) => sum + Number(item.medicine.price) * item.quantity, 0);
    const discountNum = Math.max(0, Number(discount || 0));
    const total = Math.max(0, subtotal - discountNum);
    const tenderedNum = amountTendered !== '' ? Number(amountTendered) : total;
    const changeDue = paymentMethod === 'cash' ? Math.max(0, tenderedNum - total) : 0;

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        if (paymentMethod === 'cash' && tenderedNum < total) {
            alert('Cash tendered is less than the total due.');
            return;
        }

        try {
            setSubmitting(true);
            const res = await inventoryService.posCheckout({
                items: cart.map((item) => ({
                    medicine_id: item.medicine.id,
                    quantity: item.quantity,
                })),
                customer_name: customerName.trim() || 'Walk-in Customer',
                payment_method: paymentMethod,
                discount_amount: discountNum,
                amount_tendered: paymentMethod === 'cash' ? tenderedNum : total,
            });

            setReceiptOrder(res.order);
            setCart([]);
            setDiscount('0');
            setAmountTendered('');
            setCustomerName('Walk-in Customer');
            fetchCatalog();
        } catch (error) {
            alert(error.response?.data?.message || 'POS checkout failed');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="admin-pos">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                    <h3 className="fw-bold mb-0">Counter Point of Sale (POS)</h3>
                    <small className="text-muted">
                        Scan barcode or search SKU/name · Automatically dispenses FEFO (earliest-expiring lot)
                    </small>
                </div>
            </div>

            <div className="row g-4">
                {/* Left: Scanner Search & Product Grid */}
                <div className="col-lg-7">
                    <div className="hb-card p-3 mb-3">
                        <div className="input-group input-group-lg mb-3">
                            <span className="input-group-text bg-white border-end-0 text-success">
                                <i className="bi bi-upc-scan"></i>
                            </span>
                            <input
                                ref={searchInputRef}
                                type="text"
                                className="form-control border-start-0"
                                placeholder="Scan barcode or type SKU / medicine name, then press Enter..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={handleScannerEnter}
                                autoFocus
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

                        <div className="d-flex flex-wrap gap-2">
                            <button
                                className={`btn btn-sm rounded-pill ${categoryId === '' ? 'btn-primary' : 'btn-outline-secondary'}`}
                                onClick={() => setCategoryId('')}
                            >
                                All
                            </button>
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    className={`btn btn-sm rounded-pill ${String(categoryId) === String(cat.id) ? 'btn-primary' : 'btn-outline-secondary'}`}
                                    onClick={() => setCategoryId(String(cat.id))}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : (
                        <div className="row g-3">
                            {products.map((med) => {
                                const out = Number(med.stock_quantity) <= 0;
                                return (
                                    <div key={med.id} className="col-md-6">
                                        <button
                                            type="button"
                                            disabled={out}
                                            onClick={() => addToCart(med)}
                                            className={`w-100 text-start hb-card hb-card-hover p-3 border ${out ? 'opacity-50' : ''}`}
                                        >
                                            <div className="d-flex justify-content-between align-items-start mb-1">
                                                <span className="font-mono small text-muted">{med.sku}</span>
                                                <span className={`badge ${out ? 'bg-danger' : 'bg-success bg-opacity-10 text-success'}`}>
                                                    {out ? 'Out' : `${med.stock_quantity} left`}
                                                </span>
                                            </div>
                                            <div className="fw-bold text-dark">{med.name}</div>
                                            <div className="small text-muted mb-2">
                                                {med.generic_name || med.category?.name}
                                                {med.requires_prescription && (
                                                    <span className="badge hb-badge-rx ms-2">Rx</span>
                                                )}
                                            </div>
                                            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                                                <span className="font-mono fw-bold text-success">{formatCurrency(med.price)}</span>
                                                {med.next_batch ? (
                                                    <small className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>
                                                        Lot {med.next_batch.batch_number} · Exp {new Date(med.next_batch.expiry_date).toLocaleDateString()}
                                                    </small>
                                                ) : (
                                                    <small className="text-muted">No active batch</small>
                                                )}
                                            </div>
                                        </button>
                                    </div>
                                );
                            })}
                            {products.length === 0 && (
                                <div className="col-12">
                                    <div className="hb-card p-4 text-center text-muted">
                                        No matching medicines found.
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Right: Active Dispensing Cart & Payment */}
                <div className="col-lg-5">
                    <div className="hb-card p-4 sticky-top" style={{ top: '16px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
                            <h5 className="fw-bold mb-0">
                                <i className="bi bi-bag-check text-success me-2"></i>Dispensing Cart
                            </h5>
                            {cart.length > 0 && (
                                <button className="btn btn-sm btn-link text-danger text-decoration-none p-0" onClick={() => setCart([])}>
                                    Clear
                                </button>
                            )}
                        </div>

                        {cart.length === 0 ? (
                            <div className="text-center py-4 text-muted small">
                                <i className="bi bi-upc fs-1 d-block mb-2"></i>
                                Click a medicine or scan a barcode to add items.
                            </div>
                        ) : (
                            <div className="vstack gap-2 mb-3" style={{ maxHeight: '260px', overflowY: 'auto' }}>
                                {cart.map(({ medicine, quantity }) => (
                                    <div key={medicine.id} className="d-flex justify-content-between align-items-center bg-light p-2 rounded-3">
                                        <div className="min-w-0 pe-2">
                                            <div className="fw-semibold small text-truncate">{medicine.name}</div>
                                            <small className="font-mono text-muted">
                                                {formatCurrency(medicine.price)} × {quantity}
                                                {medicine.next_batch ? ` · ${medicine.next_batch.batch_number}` : ''}
                                            </small>
                                        </div>
                                        <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                            <button className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => updateQty(medicine.id, -1)}>-</button>
                                            <span className="font-mono fw-bold px-2">{quantity}</span>
                                            <button className="btn btn-sm btn-outline-secondary py-0 px-2" onClick={() => updateQty(medicine.id, 1)}>+</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="vstack gap-2 pt-3 border-top">
                            <div>
                                <label className="form-label small fw-semibold mb-1">Customer / Patient Name</label>
                                <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                />
                            </div>

                            <div className="row g-2">
                                <div className="col-6">
                                    <label className="form-label small fw-semibold mb-1">Payment Method</label>
                                    <select
                                        className="form-select form-select-sm"
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="card">POS Card</option>
                                        <option value="transfer">Bank Transfer</option>
                                    </select>
                                </div>
                                <div className="col-6">
                                    <label className="form-label small fw-semibold mb-1">Discount (₦)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="form-control form-control-sm font-mono"
                                        value={discount}
                                        onChange={(e) => setDiscount(e.target.value)}
                                    />
                                </div>
                            </div>

                            {paymentMethod === 'cash' && (
                                <div>
                                    <label className="form-label small fw-semibold mb-1">Cash Tendered (₦)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="form-control form-control-sm font-mono"
                                        placeholder={total.toFixed(2)}
                                        value={amountTendered}
                                        onChange={(e) => setAmountTendered(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="mt-3 pt-3 border-top vstack gap-1 small">
                            <div className="d-flex justify-content-between">
                                <span className="text-muted">Subtotal</span>
                                <span className="font-mono">{formatCurrency(subtotal)}</span>
                            </div>
                            {discountNum > 0 && (
                                <div className="d-flex justify-content-between text-danger">
                                    <span>Discount</span>
                                    <span className="font-mono">-{formatCurrency(discountNum)}</span>
                                </div>
                            )}
                            <div className="d-flex justify-content-between fs-5 fw-bold pt-1">
                                <span>Total Due</span>
                                <span className="font-mono text-success">{formatCurrency(total)}</span>
                            </div>
                            {paymentMethod === 'cash' && cart.length > 0 && (
                                <div className="d-flex justify-content-between text-muted">
                                    <span>Change Due</span>
                                    <span className="font-mono fw-semibold">{formatCurrency(changeDue)}</span>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="btn btn-primary w-100 py-2 mt-3 fw-bold"
                            disabled={cart.length === 0 || submitting}
                            onClick={handleCheckout}
                        >
                            {submitting ? 'Processing Sale...' : `Complete Sale · ${formatCurrency(total)}`}
                        </button>
                    </div>
                </div>
            </div>

            {/* Printable Receipt Modal */}
            {receiptOrder && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)' }}>
                    <div className="modal-dialog modal-sm">
                        <div className="modal-content border-0 shadow-lg">
                            <div className="modal-header">
                                <h6 className="modal-title fw-bold">Dispensing Receipt</h6>
                                <button type="button" className="btn-close" onClick={() => setReceiptOrder(null)}></button>
                            </div>
                            <div className="modal-body" id="pos-printable-receipt">
                                <div className="text-center border-bottom pb-2 mb-2">
                                    <div className="fw-bold">HIJIRAH PHARMACY &amp; STORE</div>
                                    <small className="text-muted d-block">Official Counter Receipt</small>
                                    <div className="font-mono small mt-1">{receiptOrder.receipt_number}</div>
                                    <small className="text-muted">{new Date(receiptOrder.created_at).toLocaleString()}</small>
                                </div>

                                <div className="small mb-2">
                                    <div><strong>Customer:</strong> {receiptOrder.customer_name}</div>
                                    <div><strong>Pharmacist:</strong> {receiptOrder.cashier?.name || 'Staff'}</div>
                                    <div className="text-capitalize"><strong>Payment:</strong> {receiptOrder.payment_method}</div>
                                </div>

                                <table className="table table-sm small mb-2">
                                    <thead>
                                        <tr>
                                            <th>Item</th>
                                            <th className="text-end">Qty</th>
                                            <th className="text-end">Amt</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {receiptOrder.order_items?.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    {item.medicine?.name}
                                                    {item.batch?.batch_number && (
                                                        <div className="font-mono text-muted" style={{ fontSize: '0.68rem' }}>
                                                            Lot: {item.batch.batch_number}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="text-end font-mono">{item.quantity}</td>
                                                <td className="text-end font-mono">
                                                    {formatCurrency(Number(item.price) * item.quantity)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                <div className="border-top pt-2 small vstack gap-1">
                                    {Number(receiptOrder.discount_amount) > 0 && (
                                        <div className="d-flex justify-content-between">
                                            <span>Discount</span>
                                            <span className="font-mono">-{formatCurrency(receiptOrder.discount_amount)}</span>
                                        </div>
                                    )}
                                    <div className="d-flex justify-content-between fw-bold">
                                        <span>TOTAL</span>
                                        <span className="font-mono">{formatCurrency(receiptOrder.total_amount)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between text-muted">
                                        <span>Tendered</span>
                                        <span className="font-mono">{formatCurrency(receiptOrder.amount_tendered)}</span>
                                    </div>
                                    <div className="d-flex justify-content-between text-muted">
                                        <span>Change</span>
                                        <span className="font-mono">{formatCurrency(receiptOrder.change_due)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setReceiptOrder(null)}>
                                    Close
                                </button>
                                <button type="button" className="btn btn-primary btn-sm fw-semibold" onClick={() => window.print()}>
                                    <i className="bi bi-printer me-1"></i>Print Receipt
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <CameraScannerModal
                show={showCameraScanner}
                onClose={() => setShowCameraScanner(false)}
                title="Scan Medicine into POS Cart"
                keepOpenOnScan
                onScan={async (decoded) => {
                    const ok = await processScan(decoded);
                    if (!ok) {
                        setQuery(decoded);
                        alert(`No medicine matched barcode "${decoded}".`);
                    }
                }}
            />
        </div>
    );
};

export default AdminPOS;

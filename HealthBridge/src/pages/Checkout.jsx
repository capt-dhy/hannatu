import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService, prescriptionService } from '../services/orderService';

const Checkout = () => {
    const navigate = useNavigate();
    const { cartItems, total, clearCart } = useCart();
    const { user } = useAuth();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [prescriptions, setPrescriptions] = useState([]);
    const [selectedPrescription, setSelectedPrescription] = useState('');
    const [uploadingPrescription, setUploadingPrescription] = useState(false);

    const [shippingDetails, setShippingDetails] = useState({
        address: user?.address || '',
        phone: user?.phone || '',
        notes: '',
        payment_method: 'cash_on_delivery',
    });

    const requiresPrescription = cartItems.some(item => item.medicine.requires_prescription);

    useEffect(() => {
        if (cartItems.length === 0) {
            navigate('/cart');
        }
        if (requiresPrescription) {
            fetchPrescriptions();
        }
    }, [cartItems, navigate]);

    const fetchPrescriptions = async () => {
        try {
            const data = await prescriptionService.getAll();
            const prescriptionList = Array.isArray(data) ? data : (data.data || []);
            const verified = prescriptionList.filter(p => p.status === 'verified');
            setPrescriptions(verified);
        } catch (error) {
            console.error('Error fetching prescriptions:', error);
        }
    };

    const handlePrescriptionUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setUploadingPrescription(true);
            await prescriptionService.upload(file);
            alert('Prescription uploaded! Please wait for verification before placing your order.');
            fetchPrescriptions();
        } catch (error) {
            alert('Failed to upload prescription');
        } finally {
            setUploadingPrescription(false);
        }
    };

    const handlePlaceOrder = async () => {
        if (requiresPrescription && !selectedPrescription) {
            alert('Please select a verified prescription or upload a new one');
            return;
        }

        if (!shippingDetails.address || !shippingDetails.phone) {
            alert('Please fill in all shipping details');
            return;
        }

        try {
            setLoading(true);
            const orderData = {
                shipping_address: shippingDetails.address,
                phone: shippingDetails.phone,
                notes: shippingDetails.notes,
                payment_method: shippingDetails.payment_method,
                prescription_id: selectedPrescription || null,
            };

            const order = await orderService.create(orderData);
            clearCart();
            navigate('/order-confirmation', { state: { order } });
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-page bg-light min-vh-100 py-5">
            <div className="container">
                {/* Progress Steps */}
                <div className="mb-5">
                    <div className="d-flex justify-content-center">
                        <div className="d-flex align-items-center gap-3">
                            <div className={`d-flex align-items-center ${step >= 1 ? 'text-primary' : 'text-muted'}`}>
                                <div className={`rounded-circle d-flex align-items-center justify-content-center me-2 ${step >= 1 ? 'bg-primary text-white' : 'bg-light'}`}
                                    style={{ width: '40px', height: '40px' }}>
                                    <i className="bi bi-cart-check"></i>
                                </div>
                                <span className="fw-semibold d-none d-md-inline">Review Order</span>
                            </div>
                            <div className="border-top" style={{ width: '50px' }}></div>
                            <div className={`d-flex align-items-center ${step >= 2 ? 'text-primary' : 'text-muted'}`}>
                                <div className={`rounded-circle d-flex align-items-center justify-content-center me-2 ${step >= 2 ? 'bg-primary text-white' : 'bg-light'}`}
                                    style={{ width: '40px', height: '40px' }}>
                                    <i className="bi bi-truck"></i>
                                </div>
                                <span className="fw-semibold d-none d-md-inline">Shipping</span>
                            </div>
                            <div className="border-top" style={{ width: '50px' }}></div>
                            <div className={`d-flex align-items-center ${step >= 3 ? 'text-primary' : 'text-muted'}`}>
                                <div className={`rounded-circle d-flex align-items-center justify-content-center me-2 ${step >= 3 ? 'bg-primary text-white' : 'bg-light'}`}
                                    style={{ width: '40px', height: '40px' }}>
                                    <i className="bi bi-check-circle"></i>
                                </div>
                                <span className="fw-semibold d-none d-md-inline">Confirm</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row g-4">
                    {/* Main Content */}
                    <div className="col-lg-8">
                        {/* Step 1: Review Order */}
                        {step === 1 && (
                            <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                                <div className="card-body p-4">
                                    <h4 className="fw-bold mb-4">
                                        <i className="bi bi-cart-check text-primary me-2"></i>
                                        Review Your Order
                                    </h4>

                                    {cartItems.map((item) => (
                                        <div key={item.id} className="d-flex align-items-center border-bottom pb-3 mb-3">
                                            <div className="rounded me-3" style={{
                                                width: '60px',
                                                height: '60px',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }}>
                                                <i className="bi bi-capsule text-white fs-4"></i>
                                            </div>
                                            <div className="flex-grow-1">
                                                <h6 className="mb-1">{item.medicine.name}</h6>
                                                <small className="text-muted">
                                                    ₦{parseFloat(item.medicine.price).toFixed(2)} × {item.quantity}
                                                    {item.medicine.requires_prescription && (
                                                        <span className="badge bg-warning text-dark ms-2">Rx Required</span>
                                                    )}
                                                </small>
                                            </div>
                                            <div className="text-end">
                                                <strong className="text-primary">
                                                    ₦{(parseFloat(item.medicine.price) * item.quantity).toFixed(2)}
                                                </strong>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        onClick={() => setStep(2)}
                                        className="btn btn-primary btn-lg w-100 mt-3"
                                        style={{ borderRadius: '10px' }}
                                    >
                                        Continue to Shipping <i className="bi bi-arrow-right ms-2"></i>
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Shipping & Prescription */}
                        {step === 2 && (
                            <>
                                <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                                    <div className="card-body p-4">
                                        <h4 className="fw-bold mb-4">
                                            <i className="bi bi-truck text-primary me-2"></i>
                                            Shipping Details
                                        </h4>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Delivery Address *</label>
                                            <textarea
                                                className="form-control"
                                                rows="3"
                                                value={shippingDetails.address}
                                                onChange={(e) => setShippingDetails({ ...shippingDetails, address: e.target.value })}
                                                placeholder="Enter your full delivery address"
                                                required
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Phone Number *</label>
                                            <input
                                                type="tel"
                                                className="form-control"
                                                value={shippingDetails.phone}
                                                onChange={(e) => setShippingDetails({ ...shippingDetails, phone: e.target.value })}
                                                placeholder="+234 800 000 0000"
                                                required
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Delivery Notes (Optional)</label>
                                            <textarea
                                                className="form-control"
                                                rows="2"
                                                value={shippingDetails.notes}
                                                onChange={(e) => setShippingDetails({ ...shippingDetails, notes: e.target.value })}
                                                placeholder="Any special delivery instructions?"
                                            />
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">Payment Method *</label>
                                            <select
                                                className="form-select"
                                                value={shippingDetails.payment_method}
                                                onChange={(e) => setShippingDetails({ ...shippingDetails, payment_method: e.target.value })}
                                                required
                                            >
                                                <option value="cash_on_delivery">Cash on Delivery</option>
                                                <option value="bank_transfer">Bank Transfer</option>
                                                <option value="card">Card Payment (Coming Soon)</option>
                                            </select>
                                            <small className="text-muted">
                                                <i className="bi bi-info-circle me-1"></i>
                                                Pay when your order is delivered to you
                                            </small>
                                        </div>
                                    </div>
                                </div>

                                {/* Prescription Section */}
                                {requiresPrescription && (
                                    <div className="card border-0 shadow-sm mb-4" style={{ borderRadius: '15px' }}>
                                        <div className="card-body p-4">
                                            <h4 className="fw-bold mb-3">
                                                <i className="bi bi-file-medical text-warning me-2"></i>
                                                Prescription Required
                                            </h4>
                                            <p className="text-muted mb-4">
                                                Your order contains prescription medicines. Please select a verified prescription or upload a new one.
                                            </p>

                                            {prescriptions.length > 0 && (
                                                <div className="mb-4">
                                                    <label className="form-label fw-semibold">Select Verified Prescription</label>
                                                    <select
                                                        className="form-select"
                                                        value={selectedPrescription}
                                                        onChange={(e) => setSelectedPrescription(e.target.value)}
                                                    >
                                                        <option value="">Choose a prescription...</option>
                                                        {prescriptions.map((p) => (
                                                            <option key={p.id} value={p.id}>
                                                                Prescription #{p.id} - Uploaded {new Date(p.uploaded_at).toLocaleDateString()}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}

                                            <div className="border-top pt-3">
                                                <label className="form-label fw-semibold">Or Upload New Prescription</label>
                                                <input
                                                    type="file"
                                                    className="form-control"
                                                    accept=".pdf,.jpg,.jpeg,.png"
                                                    onChange={handlePrescriptionUpload}
                                                    disabled={uploadingPrescription}
                                                />
                                                {uploadingPrescription && (
                                                    <small className="text-muted d-block mt-2">
                                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                                        Uploading...
                                                    </small>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex gap-3">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="btn btn-outline-secondary btn-lg flex-grow-1"
                                        style={{ borderRadius: '10px' }}
                                    >
                                        <i className="bi bi-arrow-left me-2"></i> Back
                                    </button>
                                    <button
                                        onClick={() => setStep(3)}
                                        className="btn btn-primary btn-lg flex-grow-1"
                                        style={{ borderRadius: '10px' }}
                                    >
                                        Review & Place Order <i className="bi bi-arrow-right ms-2"></i>
                                    </button>
                                </div>
                            </>
                        )}

                        {/* Step 3: Confirm */}
                        {step === 3 && (
                            <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                                <div className="card-body p-4">
                                    <h4 className="fw-bold mb-4">
                                        <i className="bi bi-check-circle text-success me-2"></i>
                                        Confirm Your Order
                                    </h4>

                                    <div className="alert alert-info">
                                        <i className="bi bi-info-circle me-2"></i>
                                        Please review all details before placing your order.
                                    </div>

                                    <h6 className="fw-bold mt-4 mb-3">Shipping Address:</h6>
                                    <p className="text-muted">{shippingDetails.address}</p>

                                    <h6 className="fw-bold mt-3 mb-3">Phone:</h6>
                                    <p className="text-muted">{shippingDetails.phone}</p>

                                    <h6 className="fw-bold mt-3 mb-3">Payment Method:</h6>
                                    <p className="text-muted">
                                        {shippingDetails.payment_method === 'cash_on_delivery' && 'Cash on Delivery'}
                                        {shippingDetails.payment_method === 'bank_transfer' && 'Bank Transfer'}
                                        {shippingDetails.payment_method === 'card' && 'Card Payment'}
                                    </p>

                                    {requiresPrescription && selectedPrescription && (
                                        <>
                                            <h6 className="fw-bold mt-3 mb-3">Prescription:</h6>
                                            <p className="text-muted">Prescription #{selectedPrescription}</p>
                                        </>
                                    )}

                                    <div className="d-flex gap-3 mt-4">
                                        <button
                                            onClick={() => setStep(2)}
                                            className="btn btn-outline-secondary btn-lg flex-grow-1"
                                            style={{ borderRadius: '10px' }}
                                        >
                                            <i className="bi bi-arrow-left me-2"></i> Back
                                        </button>
                                        <button
                                            onClick={handlePlaceOrder}
                                            className="btn btn-success btn-lg flex-grow-1"
                                            disabled={loading}
                                            style={{ borderRadius: '10px' }}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Placing Order...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-check-circle me-2"></i>
                                                    Place Order
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Order Summary Sidebar */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm sticky-top" style={{ borderRadius: '15px', top: '100px' }}>
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">Order Summary</h5>

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Subtotal</span>
                                    <span className="fw-semibold">₦{parseFloat(total).toFixed(2)}</span>
                                </div>

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Delivery Fee</span>
                                    <span className="fw-semibold">₦500.00</span>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="h5 fw-bold">Total</span>
                                    <span className="h5 fw-bold text-primary">
                                        ₦{(parseFloat(total) + 500).toFixed(2)}
                                    </span>
                                </div>

                                <div className="alert alert-success py-2 px-3">
                                    <small>
                                        <i className="bi bi-shield-check me-1"></i>
                                        Secure checkout
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;

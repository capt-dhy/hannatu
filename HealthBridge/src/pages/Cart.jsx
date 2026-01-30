import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
    const { cartItems, total, updateQuantity, removeItem, loading } = useCart();
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                        <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="mt-3 text-muted">Loading cart...</p>
                </div>
            </div>
        );
    }

    if (cartItems.length === 0) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
                <div className="text-center p-5">
                    <div className="bg-primary bg-opacity-10 rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
                        style={{ width: '120px', height: '120px' }}>
                        <i className="bi bi-cart-x text-primary" style={{ fontSize: '4rem' }}></i>
                    </div>
                    <h2 className="fw-bold mb-3">Your cart is empty</h2>
                    <p className="text-muted mb-4">Add some medicines to get started</p>
                    <button onClick={() => navigate('/medicines')} className="btn btn-primary btn-lg px-5 rounded-pill">
                        <i className="bi bi-search me-2"></i>Browse Medicines
                    </button>
                </div>
            </div>
        );
    }

    const handleCheckout = () => {
        navigate('/checkout');
    };

    return (
        <div className="cart-page bg-light min-vh-100 py-5">
            <div className="container">
                {/* Header */}
                <div className="mb-4">
                    <h1 className="display-5 fw-bold">
                        <i className="bi bi-cart3 text-primary me-3"></i>
                        Shopping Cart
                    </h1>
                    <p className="text-muted">Review your items before checkout</p>
                </div>

                <div className="row g-4">
                    {/* Cart Items */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm" style={{ borderRadius: '15px' }}>
                            <div className="card-body p-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="cart-item border-bottom pb-4 mb-4">
                                        <div className="row align-items-center">
                                            {/* Image */}
                                            <div className="col-md-2">
                                                <div className="rounded" style={{
                                                    width: '80px',
                                                    height: '80px',
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}>
                                                    {item.medicine.image_url ? (
                                                        <img src={item.medicine.image_url} alt={item.medicine.name}
                                                            className="w-100 h-100 object-fit-cover rounded" />
                                                    ) : (
                                                        <i className="bi bi-capsule text-white fs-2"></i>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Details */}
                                            <div className="col-md-4">
                                                <h6 className="fw-bold mb-1">{item.medicine.name}</h6>
                                                <p className="text-muted small mb-0">
                                                    ₦{parseFloat(item.medicine.price).toFixed(2)} each
                                                </p>
                                            </div>

                                            {/* Quantity Controls */}
                                            <div className="col-md-3">
                                                <div className="input-group" style={{ maxWidth: '140px' }}>
                                                    <button
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                                    >
                                                        <i className="bi bi-dash"></i>
                                                    </button>
                                                    <input
                                                        type="text"
                                                        className="form-control text-center"
                                                        value={item.quantity}
                                                        readOnly
                                                    />
                                                    <button
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                    >
                                                        <i className="bi bi-plus"></i>
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Total */}
                                            <div className="col-md-2 text-end">
                                                <h5 className="fw-bold text-primary mb-0">
                                                    ₦{(parseFloat(item.medicine.price) * item.quantity).toFixed(2)}
                                                </h5>
                                            </div>

                                            {/* Remove Button */}
                                            <div className="col-md-1 text-end">
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="btn btn-outline-danger btn-sm rounded-circle"
                                                    style={{ width: '36px', height: '36px' }}
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm sticky-top" style={{ borderRadius: '15px', top: '100px' }}>
                            <div className="card-body p-4">
                                <h5 className="fw-bold mb-4">
                                    <i className="bi bi-receipt me-2"></i>Order Summary
                                </h5>

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-muted">Subtotal</span>
                                    <span className="fw-semibold">₦{parseFloat(total).toFixed(2)}</span>
                                </div>

                                <div className="d-flex justify-content-between mb-3">
                                    <span className="text-muted">Delivery Fee</span>
                                    <span className="fw-semibold">₦500.00</span>
                                </div>

                                <hr />

                                <div className="d-flex justify-content-between mb-4">
                                    <span className="h5 fw-bold">Total</span>
                                    <span className="h5 fw-bold text-primary">
                                        ₦{(parseFloat(total) + 500).toFixed(2)}
                                    </span>
                                </div>

                                <button
                                    onClick={handleCheckout}
                                    className="btn btn-primary btn-lg w-100 fw-semibold mb-3"
                                    style={{ borderRadius: '10px' }}
                                >
                                    <i className="bi bi-credit-card me-2"></i>
                                    Proceed to Checkout
                                </button>

                                <button
                                    onClick={() => navigate('/medicines')}
                                    className="btn btn-outline-primary w-100"
                                    style={{ borderRadius: '10px' }}
                                >
                                    <i className="bi bi-arrow-left me-2"></i>
                                    Continue Shopping
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;

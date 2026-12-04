import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoryService, medicineService } from '../services/medicineService';
import pharmacistHero from '../assets/hijirah-pharmacist-cutout.png';
import './Home.css';

const categoryIcons = ['bi-heart-pulse', 'bi-capsule', 'bi-droplet', 'bi-bandaid', 'bi-thermometer', 'bi-stars'];

const Home = () => {
    const { isAuthenticated, user } = useAuth();
    const { addToCart } = useCart();
    const [searchTerm, setSearchTerm] = useState('');
    const [categories, setCategories] = useState([]);
    const [featured, setFeatured] = useState([]);
    const [notice, setNotice] = useState('');
    const navigate = useNavigate();
    const isStaff = user?.role === 'pharmacist' || user?.role === 'admin';

    useEffect(() => {
        categoryService.getAll()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]));
        medicineService.getAll({ page: 1 })
            .then((data) => setFeatured((data.data || []).slice(0, 4)))
            .catch(() => setFeatured([]));
    }, []);

    const handleSearch = (event) => {
        event.preventDefault();
        const query = searchTerm.trim();
        navigate(query ? `/medicines?search=${encodeURIComponent(query)}` : '/medicines');
    };

    const handleAddToCart = async (medicine) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        try {
            await addToCart(medicine.id, 1);
            setNotice(`${medicine.name} added to your cart`);
            window.setTimeout(() => setNotice(''), 2600);
        } catch (error) {
            setNotice(error.response?.data?.message || 'Could not add this item to your cart');
            window.setTimeout(() => setNotice(''), 3200);
        }
    };

    return (
        <main className="home-page">
            <section className="home-hero">
                <div className="container home-hero-inner">
                    <div className="home-hero-copy">
                        <span className="home-eyebrow"><i className="bi bi-shield-check"></i> Your neighbourhood pharmacy, online</span>
                        <h1>Your trusted online pharmacy <span>for every need.</span></h1>
                        <p>Order quality medicines, get pharmacist support, and have your essentials delivered with care.</p>
                        <div className="home-hero-actions">
                            <Link to="/medicines" className="home-button home-button-bright">Shop medicines <i className="bi bi-arrow-up-right"></i></Link>
                            <Link to="/contact" className="home-button home-button-outline">Talk to our team</Link>
                        </div>
                        <div className="home-trust-row">
                            <span className="home-trust-icon"><i className="bi bi-patch-check-fill"></i></span>
                            <div><strong>Care you can count on</strong><small>Licensed pharmacists · Verified stock</small></div>
                        </div>
                    </div>
                    <div className="home-hero-photo-wrap">
                        <img className="home-hero-image" src={pharmacistHero} alt="Hijirah Pharmacy pharmacist holding a pack of paracetamol" />
                        <div className="home-hero-note"><span className="home-note-icon"><i className="bi bi-capsule-pill"></i></span><span><strong>Here for your health</strong><small>Every day, with care</small></span><i className="bi bi-arrow-up-right ms-auto"></i></div>
                        <span className="home-hero-wordmark" aria-hidden="true">HIJIRAH</span>
                    </div>
                </div>
            </section>

            <section className="home-category-section">
                <div className="container">
                    <div className="home-section-heading">
                        <div><span className="home-section-kicker">Find what you need</span><h2>Shop by category</h2></div>
                        <Link to="/medicines" className="home-text-link">View all categories <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {categories.length > 0 ? (
                        <div className="home-category-grid">
                            {categories.slice(0, 6).map((category, index) => (
                                <Link to={`/medicines?category=${category.id}`} className="home-category-card" key={category.id}>
                                    <span className="home-category-icon"><i className={`bi ${categoryIcons[index % categoryIcons.length]}`}></i></span>
                                    <span className="home-category-name">{category.name}</span>
                                    <i className="bi bi-arrow-up-right home-category-arrow"></i>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <Link to="/medicines" className="home-category-empty"><i className="bi bi-grid me-2"></i>Explore the full medicine catalog <i className="bi bi-arrow-right ms-2"></i></Link>
                    )}
                </div>
            </section>

            <section className="home-featured-section">
                <div className="container">
                    <div className="home-section-heading">
                        <div><span className="home-section-kicker">Care for every day</span><h2>Browse our medicines</h2></div>
                        <Link to="/medicines" className="home-text-link">Explore the store <i className="bi bi-arrow-right"></i></Link>
                    </div>
                    {featured.length > 0 ? (
                        <div className="home-product-grid">
                            {featured.map((medicine) => {
                                const stock = Number(medicine.stock_quantity || 0);
                                return (
                                    <article className="home-product-card" key={medicine.id}>
                                        <Link to="/medicines" className="home-product-art" aria-label={`Browse ${medicine.name}`}>
                                            {medicine.image_url ? <img src={medicine.image_url} alt={medicine.name} /> : <i className="bi bi-capsule-pill"></i>}
                                            <span className={`home-stock-tag ${stock > 0 ? 'is-available' : 'is-unavailable'}`}>{stock > 0 ? 'In stock' : 'Currently unavailable'}</span>
                                        </Link>
                                        <div className="home-product-info">
                                            <small>{medicine.category?.name || (medicine.requires_prescription ? 'Prescription medicine' : 'Pharmacy essential')}</small>
                                            <h3>{medicine.name}</h3>
                                            <div className="home-product-bottom">
                                                <strong>₦{Number(medicine.price || 0).toLocaleString('en-NG')}</strong>
                                                <button type="button" className="home-add-button" onClick={() => handleAddToCart(medicine)} disabled={stock <= 0} aria-label={`Add ${medicine.name} to cart`}><i className="bi bi-plus-lg"></i></button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="home-products-empty"><i className="bi bi-bag-heart"></i><p>Browse the store to find medicines and health essentials.</p><Link to="/medicines" className="home-text-link">Visit the store <i className="bi bi-arrow-right"></i></Link></div>
                    )}
                </div>
            </section>

            <section className="home-care-strip">
                <div className="container home-care-inner">
                    <div><span className="home-section-kicker">A little help goes a long way</span><h2>Need to fill a prescription?</h2><p>Send it to our pharmacy team for review and guidance.</p></div>
                    <Link to={isStaff ? '/admin' : (isAuthenticated ? '/prescriptions' : '/login')} className="home-button home-button-green">{isStaff ? 'Open staff workspace' : 'Upload a prescription'} <i className="bi bi-arrow-right"></i></Link>
                </div>
            </section>
            {notice && <div className="home-toast" role="status"><i className="bi bi-check-circle-fill"></i>{notice}</div>}
        </main>
    );
};

export default Home;

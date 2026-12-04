import { Link } from 'react-router-dom';
import pharmacistImage from '../../assets/hijirah-pharmacist-cutout.png';
import './AuthLayout.css';

const AuthLayout = ({ children, variant = 'customer' }) => {
    const isStaff = variant === 'staff';

    return (
        <div className={`auth-shell ${isStaff ? 'auth-shell-staff' : ''}`}>
            <aside className="auth-brand-panel">
                <Link to="/" className="auth-brand-lockup">
                    <span className="auth-brand-symbol"><i className="bi bi-plus-lg"></i></span>
                    <span><strong>Hijirah</strong><small>PHARMACY & STORE</small></span>
                </Link>
                <div className="auth-brand-message">
                    <span className="auth-brand-eyebrow"><i className={`bi ${isStaff ? 'bi-shield-check' : 'bi-heart-pulse'}`}></i>{isStaff ? 'Team workspace' : 'Your health, in good hands'}</span>
                    <h1>{isStaff ? 'A thoughtful way to care for every patient.' : 'Good health begins with the right care.'}</h1>
                    <p>{isStaff ? 'Sign in to manage pharmacy operations, inventory, prescriptions, and counter sales.' : 'Find trusted medicines and pharmacy support, whenever you need it.'}</p>
                    <div className="auth-brand-points">
                        <span><i className="bi bi-patch-check-fill"></i>{isStaff ? 'Inventory oversight' : 'Quality checked medicines'}</span>
                        <span><i className="bi bi-person-check-fill"></i>{isStaff ? 'Pharmacist tools' : 'Pharmacist guidance'}</span>
                    </div>
                </div>
                <img className="auth-brand-pharmacist" src={pharmacistImage} alt="Hijirah Pharmacy pharmacist" />
                <span className="auth-brand-watermark" aria-hidden="true">HIJIRAH</span>
                <div className="auth-brand-caption"><i className="bi bi-shield-check"></i>Care you can count on</div>
            </aside>

            <main className="auth-form-panel">
                <Link to="/" className="auth-mobile-brand auth-brand-lockup">
                    <span className="auth-brand-symbol"><i className="bi bi-plus-lg"></i></span>
                    <span><strong>Hijirah</strong><small>PHARMACY & STORE</small></span>
                </Link>
                <div className="auth-form-content">{children}</div>
                <footer className="auth-legal-links"><span>© {new Date().getFullYear()} Hijirah Pharmacy</span><span><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></span></footer>
            </main>
        </div>
    );
};

export default AuthLayout;

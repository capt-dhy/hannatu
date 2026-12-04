import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MedicineList from './pages/MedicineList';
import Cart from './pages/Cart';
import Prescriptions from './pages/Prescriptions';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminPrescriptions from './pages/admin/AdminPrescriptions';
import AdminOrders from './pages/admin/AdminOrders';
import AdminMedicines from './pages/admin/AdminMedicines';
import AdminBatches from './pages/admin/AdminBatches';
import AdminAlerts from './pages/admin/AdminAlerts';
import AdminPOS from './pages/admin/AdminPOS';
import AdminLogin from './pages/AdminLogin';
import TermsOfService from './pages/TermsOfService';
import PrivacyPolicy from './pages/PrivacyPolicy';
import Contact from './pages/Contact';
import DebugAPI from './pages/DebugAPI';
import AdminSuppliers from './pages/admin/AdminSuppliers';
import AdminReports from './pages/admin/AdminReports';
import AiSupportWidget from './components/common/AiSupportWidget';
import './App.css';

const StorefrontLayout = () => (
  <div className="app d-flex flex-column min-vh-100">
    <Navbar />
    <main className="flex-grow-1">
      <Outlet />
    </main>
    <Footer />
    <AiSupportWidget mode="customer" />
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <Routes>
            {/* Public & Customer Storefront Shell */}
            <Route element={<StorefrontLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/debug" element={<DebugAPI />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/medicines" element={<MedicineList />} />
              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <Cart />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <Orders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <ProtectedRoute>
                    <OrderDetails />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/prescriptions"
                element={
                  <ProtectedRoute>
                    <Prescriptions />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/order-confirmation"
                element={
                  <ProtectedRoute>
                    <OrderConfirmation />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Standalone Auth Pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/register" element={<Register />} />

            {/* Dedicated Pharmacy Inventory & POS Workspace */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="pos" element={<AdminPOS />} />
              <Route path="medicines" element={<AdminMedicines />} />
              <Route path="batches" element={<AdminBatches />} />
              <Route path="alerts" element={<AdminAlerts />} />
              <Route path="prescriptions" element={<AdminPrescriptions />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="suppliers" element={<AdminSuppliers />} />
              <Route path="reports" element={<AdminReports />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

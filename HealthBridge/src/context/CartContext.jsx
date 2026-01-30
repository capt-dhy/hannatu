import { createContext, useState, useContext, useEffect } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const { isAuthenticated } = useAuth();

    const fetchCart = async () => {
        if (!isAuthenticated) return;

        try {
            setLoading(true);
            const data = await cartService.getCart();
            setCartItems(data.cart_items || []);
            setTotal(data.total || 0);
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, [isAuthenticated]);

    const addToCart = async (medicineId, quantity = 1) => {
        try {
            await cartService.addToCart(medicineId, quantity);
            await fetchCart();
        } catch (error) {
            throw error;
        }
    };

    const updateQuantity = async (cartItemId, quantity) => {
        try {
            await cartService.updateQuantity(cartItemId, quantity);
            await fetchCart();
        } catch (error) {
            throw error;
        }
    };

    const removeItem = async (cartItemId) => {
        try {
            await cartService.removeItem(cartItemId);
            await fetchCart();
        } catch (error) {
            throw error;
        }
    };

    const clearCart = async () => {
        try {
            await cartService.clearCart();
            setCartItems([]);
            setTotal(0);
        } catch (error) {
            throw error;
        }
    };

    const value = {
        cartItems,
        total,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart: fetchCart,
        cartCount: cartItems.length,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

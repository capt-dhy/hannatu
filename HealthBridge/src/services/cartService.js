import api from './api';

export const cartService = {
    getCart: async () => {
        const response = await api.get('/cart');
        return response.data;
    },

    addToCart: async (medicineId, quantity) => {
        const response = await api.post('/cart', { medicine_id: medicineId, quantity });
        return response.data;
    },

    updateQuantity: async (cartItemId, quantity) => {
        const response = await api.put(`/cart/${cartItemId}`, { quantity });
        return response.data;
    },

    removeItem: async (cartItemId) => {
        const response = await api.delete(`/cart/${cartItemId}`);
        return response.data;
    },

    clearCart: async () => {
        const response = await api.post('/cart/clear');
        return response.data;
    },
};

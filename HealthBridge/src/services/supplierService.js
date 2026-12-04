import api from './api';

export const supplierService = {
    getSuppliers: async (params = {}) => {
        const response = await api.get('/suppliers', { params });
        return response.data;
    },

    createSupplier: async (supplier) => {
        const response = await api.post('/suppliers', supplier);
        return response.data;
    },

    updateSupplier: async (id, supplier) => {
        const response = await api.put(`/suppliers/${id}`, supplier);
        return response.data;
    },

    getPurchaseOrders: async (params = {}) => {
        const response = await api.get('/purchase-orders', { params });
        return response.data;
    },

    createPurchaseOrder: async (purchaseOrder) => {
        const response = await api.post('/purchase-orders', purchaseOrder);
        return response.data;
    },

    receivePurchaseOrder: async (id, items) => {
        const response = await api.post(`/purchase-orders/${id}/receive`, { items });
        return response.data;
    },
};

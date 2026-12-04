import api from './api';

export const inventoryService = {
    getSummary: async () => {
        const response = await api.get('/inventory/summary');
        return response.data;
    },

    getBatches: async (params = {}) => {
        const response = await api.get('/inventory/batches', { params });
        return response.data;
    },

    receiveBatch: async (batchData) => {
        const response = await api.post('/inventory/batches', batchData);
        return response.data;
    },

    adjustBatch: async (batchId, payload) => {
        const response = await api.patch(`/inventory/batches/${batchId}/adjust`, payload);
        return response.data;
    },

    getMovements: async (params = {}) => {
        const response = await api.get('/inventory/movements', { params });
        return response.data;
    },

    posLookup: async (params = {}) => {
        const response = await api.get('/pos/lookup', { params });
        return response.data;
    },

    posCheckout: async (payload) => {
        const response = await api.post('/pos/checkout', payload);
        return response.data;
    },
};

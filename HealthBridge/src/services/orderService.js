import api from './api';

export const orderService = {
    getAll: async (params = {}) => {
        const response = await api.get('/orders', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/orders/${id}`);
        return response.data;
    },

    create: async (orderData) => {
        const response = await api.post('/orders', orderData);
        return response.data;
    },

    updateStatus: async (id, status, paymentStatus) => {
        const response = await api.put(`/orders/${id}`, { status, payment_status: paymentStatus });
        return response.data;
    },

    cancel: async (id) => {
        const response = await api.delete(`/orders/${id}`);
        return response.data;
    },
};

export const prescriptionService = {
    getAll: async (params = {}) => {
        const response = await api.get('/prescriptions', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/prescriptions/${id}`);
        return response.data;
    },

    upload: async (file) => {
        const formData = new FormData();
        formData.append('prescription_file', file);
        const response = await api.post('/prescriptions', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    verify: async (id, status, notes) => {
        const response = await api.put(`/prescriptions/${id}`, {
            status,
            verification_notes: notes,
        });
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/prescriptions/${id}`);
        return response.data;
    },
};

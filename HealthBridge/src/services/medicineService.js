import api from './api';

export const medicineService = {
    getAll: async (params = {}) => {
        const response = await api.get('/medicines', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/medicines/${id}`);
        return response.data;
    },

    create: async (medicineData) => {
        const response = await api.post('/medicines', medicineData);
        return response.data;
    },

    update: async (id, medicineData) => {
        const response = await api.put(`/medicines/${id}`, medicineData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/medicines/${id}`);
        return response.data;
    },

    getCategories: async () => {
        const response = await api.get('/categories');
        return response.data;
    },
};

export const categoryService = {
    getAll: async () => {
        const response = await api.get('/categories');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get(`/categories/${id}`);
        return response.data;
    },
};

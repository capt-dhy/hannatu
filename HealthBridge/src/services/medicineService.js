import api from './api';

const cleanParams = (params = {}) => {
    const cleaned = {};
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            cleaned[key] = value;
        }
    });
    return cleaned;
};

export const medicineService = {
    getAll: async (params = {}) => {
        const response = await api.get('/medicines', { params: cleanParams(params) });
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

    create: async (data) => {
        const response = await api.post('/categories', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await api.put(`/categories/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete(`/categories/${id}`);
        return response.data;
    },
};

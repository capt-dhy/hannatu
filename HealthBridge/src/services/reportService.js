import { API_URL } from './api';
import api from './api';

const serializeParams = (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.set(key, value);
        }
    });
    return query.toString();
};

export const reportService = {
    getSummary: async (params = {}) => {
        const response = await api.get('/reports/summary', { params });
        return response.data;
    },

    exportCsvUrl: (params = {}) => {
        const query = serializeParams(params);
        return `${API_URL}/reports/export${query ? `?${query}` : ''}`;
    },

    downloadCsv: async (params = {}) => {
        const response = await api.get('/reports/export', { params, responseType: 'blob' });
        return response.data;
    },

    processPosReturn: async (orderId, items) => {
        const response = await api.post(`/orders/${orderId}/return`, { items });
        return response.data;
    },
};

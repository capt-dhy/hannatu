import api from './api';

export const aiService = {
    sendMessage: async (message, mode) => {
        const response = await api.post('/ai/chat', { message, mode });
        return response.data;
    },
};

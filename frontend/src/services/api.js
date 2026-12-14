import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NODE_ENV === 'development'
        ? 'http://localhost:3000/api'
        : '/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(response => response, error => {
    if (error.response?.status === 401 && !['/auth/login','/auth/senha','/auth/registrar','/auth/recuperar-senha','/auth/redefinir-senha'].includes(error.config?.url)) {
        const token = localStorage.getItem('token');
        const enviado = error.config?.headers?.Authorization;
        if (token && enviado === `Bearer ${token}`) {
            window.dispatchEvent(new Event('sessaoExpirada'));
        }
    }
    return Promise.reject(error);
});
export default api;

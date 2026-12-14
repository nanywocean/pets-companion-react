import axios from 'axios';

export const URL_API = 'http://localhost:3000';

export const api = axios.create({
    baseURL: URL_API,
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
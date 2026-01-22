import api from './api';
import type { LoginResponse } from '../types';

const login = async (email: string, password: string): Promise<LoginResponse> => {
    console.log('Attempting login with:', { email, password: '***' });
    try {
        const response = await api.post<LoginResponse>('/auth/login', { email, password });
        console.log('Login response:', response.data);
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data));
            console.log('✅ Login successful! Token saved.');
        }
        return response.data;
    } catch (error: any) {
        console.error('❌ Login failed:', error);
        console.error('Error response:', error.response?.data);
        console.error('Error status:', error.response?.status);
        throw error;
    }
};

const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
    return null;
};

const AuthService = {
    login,
    logout,
    getCurrentUser,
};

export default AuthService;

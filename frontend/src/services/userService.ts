import api from './api';
import type { User } from '../types';

export interface UsersResponse {
    users: User[];
    total: number;
    pages: number;
    currentPage: number;
}

export interface UserFilters {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
}

const getUsers = async (filters: UserFilters = {}): Promise<UsersResponse> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);

    const response = await api.get<UsersResponse>(`/users?${params.toString()}`);
    return response.data;
};

const getUserById = async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
};

const createUser = async (data: Partial<User> & { roles?: string[] }): Promise<User> => {
    const response = await api.post<User>('/users', data);
    return response.data;
};

const updateUser = async (id: number, data: Partial<User> & { roles?: string[] }): Promise<User> => {
    const response = await api.put<User>(`/users/${id}`, data);
    return response.data;
};

const deleteUser = async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
};

const UserService = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
};

export default UserService;

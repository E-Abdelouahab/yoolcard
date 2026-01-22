import api from './api';
import type { Card } from '../types';

export interface CardsResponse {
    cards: Card[];
    total: number;
    pages: number;
    currentPage: number;
}

export interface CardFilters {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    type?: string;
}

const getCards = async (filters: CardFilters = {}): Promise<CardsResponse> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.type) params.append('type', filters.type);

    const response = await api.get<CardsResponse>(`/cards?${params.toString()}`);
    return response.data;
};

const getCardById = async (id: number): Promise<Card> => {
    const response = await api.get<Card>(`/cards/${id}`);
    return response.data;
};

const createCard = async (data: Partial<Card>): Promise<Card> => {
    const response = await api.post<Card>('/cards', data);
    return response.data;
};

const updateCard = async (id: number, data: Partial<Card>): Promise<Card> => {
    const response = await api.put<Card>(`/cards/${id}`, data);
    return response.data;
};

const deleteCard = async (id: number): Promise<void> => {
    await api.delete(`/cards/${id}`);
};

const verifyCard = async (uid: string): Promise<any> => {
    const response = await api.post('/cards/verify', { uid });
    return response.data;
};

const CardService = {
    getCards,
    getCardById,
    createCard,
    updateCard,
    deleteCard,
    verifyCard
};

export default CardService;

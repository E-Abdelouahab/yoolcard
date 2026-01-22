export interface User {
    id: number;
    full_name: string;
    email: string;
    phone?: string;
    status: 'active' | 'inactive' | 'banned';
    roles: string[];
}

export interface Card {
    id: number;
    uid: string;
    user_id: number;
    type: 'QR' | 'RFID';
    status: 'active' | 'suspended' | 'expired';
    expires_at?: string;
    created_at: string;
    user?: User;
    events?: any[];
}

export interface LoginResponse {
    id: number;
    full_name: string;
    email: string;
    token: string;
    roles: string[];
}

export interface ApiError {
    message: string;
    errors?: any[];
}

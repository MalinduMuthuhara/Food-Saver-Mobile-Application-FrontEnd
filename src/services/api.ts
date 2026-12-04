import { AuthResponse, LoginData, SignupData } from '../types/auth';
import { FoodItem, FoodItemInput, Outlet } from '../types/foodItem';

const API_URL = 'http://192.168.8.116:5000/api';

async function request<T>(
    endpoint: string,
    method: string,
    body?: object,
    token?: string
): Promise<T> {

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,

        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },

        ...(body ? { body: JSON.stringify(body) } : {})
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Something went Wrong');
    }

    return data;
}

export const authApi = {

    // Backend: POST /api/auth
    login: (data: LoginData) =>
        request<AuthResponse>('/auth', 'POST', data),

    // Backend: POST /api/users
    signup: (data: SignupData) =>
        request<{ message: string }>('/users', 'POST', data),

};

export const foodItemApi = {

    // ADMIN + CUSTOMER
    getAll: (token: string) =>
        request<FoodItem[]>('/foodItem', 'GET', undefined, token),

    // ADMIN only
    create: (data: FoodItemInput, token: string) =>
        request<{ message: string; body: FoodItem }>('/foodItem', 'POST', data, token),

    update: (id: string, data: FoodItemInput, token: string) =>
        request<{ message: string; body: FoodItem }>(`/foodItem/${id}`, 'PUT', data, token),

    remove: (id: string, token: string) =>
        request<{ message: string }>(`/foodItem/${id}`, 'DELETE', undefined, token),

};

export const outletApi = {

    getAll: (token: string) =>
        request<Outlet[]>('/outlet', 'GET', undefined, token),

};
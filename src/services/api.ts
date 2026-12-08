import { AuthResponse, ForgotPasswordData, LoginData, ResetPasswordData, SignupData } from '../types/auth';
import { FoodItem, FoodItemInput } from '../types/foodItem';
import { Outlet, OutletInput } from '../types/outlet';
import { Order, OrderInput, OrderStatus } from '../types/order';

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

    // Backend: POST /api/auth/forgot-password
    forgotPassword: (data: ForgotPasswordData) =>
        request<{ message: string }>('/auth/forgot-password', 'POST', data),

    // Backend: POST /api/auth/reset-password
    resetPassword: (data: ResetPasswordData) =>
        request<{ message: string }>('/auth/reset-password', 'POST', data),

};

export const foodItemApi = {

    getAll: (token: string) =>
        request<FoodItem[]>('/foodItem', 'GET', undefined, token),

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

    create: (data: OutletInput, token: string) =>
        request<{ message: string; body: Outlet }>('/outlet', 'POST', data, token),

    update: (id: string, data: OutletInput, token: string) =>
        request<{ message: string; body: Outlet }>(`/outlet/${id}`, 'PUT', data, token),

    remove: (id: string, token: string) =>
        request<{ message: string }>(`/outlet/${id}`, 'DELETE', undefined, token),

};

export const orderApi = {

    getAll: (token: string) =>
        request<Order[]>('/foodOrder', 'GET', undefined, token),

    create: (data: OrderInput, token: string) =>
        request<{ message: string; body: Order }>('/foodOrder', 'POST', data, token),

    updateStatus: (id: string, status: OrderStatus, token: string) =>
        request<{ message: string; body: Order }>(`/foodOrder/${id}/status`, 'PATCH', { status }, token),

    remove: (id: string, token: string) =>
        request<{ message: string }>(`/foodOrder/${id}`, 'DELETE', undefined, token),

};
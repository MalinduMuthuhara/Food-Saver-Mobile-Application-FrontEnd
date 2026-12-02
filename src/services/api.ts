import { AuthResponse, LoginData } from '../types/auth';

const API_URL = 'http://192.168.1.5:5000/api';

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

    login: (data: LoginData) =>
        request<AuthResponse>('/auth', 'POST', data),

};
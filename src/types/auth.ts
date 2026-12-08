export type UserRole = 'ADMIN' | 'CUSTOMER'

export interface User {
    userId: string
    userName: string
    phoneNumber: string
    email: string
    role: UserRole
}

export interface LoginData {
    email: string
    password: string
}

export interface SignupData {
    userName: string
    phoneNumber: string
    email: string
    password: string
}

export interface AuthResponse {
    message: string
    token: string
    user: User
}

export interface ForgotPasswordData {
    email: string
}

export interface ResetPasswordData {
    email: string
    otp: string
    newPassword: string
}
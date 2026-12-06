import type { Outlet } from './outlet'

export type OrderStatus = 'RESERVED' | 'COLLECTED' | 'CANCELLED'

export interface Order {
    _id: string
    userId: {
        _id: string
        userName: string
        phoneNumber: string
        email: string
    } | null
    itemId: {
        _id: string
        foodName: string
        originalPrice: number
        discountPrice: number
        outletId: Pick<Outlet, '_id' | 'outletName' | 'district' | 'address'> | null
    } | null
    quantity: number
    unitPrice?: number
    status: OrderStatus
    createdAt: string
}

export interface OrderInput {
    itemId: string
    quantity: number
}
import type { Outlet } from './outlet'

export type { Outlet, OutletType } from './outlet'

export interface FoodItem {
    _id: string
    outletId: Outlet | null
    foodName: string
    originalPrice: number
    discountPrice: number
    quantity: number
    expireDate: string
    image?: string
    createdAt: string
}

export interface FoodItemInput {
    outletId: string
    foodName: string
    originalPrice: number
    discountPrice: number
    quantity: number
    expireDate: string // YYYY-MM-DD
    image?: string | null
}
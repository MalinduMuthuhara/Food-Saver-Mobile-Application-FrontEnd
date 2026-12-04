export type OutletType = 'FOOD_CITY' | 'GROCERY' | 'BAKERY'

export interface Outlet {
    _id: string
    outletName: string
    outletType: OutletType
    district: string
    address: string
}

export interface FoodItem {
    _id: string
    outletId: Outlet | null
    foodName: string
    originalPrice: number
    discountPrice: number
    quantity: number
    expireDate: string
    createdAt: string
}

export interface FoodItemInput {
    outletId: string
    foodName: string
    originalPrice: number
    discountPrice: number
    quantity: number
    expireDate: string // YYYY-MM-DD
}
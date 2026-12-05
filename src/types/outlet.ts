export type OutletType = 'FOOD_CITY' | 'GROCERY' | 'BAKERY'

export interface Outlet {
    _id: string
    outletName: string
    outletType: OutletType
    district: string
    address: string
}

export interface OutletInput {
    outletName: string
    outletType: OutletType
    district: string
    address: string
}

export const OUTLET_TYPES: { label: string; value: OutletType }[] = [
    { label: 'Food City', value: 'FOOD_CITY' },
    { label: 'Grocery', value: 'GROCERY' },
    { label: 'Bakery', value: 'BAKERY' },
]

export const DISTRICTS: string[] = [
    'Ampara',
    'Anuradhapura',
    'Badulla',
    'Batticaloa',
    'Colombo',
    'Galle',
    'Gampaha',
    'Hambantota',
    'Jaffna',
    'Kalutara',
    'Kandy',
    'Kegalle',
    'Kilinochchi',
    'Kurunegala',
    'Mannar',
    'Matale',
    'Matara',
    'Monaragala',
    'Mullaitivu',
    'Nuwara Eliya',
    'Polonnaruwa',
    'Puttalam',
    'Ratnapura',
    'Trincomalee',
    'Vavuniya',
]
import React from 'react';
import { Image,StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FoodItem } from '../types/foodItem';

interface FoodItemCardProps {
    item: FoodItem;
    isAdmin: boolean;
    onEdit: (item: FoodItem) => void;
    onDelete: (item: FoodItem) => void;
    onOrder?: (item: FoodItem) => void;
}

function daysLeft(expireDate: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = expireDate.slice(0, 10).split('-').map(Number);
    const expire = new Date(y, m - 1, d);
    return Math.round((expire.getTime() - today.getTime()) / 86400000);
}

function money(value: number) {
    return `Rs. ${value.toFixed(2)}`;
}

export default function FoodItemCard({ item, isAdmin, onEdit, onDelete, onOrder }: FoodItemCardProps) {
    const left = daysLeft(item.expireDate);
    const expired = left < 0;
    const soldOut = item.quantity === 0;
    const percent = Math.round((1 - item.discountPrice / item.originalPrice) * 100);

    let expiryText = `${left} days left`;
    if (expired) expiryText = 'Expired';
    else if (left === 0) expiryText = 'Expires today';
    else if (left === 1) expiryText = '1 day left';

    return (
        <View style={styles.card}>
                   
            {item.image ? (
                <Image source={{ uri: item.image }} style={styles.image} resizeMode="cover" />
            ) : null}

            
            <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.foodName}</Text>
                    <Text style={styles.outlet}>
                        {item.outletId ? `${item.outletId.outletName} • ${item.outletId.district}` : 'Outlet removed'}
                    </Text>
                </View>
                {percent > 0 && (
                    <View style={styles.percentBadge}>
                        <Text style={styles.percentText}>{percent}% OFF</Text>
                    </View>
                )}
            </View>

            <View style={styles.priceRow}>
                <Text style={styles.discountPrice}>{money(item.discountPrice)}</Text>
                {item.discountPrice < item.originalPrice && (
                    <Text style={styles.originalPrice}>{money(item.originalPrice)}</Text>
                )}
            </View>

            <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                    <Ionicons name="cube-outline" size={16} color="#64748b" />
                    <Text style={[styles.metaText, soldOut && styles.red]}>
                        {soldOut ? 'Sold out' : `${item.quantity} left`}
                    </Text>
                </View>
                <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={16} color={expired || left <= 1 ? '#dc2626' : '#64748b'} />
                    <Text style={[styles.metaText, (expired || left <= 1) && styles.red]}>
                        {expiryText} ({item.expireDate.slice(0, 10)})
                    </Text>
                </View>
            </View>

            {!isAdmin && onOrder && (
                <TouchableOpacity
                    style={[styles.orderButton, (soldOut || expired) && styles.orderButtonDisabled]}
                    onPress={() => onOrder(item)}
                    disabled={soldOut || expired}
                >
                    <Ionicons name="bag-check-outline" size={20} color="#fff" />
                    <Text style={styles.orderText}>Reserve</Text>
                </TouchableOpacity>
            )}

            {isAdmin && (
                <View style={styles.actions}>
                    <TouchableOpacity style={styles.editButton} onPress={() => onEdit(item)}>
                        <Ionicons name="create-outline" size={18} color="#16a34a" />
                        <Text style={styles.editText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteButton} onPress={() => onDelete(item)}>
                        <Ionicons name="trash-outline" size={18} color="#dc2626" />
                        <Text style={styles.deleteText}>Delete</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
    },
        image: {
        width: '100%',
        height: 170,
        borderRadius: 12,
        marginBottom: 12,
        backgroundColor: '#f1f5f9',
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    outlet: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 3,
    },
    percentBadge: {
        backgroundColor: '#dcfce7',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginLeft: 8,
    },
    percentText: {
        color: '#15803d',
        fontWeight: 'bold',
        fontSize: 12,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginTop: 12,
        gap: 10,
    },
    discountPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#16a34a',
    },
    originalPrice: {
        fontSize: 14,
        color: '#94a3b8',
        textDecorationLine: 'line-through',
    },
    metaRow: {
        marginTop: 12,
        gap: 6,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaText: {
        fontSize: 13,
        color: '#64748b',
    },
    red: {
        color: '#dc2626',
        fontWeight: '600',
    },
    orderButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 14,
        paddingVertical: 12,
        borderRadius: 10,
        backgroundColor: '#16a34a',
    },
    orderButtonDisabled: {
        backgroundColor: '#cbd5e1',
    },
    orderText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    editButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#f0fdf4',
    },
    editText: {
        color: '#16a34a',
        fontWeight: '600',
    },
    deleteButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#fef2f2',
    },
    deleteText: {
        color: '#dc2626',
        fontWeight: '600',
    },
});
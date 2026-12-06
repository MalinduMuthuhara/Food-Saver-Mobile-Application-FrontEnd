import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from './CustomButton';
import { FoodItem } from '../types/foodItem';

interface OrderModalProps {
    item: FoodItem | null;
    onClose: () => void;
    onConfirm: (quantity: number) => Promise<boolean>;
}

function money(value: number) {
    return `Rs. ${value.toFixed(2)}`;
}

export default function OrderModal({ item, onClose, onConfirm }: OrderModalProps) {
    const insets = useSafeAreaInsets();
    const [quantity, setQuantity] = useState(1);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setQuantity(1);
    }, [item]);

    if (!item) return null;

    const maxQuantity = item.quantity;
    const total = Number((item.discountPrice * quantity).toFixed(2));

    async function handleConfirm() {
        setSaving(true);
        const success = await onConfirm(quantity);
        setSaving(false);
        if (success) onClose();
    }

    return (
        <Modal visible transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.overlay} onPress={onClose} />

            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 12) + 16 }]}>
                <View style={styles.handle} />

                <Text style={styles.title}>Reserve Food</Text>
                <Text style={styles.name}>{item.foodName}</Text>
                <Text style={styles.outlet}>
                    {item.outletId ? `${item.outletId.outletName} • ${item.outletId.district}` : ''}
                </Text>

                <View style={styles.priceRow}>
                    <Text style={styles.price}>{money(item.discountPrice)}</Text>
                    {item.discountPrice < item.originalPrice && (
                        <Text style={styles.originalPrice}>{money(item.originalPrice)}</Text>
                    )}
                    <Text style={styles.each}>each</Text>
                </View>

                {/* Quantity stepper */}
                <View style={styles.quantityRow}>
                    <View>
                        <Text style={styles.label}>Quantity</Text>
                        <Text style={styles.available}>{maxQuantity} available</Text>
                    </View>
                    <View style={styles.stepper}>
                        <TouchableOpacity
                            style={[styles.stepButton, quantity <= 1 && styles.stepDisabled]}
                            onPress={() => setQuantity(quantity - 1)}
                            disabled={quantity <= 1}
                        >
                            <Ionicons name="remove" size={22} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.quantityText}>{quantity}</Text>
                        <TouchableOpacity
                            style={[styles.stepButton, quantity >= maxQuantity && styles.stepDisabled]}
                            onPress={() => setQuantity(quantity + 1)}
                            disabled={quantity >= maxQuantity}
                        >
                            <Ionicons name="add" size={22} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalPrice}>{money(total)}</Text>
                </View>

                <Text style={styles.note}>You will collect this order from the outlet.</Text>

                <CustomButton title="Confirm Reservation" onPress={handleConfirm} loading={saving} />

                <TouchableOpacity style={styles.cancel} onPress={onClose} disabled={saving}>
                    <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.45)',
    },
    sheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 22,
        paddingTop: 12,
    },
    handle: {
        alignSelf: 'center',
        width: 44,
        height: 5,
        borderRadius: 3,
        backgroundColor: '#cbd5e1',
        marginBottom: 16,
    },
    title: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#16a34a',
        textTransform: 'uppercase',
    },
    name: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1e293b',
        marginTop: 4,
    },
    outlet: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 2,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 8,
        marginTop: 14,
    },
    price: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#16a34a',
    },
    originalPrice: {
        fontSize: 14,
        color: '#94a3b8',
        textDecorationLine: 'line-through',
    },
    each: {
        fontSize: 13,
        color: '#64748b',
    },
    quantityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 20,
        paddingVertical: 14,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#f1f5f9',
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
    available: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    stepButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#16a34a',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepDisabled: {
        backgroundColor: '#cbd5e1',
    },
    quantityText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e293b',
        minWidth: 28,
        textAlign: 'center',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
    },
    totalLabel: {
        fontSize: 16,
        color: '#334155',
        fontWeight: '600',
    },
    totalPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    note: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 8,
        marginBottom: 16,
    },
    cancel: {
        alignItems: 'center',
        paddingVertical: 14,
    },
    cancelText: {
        color: '#64748b',
        fontWeight: '600',
        fontSize: 15,
    },
});
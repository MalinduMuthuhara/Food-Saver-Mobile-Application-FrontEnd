import React, { useEffect, useState } from 'react';
import {
    Alert,
    Image,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from './CustomInput';
import CustomButton from './CustomButton';
import CameraCapture from './CameraCapture';
import useKeyboardHeight from '../hooks/useKeyboardHeight';
import { FoodItem, FoodItemInput, Outlet } from '../types/foodItem';

interface FoodItemFormModalProps {
    visible: boolean;
    editingItem: FoodItem | null;
    outlets: Outlet[];
    onClose: () => void;
    onSubmit: (data: FoodItemInput) => Promise<boolean>;
}

export default function FoodItemFormModal({
    visible,
    editingItem,
    outlets,
    onClose,
    onSubmit,
}: FoodItemFormModalProps) {
    const keyboardHeight = useKeyboardHeight();

    const [outletId, setOutletId] = useState('');
    const [foodName, setFoodName] = useState('');
    const [originalPrice, setOriginalPrice] = useState('');
    const [discountAmount, setDiscountAmount] = useState('');
    const [quantity, setQuantity] = useState('');
    const [expireDate, setExpireDate] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [imageChanged, setImageChanged] = useState(false);
    const [showCamera, setShowCamera] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!visible) return;

        if (editingItem) {
            setOutletId(editingItem.outletId?._id ?? '');
            setFoodName(editingItem.foodName);
            setOriginalPrice(String(editingItem.originalPrice));
            setDiscountAmount(String(Number((editingItem.originalPrice - editingItem.discountPrice).toFixed(2))));
            setQuantity(String(editingItem.quantity));
            setExpireDate(editingItem.expireDate.slice(0, 10));
            setImage(editingItem.image ?? null);
        } else {
            setOutletId('');
            setFoodName('');
            setOriginalPrice('');
            setDiscountAmount('');
            setQuantity('');
            setExpireDate('');
            setImage(null);
        }
        setImageChanged(false);
        setShowCamera(false);
    }, [visible, editingItem]);

    async function handleSave() {
        const original = Number(originalPrice);
        const discount = Number(discountAmount);
        const qty = Number(quantity);

        if (!outletId) {
            Alert.alert('Error', 'Please Select an Outlet');
            return;
        }
        if (!foodName.trim()) {
            Alert.alert('Error', 'Please Enter Food Name');
            return;
        }
        if (!originalPrice.trim() || Number.isNaN(original) || original <= 0) {
            Alert.alert('Error', 'Original Price Must Be Greater Than 0');
            return;
        }
        if (!discountAmount.trim() || Number.isNaN(discount) || discount < 0) {
            Alert.alert('Error', 'Please Enter a Valid Discount Amount (0 or more)');
            return;
        }
        if (discount >= original) {
            Alert.alert('Error', 'Discount Must Be Less Than Original Price');
            return;
        }
        if (!quantity.trim() || !Number.isInteger(qty) || qty < 0) {
            Alert.alert('Error', 'Quantity Must Be a Whole Number');
            return;
        }

        // YYYY-MM-DD format eka saha hari dawasak da kiyala check karanawa
        const date = new Date(expireDate.trim());
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(expireDate.trim()) ||
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== expireDate.trim()
        ) {
            Alert.alert('Error', 'Expire Date Must Be a Valid Date (YYYY-MM-DD)');
            return;
        }

        setSaving(true);
        const success = await onSubmit({
            outletId,
            foodName: foodName.trim(),
            originalPrice: original,
            discountPrice: Number((original - discount).toFixed(2)),
            quantity: qty,
            expireDate: expireDate.trim(),
            ...(imageChanged ? { image } : {}),
        });
        setSaving(false);

        if (success) onClose();
    }

    const previewOriginal = Number(originalPrice);
    const previewDiscount = Number(discountAmount);
    const showPreview =
        originalPrice.trim() !== '' &&
        discountAmount.trim() !== '' &&
        !Number.isNaN(previewOriginal) &&
        !Number.isNaN(previewDiscount) &&
        previewOriginal > 0 &&
        previewDiscount >= 0 &&
        previewDiscount < previewOriginal;
    const previewPrice = Number((previewOriginal - previewDiscount).toFixed(2));
    const previewPercent = Math.round((previewDiscount / previewOriginal) * 100);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={() => (showCamera ? setShowCamera(false) : onClose())}
        >
            {showCamera ? (
                <CameraCapture
                    onCapture={(dataUri) => {
                        setImage(dataUri);
                        setImageChanged(true);
                        setShowCamera(false);
                    }}
                    onCancel={() => setShowCamera(false)}
                />
            ) : (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>
                        {editingItem ? 'Edit Food Item' : 'Add Food Item'}
                    </Text>
                    <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                        <Ionicons name="close" size={26} color="#fff" />
                    </TouchableOpacity>
                </View>

                <ScrollView
                    contentContainerStyle={[styles.scroll, { paddingBottom: 30 + keyboardHeight }]}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {/* Food photo (camera eken) */}
                    <Text style={styles.label}>Food Photo</Text>
                    {image ? (
                        <View style={styles.photoBox}>
                            <Image source={{ uri: image }} style={styles.photo} resizeMode="cover" />
                            <View style={styles.photoActions}>
                                <TouchableOpacity style={styles.photoButton} onPress={() => setShowCamera(true)}>
                                    <Ionicons name="camera-outline" size={18} color="#16a34a" />
                                    <Text style={styles.photoButtonText}>Retake</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.photoButton, styles.photoRemove]}
                                    onPress={() => {
                                        setImage(null);
                                        setImageChanged(true);
                                    }}
                                >
                                    <Ionicons name="trash-outline" size={18} color="#dc2626" />
                                    <Text style={styles.photoRemoveText}>Remove</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.photoEmpty} onPress={() => setShowCamera(true)}>
                            <Ionicons name="camera-outline" size={36} color="#16a34a" />
                            <Text style={styles.photoEmptyText}>Tap to take a photo</Text>
                        </TouchableOpacity>
                    )}

                    <Text style={styles.label}>Outlet</Text>
                    {outlets.length === 0 ? (
                        <Text style={styles.noOutlets}>
                            No outlets found. Add one in the Outlets tab first.
                        </Text>
                    ) : (
                        <View style={styles.chipRow}>
                            {outlets.map((outlet) => {
                                const selected = outlet._id === outletId;
                                return (
                                    <TouchableOpacity
                                        key={outlet._id}
                                        style={[styles.chip, selected && styles.chipSelected]}
                                        onPress={() => setOutletId(outlet._id)}
                                    >
                                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                                            {outlet.outletName}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    )}

                    <CustomInput
                        label="Food Name"
                        placeholder="e.g. Chocolate Cake"
                        value={foodName}
                        onChangeText={setFoodName}
                        icon="fast-food-outline"
                        autoCapitalize="words"
                    />
                    <CustomInput
                        label="Original Price (Rs.)"
                        placeholder="e.g. 500"
                        value={originalPrice}
                        onChangeText={setOriginalPrice}
                        keyboardType="decimal-pad"
                        icon="pricetag-outline"
                    />
                    <CustomInput
                        label="Discount Amount (Rs.)"
                        placeholder="Amount to reduce from original (0 = no discount)"
                        value={discountAmount}
                        onChangeText={setDiscountAmount}
                        keyboardType="decimal-pad"
                        icon="cash-outline"
                    />
                    {showPreview && (
                        <View style={styles.preview}>
                            <Text style={styles.previewLabel}>Customers will pay</Text>
                            <View style={styles.previewRow}>
                                <Text style={styles.previewPrice}>Rs. {previewPrice.toFixed(2)}</Text>
                                {previewDiscount > 0 && (
                                    <Text style={styles.previewOriginal}>Rs. {previewOriginal.toFixed(2)}</Text>
                                )}
                                {previewPercent > 0 && (
                                    <Text style={styles.previewPercent}>{previewPercent}% OFF</Text>
                                )}
                            </View>
                        </View>
                    )}
                    <CustomInput
                        label="Quantity"
                        placeholder="e.g. 10"
                        value={quantity}
                        onChangeText={setQuantity}
                        keyboardType="number-pad"
                        icon="cube-outline"
                    />
                    <CustomInput
                        label="Expire Date (YYYY-MM-DD)"
                        placeholder="e.g. 2026-12-31"
                        value={expireDate}
                        onChangeText={setExpireDate}
                        keyboardType="numbers-and-punctuation"
                        icon="calendar-outline"
                    />

                    <View style={{ height: 6 }} />
                    <CustomButton
                        title={editingItem ? 'Update Item' : 'Add Item'}
                        onPress={handleSave}
                        loading={saving}
                    />
                </ScrollView>
            </View>
            )}
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0fdf4',
    },
    header: {
        backgroundColor: '#16a34a',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 54) + 10,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    scroll: {
        padding: 22,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 8,
    },
    noOutlets: {
        color: '#dc2626',
        fontSize: 13,
        marginBottom: 16,
    },
    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    chip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#fff',
    },
    chipSelected: {
        backgroundColor: '#16a34a',
        borderColor: '#16a34a',
    },
    chipText: {
        color: '#334155',
        fontSize: 14,
    },
    chipTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
    photoEmpty: {
        height: 150,
        borderRadius: 14,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#86efac',
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 18,
    },
    photoEmptyText: {
        color: '#16a34a',
        fontWeight: '600',
        fontSize: 14,
    },
    photoBox: {
        marginBottom: 18,
    },
    photo: {
        width: '100%',
        height: 200,
        borderRadius: 14,
        backgroundColor: '#f1f5f9',
    },
    photoActions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
    },
    photoButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#dcfce7',
    },
    photoButtonText: {
        color: '#16a34a',
        fontWeight: '600',
    },
    photoRemove: {
        backgroundColor: '#fef2f2',
    },
    photoRemoveText: {
        color: '#dc2626',
        fontWeight: '600',
    },
    preview: {
        backgroundColor: '#dcfce7',
        borderRadius: 12,
        padding: 14,
        marginTop: -4,
        marginBottom: 16,
    },
    previewLabel: {
        fontSize: 12,
        color: '#15803d',
        fontWeight: '600',
    },
    previewRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 10,
        marginTop: 4,
    },
    previewPrice: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#16a34a',
    },
    previewOriginal: {
        fontSize: 14,
        color: '#94a3b8',
        textDecorationLine: 'line-through',
    },
    previewPercent: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#15803d',
    },
});
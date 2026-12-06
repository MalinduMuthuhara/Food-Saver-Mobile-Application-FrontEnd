import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Linking,
    Platform,
    RefreshControl,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { orderApi } from '../services/api';
import { Order, OrderStatus } from '../types/order';

type Filter = 'ALL' | OrderStatus;

const filters: { label: string; value: Filter }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Reserved', value: 'RESERVED' },
    { label: 'Collected', value: 'COLLECTED' },
    { label: 'Cancelled', value: 'CANCELLED' },
];

const statusStyle: Record<OrderStatus, { bg: string; color: string; label: string }> = {
    RESERVED: { bg: '#fef3c7', color: '#b45309', label: 'Reserved' },
    COLLECTED: { bg: '#dcfce7', color: '#15803d', label: 'Collected' },
    CANCELLED: { bg: '#fee2e2', color: '#b91c1c', label: 'Cancelled' },
};

function money(value: number) {
    return `Rs. ${value.toFixed(2)}`;
}

function formatDate(iso: string) {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function OrderListScreen() {
    const { user, token, logout } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<Filter>('ALL');

    const handleApiError = useCallback((error: any) => {
        const message: string = error?.message || 'Something went Wrong';
        if (/expired|invalid token|invalid authentication|access token/i.test(message)) {
            Alert.alert('Session Expired', 'Please Login Again');
            logout();
            return;
        }
        Alert.alert('Error', message);
    }, [logout]);

    const loadData = useCallback(async () => {
        if (!token) return;
        try {
            setOrders(await orderApi.getAll(token));
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, handleApiError]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    function changeStatus(order: Order, status: 'COLLECTED' | 'CANCELLED') {
        const name = order.itemId?.foodName ?? 'this order';
        const title = status === 'COLLECTED' ? 'Mark As Collected' : 'Cancel Order';
        const message =
            status === 'COLLECTED'
                ? `Mark "${name}" as collected?`
                : `Cancel the order for "${name}"? The stock will be added back.`;

        Alert.alert(title, message, [
            { text: 'No', style: 'cancel' },
            {
                text: 'Yes',
                style: status === 'CANCELLED' ? 'destructive' : 'default',
                onPress: async () => {
                    if (!token) return;
                    try {
                        await orderApi.updateStatus(order._id, status, token);
                        await loadData();
                    } catch (error) {
                        handleApiError(error);
                        loadData();
                    }
                },
            },
        ]);
    }

    function confirmDelete(order: Order) {
        Alert.alert('Delete Order', 'Delete this order record?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    if (!token) return;
                    try {
                        await orderApi.remove(order._id, token);
                        await loadData();
                    } catch (error) {
                        handleApiError(error);
                    }
                },
            },
        ]);
    }

    const visibleOrders = filter === 'ALL' ? orders : orders.filter((o) => o.status === filter);

    function renderOrder(order: Order) {
        const unitPrice = order.unitPrice ?? order.itemId?.discountPrice ?? 0;
        const total = Number((unitPrice * order.quantity).toFixed(2));
        const status = statusStyle[order.status];
        const outlet = order.itemId?.outletId;

        return (
            <View style={styles.card}>
                <View style={styles.topRow}>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.name}>{order.itemId?.foodName ?? 'Item removed'}</Text>
                        {outlet && (
                            <Text style={styles.outlet}>{outlet.outletName} • {outlet.district}</Text>
                        )}
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                        <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                    </View>
                </View>

                {/* ADMIN ta customer ge details */}
                {isAdmin && (
                    <View style={styles.customerBox}>
                        <Ionicons name="person-outline" size={16} color="#64748b" />
                        <Text style={styles.customerText}>
                            {order.userId?.userName ?? 'User removed'}
                        </Text>
                        {order.userId?.phoneNumber ? (
                            <TouchableOpacity
                                style={styles.callButton}
                                onPress={() => Linking.openURL(`tel:${order.userId?.phoneNumber}`)}
                            >
                                <Ionicons name="call-outline" size={14} color="#16a34a" />
                                <Text style={styles.callText}>{order.userId.phoneNumber}</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                )}

                <View style={styles.amountRow}>
                    <Text style={styles.amountText}>
                        {order.quantity} × {money(unitPrice)}
                    </Text>
                    <Text style={styles.total}>{money(total)}</Text>
                </View>

                <Text style={styles.date}>{formatDate(order.createdAt)}</Text>

                {/* Actions */}
                {order.status === 'RESERVED' && (
                    <View style={styles.actions}>
                        {isAdmin && (
                            <TouchableOpacity
                                style={styles.collectButton}
                                onPress={() => changeStatus(order, 'COLLECTED')}
                            >
                                <Ionicons name="checkmark-circle-outline" size={18} color="#16a34a" />
                                <Text style={styles.collectText}>Collected</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={() => changeStatus(order, 'CANCELLED')}
                        >
                            <Ionicons name="close-circle-outline" size={18} color="#dc2626" />
                            <Text style={styles.cancelText}>Cancel Order</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {isAdmin && order.status !== 'RESERVED' && (
                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => confirmDelete(order)}>
                            <Ionicons name="trash-outline" size={18} color="#dc2626" />
                            <Text style={styles.cancelText}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>{isAdmin ? 'Manage Orders' : 'My Orders'}</Text>
                    <Text style={styles.headerSub}>{orders.length} order(s)</Text>
                </View>
                <TouchableOpacity
                    onPress={logout}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Ionicons name="log-out-outline" size={26} color="#fff" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#16a34a" />
                </View>
            ) : (
                <FlatList
                    data={visibleOrders}
                    keyExtractor={(order) => order._id}
                    contentContainerStyle={styles.list}
                    renderItem={({ item }) => renderOrder(item)}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => {
                                setRefreshing(true);
                                loadData();
                            }}
                            colors={['#16a34a']}
                        />
                    }
                    ListHeaderComponent={
                        <View style={styles.filterRow}>
                            {filters.map((f) => {
                                const selected = f.value === filter;
                                return (
                                    <TouchableOpacity
                                        key={f.value}
                                        style={[styles.filterChip, selected && styles.filterChipSelected]}
                                        onPress={() => setFilter(f.value)}
                                    >
                                        <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                                            {f.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Ionicons name="receipt-outline" size={56} color="#94a3b8" />
                            <Text style={styles.emptyText}>
                                {filter === 'ALL'
                                    ? isAdmin ? 'No orders yet.' : 'You have not reserved anything yet.'
                                    : 'No orders in this status.'}
                            </Text>
                        </View>
                    }
                />
            )}
        </View>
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
        paddingHorizontal: 20,
        paddingBottom: 18,
        paddingTop: (Platform.OS === 'android' ? StatusBar.currentHeight ?? 24 : 54) + 10,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    headerSub: {
        color: 'rgba(255,255,255,0.85)',
        fontSize: 13,
        marginTop: 4,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 20,
        paddingBottom: 40,
    },
    filterRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#fff',
    },
    filterChipSelected: {
        backgroundColor: '#16a34a',
        borderColor: '#16a34a',
    },
    filterText: {
        color: '#334155',
        fontSize: 13,
    },
    filterTextSelected: {
        color: '#fff',
        fontWeight: '600',
    },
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
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
        marginLeft: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    customerBox: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 6,
        marginTop: 12,
        padding: 10,
        borderRadius: 10,
        backgroundColor: '#f8fafc',
    },
    customerText: {
        fontSize: 14,
        color: '#334155',
        fontWeight: '600',
    },
    callButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginLeft: 'auto',
    },
    callText: {
        color: '#16a34a',
        fontSize: 13,
        fontWeight: '600',
    },
    amountRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 14,
    },
    amountText: {
        fontSize: 14,
        color: '#64748b',
    },
    total: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#16a34a',
    },
    date: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 6,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 14,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    collectButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#f0fdf4',
    },
    collectText: {
        color: '#16a34a',
        fontWeight: '600',
    },
    cancelButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 10,
        borderRadius: 10,
        backgroundColor: '#fef2f2',
    },
    cancelText: {
        color: '#dc2626',
        fontWeight: '600',
    },
    empty: {
        alignItems: 'center',
        marginTop: 60,
        gap: 12,
    },
    emptyText: {
        color: '#64748b',
        fontSize: 15,
        textAlign: 'center',
    },
});
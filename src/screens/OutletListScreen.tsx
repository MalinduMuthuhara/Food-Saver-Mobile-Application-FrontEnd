import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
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
import { outletApi } from '../services/api';
import { OUTLET_TYPES, Outlet, OutletInput, OutletType } from '../types/outlet';
import OutletFormModal from '../components/OutletFormModal';

const typeIcons: Record<OutletType, keyof typeof Ionicons.glyphMap> = {
    FOOD_CITY: 'cart-outline',
    GROCERY: 'basket-outline',
    BAKERY: 'cafe-outline',
};

function typeLabel(type: OutletType) {
    return OUTLET_TYPES.find((t) => t.value === type)?.label ?? type;
}

// ADMIN ta witharai me screen eka pennanne (MainScreen eke tab ekak widihata)
export default function OutletListScreen() {
    const { token, logout } = useAuth();

    const [outlets, setOutlets] = useState<Outlet[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingOutlet, setEditingOutlet] = useState<Outlet | null>(null);

    // Token eka expire wela nam logout karala login screen ekata yawanawa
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
            setOutlets(await outletApi.getAll(token));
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

    function openAddModal() {
        setEditingOutlet(null);
        setModalVisible(true);
    }

    function openEditModal(outlet: Outlet) {
        setEditingOutlet(outlet);
        setModalVisible(true);
    }

    function closeModal() {
        setModalVisible(false);
        setEditingOutlet(null);
    }

    async function handleSubmit(data: OutletInput): Promise<boolean> {
        if (!token) return false;
        try {
            if (editingOutlet) {
                await outletApi.update(editingOutlet._id, data, token);
            } else {
                await outletApi.create(data, token);
            }
            await loadData();
            return true;
        } catch (error) {
            handleApiError(error);
            return false;
        }
    }

    function confirmDelete(outlet: Outlet) {
        Alert.alert('Delete Outlet', `Are you sure you want to delete "${outlet.outletName}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    if (!token) return;
                    try {
                        await outletApi.remove(outlet._id, token);
                        await loadData();
                    } catch (error) {
                        // e.g. outlet ekata food items thiyenawanam backend eken message ekak enawa
                        handleApiError(error);
                    }
                },
            },
        ]);
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>Manage Outlets</Text>
                    <Text style={styles.headerSub}>{outlets.length} outlet(s)</Text>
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
                    data={outlets}
                    keyExtractor={(outlet) => outlet._id}
                    contentContainerStyle={styles.list}
                    renderItem={({ item }) => (
                        <View style={styles.card}>
                            <View style={styles.topRow}>
                                <View style={styles.iconCircle}>
                                    <Ionicons name={typeIcons[item.outletType]} size={22} color="#16a34a" />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.name}>{item.outletName}</Text>
                                    <View style={styles.typeBadge}>
                                        <Text style={styles.typeText}>{typeLabel(item.outletType)}</Text>
                                    </View>
                                </View>
                            </View>

                            <View style={styles.metaItem}>
                                <Ionicons name="location-outline" size={16} color="#64748b" />
                                <Text style={styles.metaText}>{item.district}</Text>
                            </View>
                            <View style={styles.metaItem}>
                                <Ionicons name="map-outline" size={16} color="#64748b" />
                                <Text style={styles.metaText}>{item.address}</Text>
                            </View>

                            <View style={styles.actions}>
                                <TouchableOpacity style={styles.editButton} onPress={() => openEditModal(item)}>
                                    <Ionicons name="create-outline" size={18} color="#16a34a" />
                                    <Text style={styles.editText}>Edit</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item)}>
                                    <Ionicons name="trash-outline" size={18} color="#dc2626" />
                                    <Text style={styles.deleteText}>Delete</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}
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
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Ionicons name="storefront-outline" size={56} color="#94a3b8" />
                            <Text style={styles.emptyText}>No outlets yet. Tap + to add one.</Text>
                        </View>
                    }
                />
            )}

            {!loading && (
                <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                    <Ionicons name="add" size={32} color="#fff" />
                </TouchableOpacity>
            )}

            <OutletFormModal
                visible={modalVisible}
                editingOutlet={editingOutlet}
                onClose={closeModal}
                onSubmit={handleSubmit}
            />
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
        paddingBottom: 100,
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
        alignItems: 'center',
        marginBottom: 12,
        gap: 12,
    },
    iconCircle: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    typeBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#f0fdf4',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
        marginTop: 4,
    },
    typeText: {
        color: '#15803d',
        fontSize: 12,
        fontWeight: '600',
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    metaText: {
        fontSize: 14,
        color: '#64748b',
        flex: 1,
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
    fab: {
        position: 'absolute',
        right: 22,
        bottom: 28,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#16a34a',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
    },
});
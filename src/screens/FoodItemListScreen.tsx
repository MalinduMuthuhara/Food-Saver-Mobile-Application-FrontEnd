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
import { foodItemApi, outletApi } from '../services/api';
import { FoodItem, FoodItemInput, Outlet } from '../types/foodItem';
import FoodItemCard from '../components/FoodItemCard';
import FoodItemFormModal from '../components/FoodItemFormModal';

export default function FoodItemListScreen() {
    const { user, token, logout } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const [items, setItems] = useState<FoodItem[]>([]);
    const [outlets, setOutlets] = useState<Outlet[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [editingItem, setEditingItem] = useState<FoodItem | null>(null);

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
            // ADMIN ta outlets ath one (add/edit form eke select karanna)
            const [foodItems, outletList] = await Promise.all([
                foodItemApi.getAll(token),
                isAdmin ? outletApi.getAll(token) : Promise.resolve([] as Outlet[]),
            ]);
            setItems(foodItems);
            setOutlets(outletList);
        } catch (error) {
            handleApiError(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, isAdmin, handleApiError]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    function openAddModal() {
        setEditingItem(null);
        setModalVisible(true);
    }

    function openEditModal(item: FoodItem) {
        setEditingItem(item);
        setModalVisible(true);
    }

    function closeModal() {
        setModalVisible(false);
        setEditingItem(null);
    }

    async function handleSubmit(data: FoodItemInput): Promise<boolean> {
        if (!token) return false;
        try {
            if (editingItem) {
                await foodItemApi.update(editingItem._id, data, token);
            } else {
                await foodItemApi.create(data, token);
            }
            await loadData();
            return true;
        } catch (error) {
            handleApiError(error);
            return false;
        }
    }

    function confirmDelete(item: FoodItem) {
        Alert.alert('Delete Item', `Are you sure you want to delete "${item.foodName}"?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    if (!token) return;
                    try {
                        await foodItemApi.remove(item._id, token);
                        await loadData();
                    } catch (error) {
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
                    <Text style={styles.hello}>Hello, {user?.userName}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{user?.role}</Text>
                    </View>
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
                    data={items}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    renderItem={({ item }) => (
                        <FoodItemCard
                            item={item}
                            isAdmin={isAdmin}
                            onEdit={openEditModal}
                            onDelete={confirmDelete}
                        />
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
                    ListHeaderComponent={
                        <Text style={styles.sectionTitle}>
                            {isAdmin ? 'Manage Food Items' : 'Available Deals'}
                        </Text>
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <Ionicons name="fast-food-outline" size={56} color="#94a3b8" />
                            <Text style={styles.emptyText}>
                                {isAdmin ? 'No food items yet. Tap + to add one.' : 'No deals available right now.'}
                            </Text>
                        </View>
                    }
                />
            )}

            {/* Add button: ADMIN ta witharai */}
            {isAdmin && !loading && (
                <TouchableOpacity style={styles.fab} onPress={openAddModal}>
                    <Ionicons name="add" size={32} color="#fff" />
                </TouchableOpacity>
            )}

            {isAdmin && (
                <FoodItemFormModal
                    visible={modalVisible}
                    editingItem={editingItem}
                    outlets={outlets}
                    onClose={closeModal}
                    onSubmit={handleSubmit}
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
    hello: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    roleBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
        marginTop: 6,
    },
    roleText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold',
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
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 14,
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
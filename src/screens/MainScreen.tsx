import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import FoodItemListScreen from './FoodItemListScreen';
import OutletListScreen from './OutletListScreen';
import OrderListScreen from './OrderListScreen';

type TabKey = 'FOOD' | 'OUTLET' | 'ORDER';

interface TabItem {
    key: TabKey;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconOutline: keyof typeof Ionicons.glyphMap;
}

const adminTabs: TabItem[] = [
    { key: 'FOOD', label: 'Food Items', icon: 'fast-food', iconOutline: 'fast-food-outline' },
    { key: 'OUTLET', label: 'Outlets', icon: 'storefront', iconOutline: 'storefront-outline' },
    { key: 'ORDER', label: 'Orders', icon: 'receipt', iconOutline: 'receipt-outline' },
];

const customerTabs: TabItem[] = [
    { key: 'FOOD', label: 'Deals', icon: 'fast-food', iconOutline: 'fast-food-outline' },
    { key: 'ORDER', label: 'My Orders', icon: 'receipt', iconOutline: 'receipt-outline' },
];

export default function MainScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const [tab, setTab] = useState<TabKey>('FOOD');

    const tabs = user?.role === 'ADMIN' ? adminTabs : customerTabs;

    return (
        <View style={styles.container}>
            {/* Tab ekak maru karanakota screen eka ayeth load wenawa (fresh data) */}
            <View style={styles.content}>
                {tab === 'FOOD' && <FoodItemListScreen />}
                {tab === 'OUTLET' && user?.role === 'ADMIN' && <OutletListScreen />}
                {tab === 'ORDER' && <OrderListScreen />}
            </View>

            {/* Navigation bar eka yatin hiswenna epa, safe area eka use karanawa */}
            <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) + 6 }]}>
                {tabs.map((t) => {
                    const active = tab === t.key;
                    return (
                        <TouchableOpacity key={t.key} style={styles.tab} onPress={() => setTab(t.key)}>
                            <Ionicons
                                name={active ? t.icon : t.iconOutline}
                                size={24}
                                color={active ? '#16a34a' : '#94a3b8'}
                            />
                            <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0fdf4',
    },
    content: {
        flex: 1,
    },
    tabBar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e2e8f0',
        paddingTop: 8,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        gap: 2,
    },
    tabText: {
        fontSize: 12,
        color: '#94a3b8',
        fontWeight: '600',
    },
    tabTextActive: {
        color: '#16a34a',
    },
});
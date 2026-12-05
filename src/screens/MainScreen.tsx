import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import FoodItemListScreen from './FoodItemListScreen';
import OutletListScreen from './OutletListScreen';

type Tab = 'FOOD' | 'OUTLET';

export default function MainScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const [tab, setTab] = useState<Tab>('FOOD');

    if (user?.role !== 'ADMIN') {
        return <FoodItemListScreen />;
    }

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                {tab === 'FOOD' ? <FoodItemListScreen /> : <OutletListScreen />}
            </View>

            {/* Navigation bar eka yatin hiswenna epa, safe area eka use karanawa */}
            <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) + 6 }]}>
                <TouchableOpacity style={styles.tab} onPress={() => setTab('FOOD')}>
                    <Ionicons
                        name={tab === 'FOOD' ? 'fast-food' : 'fast-food-outline'}
                        size={24}
                        color={tab === 'FOOD' ? '#16a34a' : '#94a3b8'}
                    />
                    <Text style={[styles.tabText, tab === 'FOOD' && styles.tabTextActive]}>Food Items</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.tab} onPress={() => setTab('OUTLET')}>
                    <Ionicons
                        name={tab === 'OUTLET' ? 'storefront' : 'storefront-outline'}
                        size={24}
                        color={tab === 'OUTLET' ? '#16a34a' : '#94a3b8'}
                    />
                    <Text style={[styles.tabText, tab === 'OUTLET' && styles.tabTextActive]}>Outlets</Text>
                </TouchableOpacity>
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
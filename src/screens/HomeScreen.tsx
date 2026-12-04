import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import CustomButton from '../components/CustomButton';

export default function HomeScreen() {
    const { user, logout } = useAuth();
    const [loading, setLoading] = useState(false);

    async function handleLogout() {
        try {
            setLoading(true);
            await logout();
        } catch (error) {
            Alert.alert('Error', 'Logout Failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={style.container}>
            <View style={style.card}>
                <View style={style.iconCircle}>
                    <Ionicons name="checkmark-circle" size={48} color="#16a34a" />
                </View>
                <Text style={style.title}>Login Successful!</Text>
                <Text style={style.name}>Hello, {user?.userName}</Text>
                <Text style={style.info}>{user?.email}</Text>
                <Text style={style.role}>{user?.role}</Text>

                <View style={{ height: 24 }} />
                <CustomButton title="Logout" onPress={handleLogout} loading={loading} />
            </View>
        </View>
    );
}

const style = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0fdf4',
        justifyContent: 'center',
        padding: 22,
    },
    card: {
        backgroundColor: '#fff',
        padding: 28,
        borderRadius: 20,
        alignItems: 'center',
        elevation: 5,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#15803d',
    },
    name: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1e293b',
        marginTop: 12,
    },
    info: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 4,
    },
    role: {
        marginTop: 10,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#16a34a',
        backgroundColor: '#dcfce7',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
        overflow: 'hidden',
    },
});
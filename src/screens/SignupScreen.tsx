import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Alert,
    Keyboard,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

interface SignupScreenProps {
    onGoToLogin: () => void;
}

export default function SignupScreen({ onGoToLogin }: SignupScreenProps) {
    const { signup } = useAuth();
    const [userName, setUserName] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const showSub = Keyboard.addListener(showEvent, (e) => setKeyboardHeight(e.endCoordinates.height));
        const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    async function handleSignup() {
        if (!userName.trim() || !phoneNumber.trim() || !email.trim() || !password || !confirmPassword) {
            Alert.alert('Error', 'Please Fill All Fields');
            return;
        }

        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            Alert.alert('Error', 'Please Enter a Valid Email');
            return;
        }

        if (!/^0\d{9}$/.test(phoneNumber.trim())) {
            Alert.alert('Error', 'Phone Number Should be 10 Digits (e.g. 0771234567)');
            return;
        }

        if (password.length < 8) {
            Alert.alert('Error', 'Password Should be at least 8 Characters');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        try {
            Keyboard.dismiss();
            setLoading(true);
            await signup({
                userName: userName.trim(),
                phoneNumber: phoneNumber.trim(),
                email: email.trim().toLowerCase(),
                password,
            });
            // signup eka success unama auto login wela Home screen ekata yanawa
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Sign Up Failed');
        } finally {
            setLoading(false);
        }
    }

    return (
        <View style={style.container}>
            <ScrollView
                contentContainerStyle={[style.scroll, { paddingBottom: 30 + keyboardHeight }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={style.header}>
                    <View style={style.logoCircle}>
                        <Ionicons name="leaf" size={34} color="#16a34a" />
                    </View>
                    <Text style={style.appName}>Food Saver</Text>
                    <Text style={style.tagline}>Join us and start saving food today</Text>
                </View>

                {/* Signup Card */}
                <View style={style.card}>
                    <Text style={style.title}>Create Account</Text>
                    <Text style={style.subtitle}>Register to get started</Text>

                    <CustomInput
                        label="Full Name"
                        placeholder="Enter your Name"
                        value={userName}
                        onChangeText={setUserName}
                        icon="person-outline"
                        autoCapitalize="words"
                    />
                    <CustomInput
                        label="Phone Number"
                        placeholder="Enter your Phone Number"
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                        icon="call-outline"
                    />
                    <CustomInput
                        label="Email Address"
                        placeholder="Enter your Email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        icon="mail-outline"
                    />
                    <CustomInput
                        label="Password"
                        placeholder="At least 8 characters"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        icon="lock-closed-outline"
                    />
                    <CustomInput
                        label="Confirm Password"
                        placeholder="Re-enter your Password"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry
                        icon="lock-closed-outline"
                    />

                    <View style={{ height: 6 }} />
                    <CustomButton title="Sign Up" onPress={handleSignup} loading={loading} />

                    <View style={style.footer}>
                        <Text style={style.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={onGoToLogin}>
                            <Text style={style.link}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const style = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0fdf4',
    },

    scroll: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 22,
    },

    header: {
        alignItems: 'center',
        marginBottom: 22,
        marginTop: 20,
    },

    logoCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },

    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#15803d',
    },

    tagline: {
        fontSize: 13,
        color: '#64748b',
        marginTop: 4,
        textAlign: 'center',
    },

    card: {
        backgroundColor: '#ffffff',
        padding: 24,
        borderRadius: 20,
        elevation: 5,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },

    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1e293b',
        textAlign: 'center',
    },

    subtitle: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 24,
    },

    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 22,
    },

    footerText: {
        color: '#64748b',
        fontSize: 14,
    },

    link: {
        color: '#16a34a',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
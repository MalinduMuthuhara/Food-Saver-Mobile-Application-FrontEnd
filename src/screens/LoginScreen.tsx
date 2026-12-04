import React, { useEffect, useRef, useState } from 'react';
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

interface LoginScreenProps {
    onGoToSignup: () => void;
}



export default function LoginScreen({ onGoToSignup }: LoginScreenProps) {
    const {login} = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

        const showSub = Keyboard.addListener(showEvent, (e) => {
            setKeyboardHeight(e.endCoordinates.height);
            setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
        });
        const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardHeight(0));

        return () => {
            showSub.remove();
            hideSub.remove();
        };
    }, []);

    async function handleLogin() {
        if (!email.trim() || !password) {
            Alert.alert('Error', 'Please Fill All Fields');
            return;
        }
        try {
            Keyboard.dismiss();
            setLoading(true);
            await login({ email: email.trim().toLowerCase(), password });
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Login Failed');
        } finally {
            setLoading(false);
        }
    }

    
    function handleForgotPassword() {
        Alert.alert('Forgot Password', 'This Feature is Coming Soon');
    }

    function handleGoogleLogin() {
        Alert.alert('Google Sign-In', 'This Feature is Coming Soon');
    }

    return (
        <View style={style.container}>
            <ScrollView
                ref={scrollRef}
                contentContainerStyle={[style.scroll, { paddingBottom: 30 + keyboardHeight }]}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View style={style.header}>
                    <View style={style.logoCircle}>
                        <Ionicons name="leaf" size={38} color="#16a34a" />
                    </View>
                    <Text style={style.appName}>Food Saver</Text>
                    <Text style={style.tagline}>Save Food. Save Money. Save the Planet.</Text>
                </View>

                {/* Login Card */}
                <View style={style.card}>
                    <Text style={style.title}>Welcome Back!</Text>
                    <Text style={style.subtitle}>Login to find great deals near you</Text>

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
                        placeholder="Enter your Password"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        icon="lock-closed-outline"
                    />

                    <TouchableOpacity style={style.forgotWrapper} onPress={handleForgotPassword}>
                        <Text style={style.forgotText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <CustomButton
                        title="Login"
                        onPress={handleLogin}
                        loading={loading}
                    />

                    {/* Divider */}
                    <View style={style.dividerRow}>
                        <View style={style.dividerLine} />
                        <Text style={style.dividerText}>OR</Text>
                        <View style={style.dividerLine} />
                    </View>

                    {/* Google Button */}
                    <TouchableOpacity style={style.googleButton} onPress={handleGoogleLogin}>
                        <Ionicons name="logo-google" size={20} color="#ea4335" />
                        <Text style={style.googleText}>Continue with Google</Text>
                    </TouchableOpacity>

                    <View style={style.footer}>
                        <Text style={style.footerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={onGoToSignup}>
                         <Text style={style.link}>Sign Up</Text>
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
        marginBottom: 26,
    },

    logoCircle: {
        width: 78,
        height: 78,
        borderRadius: 39,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },

    appName: {
        fontSize: 32,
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

    forgotWrapper: {
        alignSelf: 'flex-end',
        marginBottom: 20,
        marginTop: -4,
    },

    forgotText: {
        color: '#16a34a',
        fontWeight: '600',
        fontSize: 14,
    },

    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },

    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e2e8f0',
    },

    dividerText: {
        marginHorizontal: 12,
        color: '#94a3b8',
        fontSize: 13,
        fontWeight: '600',
    },

    googleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        padding: 14,
        backgroundColor: '#fff',
    },

    googleText: {
        color: '#334155',
        fontSize: 16,
        fontWeight: '600',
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

import React, { useEffect, useState } from 'react';
import {
    Alert,
    Keyboard,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import useKeyboardHeight from '../hooks/useKeyboardHeight';
import { authApi } from '../services/api';

interface ForgotPasswordScreenProps {
    onGoToLogin: () => void;
}

type Step = 'EMAIL' | 'RESET';

const RESEND_SECONDS = 60;

export default function ForgotPasswordScreen({ onGoToLogin }: ForgotPasswordScreenProps) {
    const keyboardHeight = useKeyboardHeight();

    const [step, setStep] = useState<Step>('EMAIL');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState(0);

    // "Resend code" eka thappara 60k indala witharai
    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft]);

    // Step 1: email ekata code eka yawanawa (resend walatath me function ekama)
    async function handleSendCode(isResend = false) {
        const cleanEmail = email.trim().toLowerCase();

        if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
            Alert.alert('Error', 'Please Enter a Valid Email');
            return;
        }

        try {
            Keyboard.dismiss();
            setLoading(true);
            await authApi.forgotPassword({ email: cleanEmail });
            setEmail(cleanEmail);
            setSecondsLeft(RESEND_SECONDS);
            setStep('RESET');
            if (isResend) {
                Alert.alert('Code Sent', 'If this email is registered, a new code has been sent.');
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Something went Wrong');
        } finally {
            setLoading(false);
        }
    }

    // Step 2: code eka + aluth password eka
    async function handleResetPassword() {
        if (!/^\d{6}$/.test(otp)) {
            Alert.alert('Error', 'Please Enter the 6 Digit Code');
            return;
        }
        if (newPassword.length < 8) {
            Alert.alert('Error', 'Password Should be at least 8 Characters');
            return;
        }
        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        try {
            Keyboard.dismiss();
            setLoading(true);
            await authApi.resetPassword({ email, otp, newPassword });
            Alert.alert('Password Reset', 'Your password has been reset. Please login with your new password.', [
                { text: 'Login', onPress: onGoToLogin },
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Something went Wrong');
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
                        <Ionicons name="lock-open-outline" size={36} color="#16a34a" />
                    </View>
                    <Text style={style.appName}>Food Saver</Text>
                </View>

                <View style={style.card}>
                    {step === 'EMAIL' ? (
                        <>
                            <Text style={style.title}>Forgot Password?</Text>
                            <Text style={style.subtitle}>
                                Enter your email and we will send you a 6 digit code to reset your password
                            </Text>

                            <CustomInput
                                label="Email Address"
                                placeholder="Enter your Email"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                icon="mail-outline"
                            />

                            <CustomButton
                                title="Send Reset Code"
                                onPress={() => handleSendCode(false)}
                                loading={loading}
                            />
                        </>
                    ) : (
                        <>
                            <Text style={style.title}>Reset Password</Text>
                            <Text style={style.subtitle}>
                                Enter the 6 digit code sent to {email} and choose a new password
                            </Text>

                            <CustomInput
                                label="Reset Code"
                                placeholder="6 digit code"
                                value={otp}
                                onChangeText={(text) => setOtp(text.replace(/\D/g, '').slice(0, 6))}
                                keyboardType="number-pad"
                                icon="keypad-outline"
                            />
                            <CustomInput
                                label="New Password"
                                placeholder="At least 8 characters"
                                value={newPassword}
                                onChangeText={setNewPassword}
                                secureTextEntry
                                icon="lock-closed-outline"
                            />
                            <CustomInput
                                label="Confirm New Password"
                                placeholder="Re-enter your new Password"
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry
                                icon="lock-closed-outline"
                            />

                            <View style={{ height: 6 }} />
                            <CustomButton
                                title="Reset Password"
                                onPress={handleResetPassword}
                                loading={loading}
                            />

                            <View style={style.linkRow}>
                                <TouchableOpacity
                                    onPress={() => handleSendCode(true)}
                                    disabled={secondsLeft > 0 || loading}
                                >
                                    <Text style={[style.link, secondsLeft > 0 && style.linkDisabled]}>
                                        {secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : 'Resend code'}
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    onPress={() => {
                                        setStep('EMAIL');
                                        setOtp('');
                                        setNewPassword('');
                                        setConfirmPassword('');
                                    }}
                                >
                                    <Text style={style.link}>Change email</Text>
                                </TouchableOpacity>
                            </View>
                        </>
                    )}

                    <View style={style.footer}>
                        <Text style={style.footerText}>Remember your password? </Text>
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
    },

    logoCircle: {
        width: 76,
        height: 76,
        borderRadius: 38,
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
        marginTop: 8,
        marginBottom: 24,
    },

    linkRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 18,
    },

    link: {
        color: '#16a34a',
        fontWeight: 'bold',
        fontSize: 14,
    },

    linkDisabled: {
        color: '#94a3b8',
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
});
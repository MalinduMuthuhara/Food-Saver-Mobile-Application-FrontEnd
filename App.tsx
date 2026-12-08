import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import MainScreen from './src/screens/MainScreen';

type AuthScreen = 'LOGIN' | 'SIGNUP' | 'FORGOT';

function Root() {
  const { user, loading } = useAuth();
  const [screen, setScreen] = useState<AuthScreen>('LOGIN');

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  // Login wela nam MainScreen (ADMIN ta tabs, CUSTOMER ta Deals + My Orders)
  if (user) {
    return <MainScreen />;
  }

  if (screen === 'SIGNUP') {
    return <SignupScreen onGoToLogin={() => setScreen('LOGIN')} />;
  }

  if (screen === 'FORGOT') {
    return <ForgotPasswordScreen onGoToLogin={() => setScreen('LOGIN')} />;
  }

  return (
    <LoginScreen
      onGoToSignup={() => setScreen('SIGNUP')}
      onGoToForgotPassword={() => setScreen('FORGOT')}
    />
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Root />
        <StatusBar style="auto" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
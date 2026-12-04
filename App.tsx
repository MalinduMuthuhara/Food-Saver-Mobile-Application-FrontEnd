import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import FoodItemListScreen from './src/screens/FoodItemListScreen';

function Root() {
  const { user, loading } = useAuth();
  const [showSignup, setShowSignup] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  // Login wela nam FoodItem screen eka (ADMIN ta manage, CUSTOMER ta balanna witharai)
  if (user) {
    return <FoodItemListScreen />;
  }

  return showSignup ? (
    <SignupScreen onGoToLogin={() => setShowSignup(false)} />
  ) : (
    <LoginScreen onGoToSignup={() => setShowSignup(true)} />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
      <StatusBar style="auto" />
    </AuthProvider>
  );
}
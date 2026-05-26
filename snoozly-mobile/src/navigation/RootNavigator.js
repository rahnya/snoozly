import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

import AuthStack from './AuthStack';
import OnboardingStack from './OnboardingStack';
import MainNavigator from './MainNavigator';

const Stack = createNativeStackNavigator();

// React Navigation v7 — le theme custom doit inclure `fonts`
const SnoozlyTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.navy,
    background: colors.cream,
    card: colors.cream,
    text: colors.ink,
    border: colors.creamDeep,
    notification: colors.copper,
  },
  fonts: DefaultTheme.fonts, // requis en v7
};

export default function RootNavigator() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={colors.copper} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={SnoozlyTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : !user?.onboardingDone ? (
          <Stack.Screen name="Onboarding" component={OnboardingStack} />
        ) : (
          <Stack.Screen name="Main" component={MainNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

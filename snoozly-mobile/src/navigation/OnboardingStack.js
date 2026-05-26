import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import OnboardingDoneScreen from '../screens/onboarding/OnboardingDoneScreen';

const Stack = createNativeStackNavigator();

export default function OnboardingStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        gestureEnabled: false,
      }}
    >
      <Stack.Screen name="OnboardingMain" component={OnboardingScreen} />
      <Stack.Screen name="OnboardingDone" component={OnboardingDoneScreen} />
    </Stack.Navigator>
  );
}

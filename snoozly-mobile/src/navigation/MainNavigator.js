import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';

import HomeScreen from '../screens/main/HomeScreen';
import FindScreen from '../screens/main/FindScreen';
import NapsScreen from '../screens/main/NapsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import ProfileEditScreen from '../screens/main/ProfileEditScreen';
import SupportScreen from '../screens/main/SupportScreen';
import PaymentScreen from '../screens/main/PaymentScreen';
import PrivacyScreen from '../screens/main/PrivacyScreen';
import IntegrationsScreen from '../screens/main/IntegrationsScreen';
import CapsuleDetailScreen from '../screens/main/CapsuleDetailScreen';

import ReserveScreen from '../screens/reserve/ReserveScreen';
import ConfirmScreen from '../screens/reserve/ConfirmScreen';
import AccessScreen from '../screens/reserve/AccessScreen';

import BreathScreen from '../screens/session/BreathScreen';
import AmbianceScreen from '../screens/session/AmbianceScreen';
import SessionScreen from '../screens/session/SessionScreen';
import WakeupScreen from '../screens/session/WakeupScreen';
import ExitScreen from '../screens/session/ExitScreen';

import { colors, type } from '../theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabBarIcon({ name, focused }) {
  return (
    <View style={[tabStyles.iconWrap, focused && tabStyles.iconWrapActive]}>
      <Feather name={name} size={20} color={focused ? colors.cream : colors.inkMuted} />
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.creamLight,
          borderTopColor: colors.creamDeep,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarActiveTintColor: colors.copper,
        tabBarInactiveTintColor: colors.inkMuted,
        tabBarLabelStyle: {
          ...type.labelXS,
          fontSize: 9,
          marginTop: 4,
        },
        tabBarIcon: ({ focused }) => {
          const icons = {
            Home: 'home',
            Find: 'map',
            Naps: 'list',
            Profile: 'user',
          };
          return <TabBarIcon name={icons[route.name]} focused={focused} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'ACCUEIL' }} />
      <Tab.Screen name="Find" component={FindScreen} options={{ tabBarLabel: 'RÉSERVER' }} />
      <Tab.Screen name="Naps" component={NapsScreen} options={{ tabBarLabel: 'SIESTES' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'PROFIL' }} />
    </Tab.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="CapsuleDetail" component={CapsuleDetailScreen} />
      <Stack.Screen name="Reserve" component={ReserveScreen} />
      <Stack.Screen name="Confirm" component={ConfirmScreen} />
      <Stack.Screen name="Access" component={AccessScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="Breath" component={BreathScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="Ambiance" component={AmbianceScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="Session" component={SessionScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="Wakeup" component={WakeupScreen} options={{ animation: 'fade', gestureEnabled: false }} />
      <Stack.Screen name="Exit" component={ExitScreen} options={{ animation: 'fade' }} />
      <Stack.Screen name="ProfileEdit" component={ProfileEditScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
      <Stack.Screen name="Payment" component={PaymentScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="Integrations" component={IntegrationsScreen} />
    </Stack.Navigator>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: 38, height: 38,
    borderRadius: 19,
  },
  iconWrapActive: {
    backgroundColor: colors.copper,
  },
  activeBar: {
    // legacy - no longer used (kept to avoid breaking)
    position: 'absolute',
    top: -4,
    width: 14,
    height: 2,
    backgroundColor: colors.copper,
  },
});

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Font from 'expo-font';

import {
  LeagueSpartan_400Regular,
  LeagueSpartan_500Medium,
  LeagueSpartan_600SemiBold,
  LeagueSpartan_700Bold,
} from '@expo-google-fonts/league-spartan';
import {
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from '@expo-google-fonts/manrope';
import {
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_500Medium,
  CormorantGaramond_300Light_Italic,
} from '@expo-google-fonts/cormorant-garamond';

import { AuthProvider } from './src/context/AuthContext';
import RootNavigator from './src/navigation/RootNavigator';
import Snoo from './src/components/Snoo';
import { colors } from './src/theme';

// Mapping noms custom Snoozly → fichiers Google Fonts
const FONT_MAP = {
  'LeagueSpartan-Regular':         LeagueSpartan_400Regular,
  'LeagueSpartan-Medium':          LeagueSpartan_500Medium,
  'LeagueSpartan-SemiBold':        LeagueSpartan_600SemiBold,
  'LeagueSpartan-Bold':            LeagueSpartan_700Bold,
  'Manrope-Light':                 Manrope_300Light,
  'Manrope-Regular':               Manrope_400Regular,
  'Manrope-Medium':                Manrope_500Medium,
  'Manrope-SemiBold':              Manrope_600SemiBold,
  'Manrope-Bold':                  Manrope_700Bold,
  'CormorantGaramond-Regular':     CormorantGaramond_400Regular,
  'CormorantGaramond-Italic':      CormorantGaramond_400Regular_Italic,
  'CormorantGaramond-Medium':      CormorantGaramond_500Medium,
  'CormorantGaramond-LightItalic': CormorantGaramond_300Light_Italic,
};

export default function App() {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        await Font.loadAsync(FONT_MAP);
      } catch (err) {
        console.warn('[Fonts] Échec chargement :', err?.message || err);
      } finally {
        setFontsLoaded(true);
      }
    })();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={styles.splash}>
        <Snoo variant="focus" size={140} animation="breathe" />
        <View style={{ marginTop: 28, alignItems: 'center' }}>
          <Text style={styles.splashLogo}>
            Snoo<Text style={styles.splashZ}>z</Text>ly
          </Text>
          <Text style={styles.splashTag}>▸ TON ÉNERGIE, RECHARGÉE</Text>
        </View>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="auto" />
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashLogo: {
    color: colors.cream,
    fontSize: 54,
    letterSpacing: -2,
    fontWeight: '700',
    fontFamily: 'System',
  },
  splashZ: {
    color: colors.copperPale,
    transform: [{ rotate: '-5deg' }],
  },
  splashTag: {
    color: colors.copperPale,
    fontSize: 10,
    letterSpacing: 4,
    marginTop: 4,
    fontWeight: '600',
  },
});

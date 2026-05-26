import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Mire from '../../components/Mire';
import Snoo from '../../components/Snoo';
import { colors, type, spacing } from '../../theme';

const PHASES = [
  { txt: 'Inspire doucement…', step: '▸ ÉTAPE 1 / 3', pct: 33 },
  { txt: 'Retiens…', step: '▸ ÉTAPE 2 / 3', pct: 66 },
  { txt: 'Expire lentement…', step: '▸ ÉTAPE 3 / 3', pct: 100 },
];

export default function BreathScreen({ navigation, route }) {
  const { reservationId } = route.params || {};
  const [phase, setPhase] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 700, useNativeDriver: true }).start();

    const timer = setTimeout(() => {
      if (phase < PHASES.length - 1) {
        Animated.timing(fade, { toValue: 0, duration: 400, useNativeDriver: true }).start(() => {
          setPhase((p) => p + 1);
        });
      } else {
        // Breath terminé → Session direct (le chrono démarre)
        navigation.replace('Session', { reservationId });
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <Pressable
          onPress={() => navigation.replace('Session', { reservationId })}
          style={styles.skip}
        >
          <Text style={styles.skipText}>PASSER</Text>
        </Pressable>

        <View style={styles.content}>
          <View style={styles.orb}>
            <Mire size={220} color={colors.copper} variant="breathe" strokeWidth={2} />
            <View style={styles.orbInner} pointerEvents="none">
              <Snoo variant="focus" size={90} animation="breathe" />
            </View>
          </View>

          <Animated.View style={{ opacity: fade, alignItems: 'center', marginTop: 40 }}>
            <Text style={styles.label}>{PHASES[phase].txt}</Text>
            <Text style={styles.step}>{PHASES[phase].step}</Text>
          </Animated.View>
        </View>

        <View style={styles.progress}>
          <View style={[styles.progressBar, { width: `${PHASES[phase].pct}%` }]} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.capBg },
  skip: {
    position: 'absolute', top: 50, right: spacing.lg,
    padding: 8, zIndex: 10,
  },
  skipText: { ...type.labelS, color: 'rgba(244,235,213,0.4)' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  orb: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  orbInner: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: 'CormorantGaramond-Italic', fontSize: 28, color: colors.cream, textAlign: 'center', marginBottom: 14 },
  step: { ...type.labelS, color: 'rgba(244,235,213,0.35)' },
  progress: {
    height: 1,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    backgroundColor: 'rgba(244,235,213,0.1)',
  },
  progressBar: { height: '100%', backgroundColor: colors.copper },
});

import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { reservationsApi } from '../../api/client';
import { colors, type, spacing, radius } from '../../theme';

export default function WakeupScreen({ navigation, route }) {
  const { user } = useAuth();
  const { reservationId } = route.params || {};
  const [duration, setDuration] = useState(null); // minutes effectives

  const [phase, setPhase] = useState(0); // 0 → 3
  const gradientAnim = useRef(new Animated.Value(0)).current;
  const sunAnim = useRef(new Animated.Value(0)).current;
  const msgAnim = useRef(new Animated.Value(0)).current;
  const ctaAnim = useRef(new Animated.Value(0)).current;

  // Charge la réservation pour avoir la durée effective
  useEffect(() => {
    if (!reservationId) return;
    reservationsApi.get(reservationId).then(({ data }) => {
      setDuration(data.reservation.duration || 30);
    }).catch(() => setDuration(30));
  }, [reservationId]);

  useEffect(() => {
    // Phase 1 - lumière monte
    const t1 = setTimeout(() => {
      setPhase(1);
      Animated.parallel([
        Animated.timing(gradientAnim, { toValue: 0.7, duration: 3000, easing: Easing.in(Easing.ease), useNativeDriver: false }),
        Animated.timing(sunAnim, { toValue: 0.65, duration: 4000, easing: Easing.out(Easing.ease), useNativeDriver: true }),
      ]).start();
    }, 200);

    // Phase 2 - message apparaît
    const t2 = setTimeout(() => {
      setPhase(2);
      Animated.parallel([
        Animated.timing(msgAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(gradientAnim, { toValue: 1, duration: 2000, useNativeDriver: false }),
        Animated.timing(sunAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ]).start();
    }, 3500);

    // Phase 3 - CTA
    const t3 = setTimeout(() => {
      setPhase(3);
      Animated.timing(ctaAnim, { toValue: 1, duration: 1500, useNativeDriver: true }).start();
    }, 5500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  const sunTranslateY = sunAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -60],
  });

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Animated gradient overlay */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: gradientAnim }]}>
        <LinearGradient
          colors={[colors.capBgDeep, colors.capBgDeep, 'rgba(90,53,32,0.4)', colors.copper]}
          locations={[0, 0.4, 0.7, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Sun */}
      <Animated.View
        style={[
          styles.sun,
          {
            opacity: sunAnim,
            transform: [{ translateY: sunTranslateY }, { translateX: -170 }],
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(255,210,160,0.85)', 'rgba(175,118,71,0.5)', 'transparent']}
          style={styles.sunGradient}
        />
      </Animated.View>

      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.phaseInd}>
          <Text style={styles.phaseText}>▸ PHASE {phase} / 3 · {phase === 0 ? 'LUMIÈRE' : phase === 1 ? 'LUMIÈRE' : phase === 2 ? 'RÉVEIL' : 'RETOUR'}</Text>
        </View>

        <View style={styles.content}>
          <Animated.View style={{ opacity: msgAnim, alignItems: 'center' }}>
            <Text style={styles.greet}>
              {phase >= 2 ? `Belle sieste,\n${user?.firstName || 'toi'}.` : 'Doucement…'}
            </Text>
            <Text style={styles.stat}>
              {phase >= 2
                ? `▸ TU T'ES REPOSÉ ${duration || 30} MIN`
                : '▸ LE JOUR REVIENT'}
            </Text>
          </Animated.View>
        </View>

        <Animated.View style={[styles.ctaWrap, { opacity: ctaAnim }]}>
          <Pressable
            style={styles.cta}
            onPress={() => navigation.replace('Exit', { reservationId })}
          >
            <Feather name="log-out" size={18} color={colors.ink} />
            <Text style={styles.ctaText}>J'ai quitté la capsule</Text>
          </Pressable>
          <Text style={styles.ctaHint}>Confirme ta sortie pour libérer la capsule</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.capBgDeep, overflow: 'hidden' },
  sun: {
    position: 'absolute',
    bottom: -150,
    left: '50%',
    width: 340, height: 340,
    borderRadius: 170,
  },
  sunGradient: { width: '100%', height: '100%', borderRadius: 170 },
  phaseInd: {
    position: 'absolute',
    top: 60, right: spacing.lg,
    zIndex: 3,
  },
  phaseText: { ...type.labelXS, color: 'rgba(244,235,213,0.3)' },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  greet: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 42, color: colors.cream, textAlign: 'center', lineHeight: 42, marginBottom: 16, letterSpacing: -0.8 },
  stat: { ...type.labelS, color: 'rgba(244,235,213,0.55)' },
  ctaWrap: { padding: spacing.lg },
  cta: {
    backgroundColor: 'rgba(244,235,213,0.95)',
    paddingVertical: 16,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  ctaText: { ...type.button, color: colors.ink },
  ctaHint: {
    ...type.labelXS,
    color: 'rgba(244,235,213,0.5)',
    textAlign: 'center',
    marginTop: 10,
  },
});

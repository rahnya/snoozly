import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../../components/Button';
import QRPattern from '../../components/QRPattern';
import { reservationsApi } from '../../api/client';
import { colors, type, spacing } from '../../theme';

export default function AccessScreen({ navigation, route }) {
  const { reservationId } = route.params || {};
  const [reservation, setReservation] = useState(null);

  useEffect(() => {
    reservationsApi.get(reservationId).then(({ data }) => setReservation(data.reservation));
  }, [reservationId]);

  const handleStart = async () => {
    try {
      await reservationsApi.start(reservationId);
    } catch (err) {
      console.warn(err);
    }
    navigation.navigate('Breath', { reservationId });
  };

  if (!reservation) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Feather name="arrow-left" size={20} color={colors.cream} />
        </Pressable>

        <View style={styles.content}>
          <View style={styles.head}>
            <View style={styles.tag}>
              <View style={styles.tagDot} />
              <Text style={styles.tagText}>CAPSULE PRÊTE</Text>
            </View>
            <Text style={styles.name}>{reservation.capsule?.name}.</Text>
            <Text style={styles.loc}>
              {reservation.capsule?.location?.floor?.toUpperCase()} · {reservation.capsule?.location?.wing?.toUpperCase()}
            </Text>
          </View>

          <View style={styles.qrWrap}>
            <View style={styles.qrFrame}>
              {/* Corners */}
              <View style={[styles.corner, styles.cornerTL]} />
              <View style={[styles.corner, styles.cornerTR]} />
              <View style={[styles.corner, styles.cornerBL]} />
              <View style={[styles.corner, styles.cornerBR]} />

              <QRPattern size={180} dark={false} />
            </View>
            <Text style={styles.code}>
              {reservation.accessCode.split('').join(' ')}
            </Text>
            <Text style={styles.hint}>▸ SCANNE À LA PORTE{'\n'}OU ENTRE LE CODE</Text>
          </View>

          <View style={styles.bottom}>
            <Button
              label="Démarrer ma sieste"
              variant="copper"
              onPress={handleStart}
              iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
            />
            <Text style={styles.timer}>
              ⏱ VALIDE ENCORE <Text style={styles.timerAccent}>30 MIN</Text>
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.capBg },
  back: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(244,235,213,0.08)',
    borderWidth: 1, borderColor: 'rgba(244,235,213,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginLeft: spacing.sm, marginTop: spacing.xs,
  },
  content: { flex: 1, padding: spacing.lg, paddingBottom: spacing.xl },
  head: { marginTop: spacing.xl },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  tagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.copper },
  tagText: { ...type.labelS, color: colors.copper },
  name: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 54, color: colors.cream, lineHeight: 50, marginBottom: 6, letterSpacing: -1.4 },
  loc: { ...type.labelS, color: 'rgba(244,235,213,0.5)' },

  qrWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  qrFrame: {
    padding: 24,
    backgroundColor: 'rgba(193,134,80,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(193,134,80,0.25)',
    position: 'relative',
  },
  corner: {
    position: 'absolute', width: 22, height: 22,
    borderColor: colors.copper,
  },
  cornerTL: { top: -1, left: -1, borderTopWidth: 2, borderLeftWidth: 2 },
  cornerTR: { top: -1, right: -1, borderTopWidth: 2, borderRightWidth: 2 },
  cornerBL: { bottom: -1, left: -1, borderBottomWidth: 2, borderLeftWidth: 2 },
  cornerBR: { bottom: -1, right: -1, borderBottomWidth: 2, borderRightWidth: 2 },
  code: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 38, color: colors.cream, letterSpacing: 7 },
  hint: { ...type.labelS, color: 'rgba(244,235,213,0.4)', textAlign: 'center', lineHeight: 18 },

  bottom: { gap: 10 },
  timer: { ...type.labelS, color: 'rgba(244,235,213,0.4)', textAlign: 'center' },
  timerAccent: { color: colors.copper, fontFamily: 'Manrope-Bold' },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { colors, type, spacing, snoozlyShape } from '../../theme';

const LIGHTS = [
  { value: 'sunset', label: 'Coucher', color1: '#E8A06B', color2: '#C17A4A' },
  { value: 'twilight', label: 'Crépuscule', color1: '#5A6A8A', color2: '#3A4A6A' },
  { value: 'night', label: 'Nuit', color1: '#2A2440', color2: '#0b100e' },
  { value: 'off', label: 'Éteinte', color1: '#0b100e', color2: '#0b100e' },
];

const SOUNDS = [
  { value: 'ocean', label: 'Océan', desc: 'Vagues douces · continues', icon: 'droplet' },
  { value: 'forest', label: 'Forêt', desc: 'Bruissements · oiseaux lointains', icon: 'feather' },
  { value: 'rain', label: 'Pluie', desc: 'Pluie légère sur les feuilles', icon: 'cloud-rain' },
  { value: 'silence', label: 'Silence', desc: 'Isolation acoustique uniquement', icon: 'volume-x' },
];

export default function AmbianceScreen({ navigation, route }) {
  const { reservationId } = route.params || {};
  const { user } = useAuth();
  const [light, setLight] = useState(user?.preferences?.preferredLight || 'twilight');
  const [sound, setSound] = useState(user?.preferences?.preferredAmbiance || 'ocean');
  const [volume, setVolume] = useState(0.6);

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

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>Crée ton{'\n'}ambiance.</Text>
          <Text style={styles.sub}>▸ ENVOYÉ DIRECTEMENT À LA CAPSULE</Text>

          <Text style={styles.label}>— Lumière</Text>
          <View style={styles.lightRow}>
            {LIGHTS.map((l) => (
              <Pressable
                key={l.value}
                onPress={() => setLight(l.value)}
                style={[styles.lbtn, snoozlyShape(12), light === l.value && styles.lbtnOn]}
              >
                <View style={[styles.lSwatch, { backgroundColor: l.color1 }]} />
                <Text style={[styles.lName, light === l.value && styles.lNameOn]}>{l.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>— Son ambiant</Text>
          <View style={{ gap: 8 }}>
            {SOUNDS.map((s) => (
              <Pressable
                key={s.value}
                onPress={() => setSound(s.value)}
                style={[styles.sbtn, snoozlyShape(14), sound === s.value && styles.sbtnOn]}
              >
                <View style={styles.sIc}>
                  <Feather name={s.icon} size={18} color={sound === s.value ? colors.copper : colors.copperPale} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sName}>{s.label}</Text>
                  <Text style={styles.sDesc}>{s.desc}</Text>
                </View>
                {sound === s.value && (
                  <View style={styles.waves}>
                    {[1, 2, 3, 4].map((i) => (
                      <View key={i} style={[styles.wave, { height: 4 + (i % 3) * 4 }]} />
                    ))}
                  </View>
                )}
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>— Volume</Text>
          <View style={styles.volRow}>
            <Feather name="volume" size={14} color="rgba(244,235,213,0.4)" />
            <Pressable
              style={styles.volTrack}
              onPress={(e) => {
                const x = e.nativeEvent.locationX;
                setVolume(Math.max(0, Math.min(1, x / 240)));
              }}
            >
              <View style={[styles.volFill, { width: `${volume * 100}%` }]} />
              <View style={[styles.volThumb, { left: `${volume * 100}%` }]} />
            </Pressable>
            <Feather name="volume-2" size={14} color="rgba(244,235,213,0.4)" />
          </View>
        </ScrollView>

        <View style={styles.cta}>
          <Button
            label="Commencer la sieste"
            variant="copper"
            onPress={() => navigation.replace('Session', { reservationId, light, sound, volume })}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.capBg },
  skip: { position: 'absolute', top: 50, right: spacing.lg, padding: 8, zIndex: 10 },
  skipText: { ...type.labelS, color: 'rgba(244,235,213,0.4)' },
  scroll: { padding: spacing.lg, paddingTop: spacing.xl, paddingBottom: 120 },
  title: { ...type.display, color: colors.cream, fontSize: 38, lineHeight: 38, marginBottom: 6 },
  sub: { ...type.labelS, color: 'rgba(244,235,213,0.4)', marginBottom: spacing.md },

  label: { ...type.labelS, color: 'rgba(244,235,213,0.35)', marginTop: spacing.md, marginBottom: 10 },

  lightRow: { flexDirection: 'row', gap: 8 },
  lbtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: 'rgba(244,235,213,0.04)',
    borderWidth: 1.5, borderColor: 'rgba(244,235,213,0.08)',
    alignItems: 'center', gap: 8,
  },
  lbtnOn: { backgroundColor: 'rgba(193,134,80,0.12)', borderColor: colors.copper },
  lSwatch: { width: 28, height: 28, borderRadius: 14 },
  lName: { ...type.labelXS, color: 'rgba(244,235,213,0.6)', fontSize: 10 },
  lNameOn: { color: colors.copper },

  sbtn: {
    backgroundColor: 'rgba(244,235,213,0.04)',
    borderWidth: 1.5, borderColor: 'rgba(244,235,213,0.08)',
    padding: 14, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  sbtnOn: { backgroundColor: 'rgba(193,134,80,0.1)', borderColor: colors.copper },
  sIc: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(244,235,213,0.06)',
    alignItems: 'center', justifyContent: 'center',
  },
  sName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 18, color: colors.cream, lineHeight: 18 },
  sDesc: { ...type.caption, color: 'rgba(244,235,213,0.45)', marginTop: 3 },
  waves: { flexDirection: 'row', gap: 2, alignItems: 'flex-end', height: 18 },
  wave: { width: 2, backgroundColor: colors.copper },

  volRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  volTrack: { flex: 1, height: 6, backgroundColor: 'rgba(244,235,213,0.1)', borderRadius: 3, position: 'relative' },
  volFill: { height: '100%', backgroundColor: colors.copper, borderRadius: 3 },
  volThumb: {
    position: 'absolute', top: -6, width: 18, height: 18, borderRadius: 9,
    backgroundColor: colors.cream, borderWidth: 2, borderColor: colors.copper, marginLeft: -9,
  },

  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: spacing.lg },
});

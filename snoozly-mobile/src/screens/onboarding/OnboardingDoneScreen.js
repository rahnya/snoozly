import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Mire from '../../components/Mire';
import Snoo from '../../components/Snoo';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { colors, type, spacing, snoozlyShape, shadow } from '../../theme';
import { Feather } from '@expo/vector-icons';

const PROFILE_LABELS = {
  explorer: { name: 'Explorateur', desc: 'Tu découvres Snoozly à ton rythme. On te guidera doucement à chaque étape.' },
  ritual: { name: 'Rituel', desc: 'Le repos fait partie de ta routine. Ta capsule habituelle sera toujours à un tap.' },
  urgent: { name: 'Régulière', desc: 'Tu connais tes besoins. Snoozly s\'efface pour aller à l\'essentiel.' },
};

const AMBIANCE_LABELS = {
  ocean: 'Océan', forest: 'Forêt', rain: 'Pluie', silence: 'Silence',
};

export default function OnboardingDoneScreen({ navigation }) {
  const { user } = useAuth();

  const derived = user?.profile?.derived || 'explorer';
  const profile = PROFILE_LABELS[derived];

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.content}>
          <View style={styles.mireWrap}>
            <Snoo variant="jump" size={130} animation="float" />
          </View>

          <Text style={styles.title}>Profil défini.</Text>
          <Text style={styles.sub}>Voici ce qu'on a compris. Tu peux le modifier à tout moment.</Text>

          {/* Profil card */}
          <View style={[styles.card, snoozlyShape(24), shadow.md]}>
            <View style={styles.cardMireBg} pointerEvents="none">
              <Mire size={130} color={colors.copper} variant="static" />
            </View>

            <View style={styles.cardTag}>
              <View style={styles.cardTagDot} />
              <Text style={styles.cardTagText}>TON PROFIL</Text>
            </View>

            <Text style={styles.cardName}>{profile.name}.</Text>
            <Text style={styles.cardDesc}>{profile.desc}</Text>

            <View style={styles.divider} />

            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>DURÉE PRÉFÉRÉE</Text>
              <Text style={styles.prefValue}>{user?.preferences?.preferredDuration || 30} min</Text>
            </View>
            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>AMBIANCE</Text>
              <Text style={styles.prefValue}>
                {AMBIANCE_LABELS[user?.preferences?.preferredAmbiance] || 'Océan'}
              </Text>
            </View>
          </View>

          <View style={{ flex: 1 }} />

          <Button
            label="Découvrir l'app"
            variant="navy"
            onPress={() => navigation.replace('Main')}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  content: { flex: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.xxl, paddingBottom: spacing.md },
  mireWrap: { alignItems: 'center', marginBottom: spacing.lg },
  title: { ...type.display, color: colors.ink, textAlign: 'center', marginBottom: 8 },
  sub: { ...type.body, color: colors.inkMuted, textAlign: 'center', marginBottom: spacing.xl, paddingHorizontal: spacing.md },
  card: { backgroundColor: colors.navy, padding: spacing.lg, overflow: 'hidden' },
  cardMireBg: { position: 'absolute', top: -25, right: -25, opacity: 0.15 },
  cardTag: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  cardTagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.copper },
  cardTagText: { ...type.labelXS, color: colors.copperPale },
  cardName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 38, color: colors.cream, marginBottom: 12, letterSpacing: -0.6, lineHeight: 38 },
  cardDesc: { ...type.body, color: 'rgba(244,235,213,0.75)', marginBottom: spacing.md },
  divider: { height: 1, backgroundColor: 'rgba(244,235,213,0.12)', marginVertical: spacing.sm },
  prefRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  prefLabel: { ...type.labelXS, color: 'rgba(244,235,213,0.5)' },
  prefValue: { ...type.bodyM, color: colors.cream },
});

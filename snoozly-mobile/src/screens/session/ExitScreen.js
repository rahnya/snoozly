import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, Pressable,
  PanResponder, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import Button from '../../components/Button';
import Mire from '../../components/Mire';
import { reservationsApi } from '../../api/client';
import { colors, type, spacing, snoozlyShape } from '../../theme';

const SLIDER_HEIGHT = 160;

function Slider({ label, value, onChange }) {
  const panResponder = React.useMemo(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        const locationY = e.nativeEvent.locationY;
        const newPct = Math.max(0, Math.min(1, (SLIDER_HEIGHT - locationY) / SLIDER_HEIGHT));
        onChange(Math.round(newPct * 10));
      },
      onPanResponderMove: (e) => {
        const locationY = e.nativeEvent.locationY;
        const newPct = Math.max(0, Math.min(1, (SLIDER_HEIGHT - locationY) / SLIDER_HEIGHT));
        onChange(Math.round(newPct * 10));
      },
    }),
    [onChange]
  );

  const pct = value * 10;

  return (
    <View style={sliderStyles.wrap}>
      <Text style={sliderStyles.label}>{label}</Text>
      <View style={sliderStyles.track} {...panResponder.panHandlers}>
        <View style={[sliderStyles.fill, { height: `${pct}%` }]} />
        <View style={[sliderStyles.thumb, { bottom: `${pct}%` }]} />
      </View>
      <Text style={sliderStyles.value}>{value}</Text>
    </View>
  );
}

const sliderStyles = StyleSheet.create({
  wrap: { flex: 1, maxWidth: 90, alignItems: 'center', gap: 10 },
  label: { ...type.labelS, color: colors.inkMuted },
  track: {
    width: 6, height: SLIDER_HEIGHT,
    backgroundColor: colors.creamDeep,
    borderRadius: 3,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  fill: { width: '100%', backgroundColor: colors.navy, borderRadius: 3 },
  thumb: {
    position: 'absolute',
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: colors.copper,
    borderWidth: 3, borderColor: colors.cream,
    marginLeft: -7,
    marginBottom: -10,
  },
  value: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 22, color: colors.navy },
});

export default function ExitScreen({ navigation, route }) {
  const { reservationId } = route.params || {};
  const [clarity, setClarity] = useState(7);
  const [energy, setEnergy] = useState(8);
  const [mood, setMood] = useState(9);
  const [capsuleRating, setCapsuleRating] = useState(0);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await reservationsApi.complete(reservationId, {
        feedback: {
          clarity,
          energy,
          mood,
          capsuleRating,
          note,
        },
      });
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Tabs' }],
      });
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Confirmation visuelle de sortie + info nettoyage */}
          <View style={[styles.freed, snoozlyShape(20)]}>
            <View style={styles.freedIcon}>
              <Feather name="check" size={20} color={colors.cream} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.freedTitle}>Capsule libérée</Text>
              <Text style={styles.freedSub}>
                Elle entre en cycle de nettoyage dans <Text style={styles.freedSubBold}>2 min</Text>.
              </Text>
            </View>
          </View>

          {/* Avertissement nettoyage */}
          <View style={[styles.cleanWarn, snoozlyShape(14)]}>
            <Feather name="info" size={14} color={colors.copper} style={{ marginTop: 2 }} />
            <Text style={styles.cleanWarnText}>
              <Text style={{ fontFamily: 'Manrope-Bold' }}>Tu n'as rien oublié ?</Text> Un agent passera dans quelques minutes pour le nettoyage : impossible de rester discrètement à l'intérieur.
            </Text>
          </View>

          <Text style={styles.tag}>▸ TON RETOUR (OPTIONNEL · CONFIDENTIEL)</Text>
          <Text style={styles.title}>Belle sieste.</Text>

          {/* Stats */}
          <View style={[styles.stats, snoozlyShape(24)]}>
            <View style={styles.statsMire} pointerEvents="none">
              <Mire size={110} color={colors.copper} variant="static" />
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>28<Text style={styles.statValueSmall}>min</Text></Text>
              <Text style={styles.statLabel}>DURÉE</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>86<Text style={styles.statValueSmall}>%</Text></Text>
              <Text style={styles.statLabel}>SOMMEIL PROFOND</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>↑42<Text style={styles.statValueSmall}>%</Text></Text>
              <Text style={styles.statLabel}>ÉNERGIE</Text>
            </View>
          </View>

          <Text style={styles.question}>Comment tu te sens maintenant ?</Text>

          <View style={styles.sliders}>
            <Slider label="CLARTÉ" value={clarity} onChange={setClarity} />
            <Slider label="ÉNERGIE" value={energy} onChange={setEnergy} />
            <Slider label="HUMEUR" value={mood} onChange={setMood} />
          </View>

          {/* Note capsule (étoiles) */}
          <View style={styles.ratingBlock}>
            <Text style={styles.question}>Note cette capsule</Text>
            <Text style={styles.ratingHint}>Aide les autres à choisir</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((n) => {
                const filled = n <= capsuleRating;
                return (
                  <Pressable
                    key={n}
                    onPress={() => setCapsuleRating(n)}
                    hitSlop={6}
                    style={styles.starBtn}
                  >
                    <MaterialCommunityIcons
                      name={filled ? 'star' : 'star-outline'}
                      size={38}
                      color={filled ? colors.copper : colors.creamDarker}
                    />
                  </Pressable>
                );
              })}
            </View>
            {capsuleRating > 0 && (
              <Text style={styles.ratingLabel}>
                {['', 'Décevant', 'Mitigé', 'Correct', 'Très bien', 'Parfait'][capsuleRating]}
              </Text>
            )}
          </View>

          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Un mot, une remarque ? (optionnel)"
            placeholderTextColor={colors.inkFaint}
            multiline
            style={[styles.note, snoozlyShape(14)]}
          />
        </ScrollView>

        <View style={styles.cta}>
          <Button
            label="Envoyer mon retour"
            variant="navy"
            onPress={submit}
            loading={loading}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: spacing.lg, paddingBottom: 120 },

  freed: {
    backgroundColor: colors.sageDeep,
    padding: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  freedIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(244,235,213,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  freedTitle: { fontFamily: 'Manrope-SemiBold', fontSize: 15, color: colors.cream },
  freedSub: { ...type.caption, color: 'rgba(244,235,213,0.85)', marginTop: 2 },
  freedSubBold: {
    fontFamily: 'Manrope-Bold',
    color: colors.cream,
  },
  cleanWarn: {
    backgroundColor: 'rgba(175,118,71,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(175,118,71,0.25)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: spacing.md,
  },
  cleanWarnText: {
    flex: 1,
    ...type.caption,
    color: colors.inkSoft,
    lineHeight: 17,
  },

  tag: { ...type.labelS, color: colors.copper, marginBottom: 8 },
  title: { ...type.display, color: colors.ink, marginBottom: spacing.lg },

  stats: {
    backgroundColor: colors.navy,
    padding: 18, paddingHorizontal: 22,
    flexDirection: 'row',
    justifyContent: 'space-around',
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  statsMire: { position: 'absolute', top: -25, right: -20, opacity: 0.15 },
  statItem: { alignItems: 'center' },
  statValue: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 28, color: colors.cream },
  statValueSmall: { fontSize: 14, opacity: 0.6 },
  statLabel: { ...type.labelXS, color: 'rgba(244,235,213,0.55)', marginTop: 2, fontSize: 9 },

  question: { ...type.question, color: colors.ink, marginBottom: 18 },
  sliders: { flexDirection: 'row', justifyContent: 'space-around', gap: 18, marginBottom: 24 },

  ratingBlock: { marginBottom: 22 },
  ratingHint: { ...type.body, color: colors.inkMuted, marginTop: -10, marginBottom: 14 },
  starsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12 },
  starBtn: { padding: 4 },
  ratingLabel: {
    ...type.bodyM,
    color: colors.copperDeep,
    textAlign: 'center',
    marginTop: 8,
    fontFamily: 'Manrope-SemiBold',
  },

  note: {
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    padding: 14, paddingHorizontal: 16,
    minHeight: 70,
    ...type.body,
    color: colors.ink,
    textAlignVertical: 'top',
  },

  cta: { padding: spacing.lg, backgroundColor: colors.cream },
});

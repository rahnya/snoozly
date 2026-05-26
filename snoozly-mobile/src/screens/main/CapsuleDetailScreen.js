import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import Mire from '../../components/Mire';
import Button from '../../components/Button';
import { capsulesApi, getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape } from '../../theme';

const FEATURE_LABELS = {
  isolation: { icon: 'volume-x', label: 'Isolation acoustique' },
  lightAdjust: { icon: 'sun', label: 'Lumière réglable' },
  soundAmbient: { icon: 'music', label: 'Sons ambiants' },
  climate: { icon: 'thermometer', label: 'Climat' },
  aromatherapy: { icon: 'feather', label: 'Aromathérapie' },
};

export default function CapsuleDetailScreen({ navigation, route }) {
  const { capsuleId } = route.params || {};
  const [capsule, setCapsule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await capsulesApi.get(capsuleId);
        setCapsule(res.data.capsule);
      } catch (err) {
        console.warn('[Detail]', getApiError(err));
      } finally {
        setLoading(false);
      }
    })();
  }, [capsuleId]);

  if (loading || !capsule) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Hero */}
      <View style={styles.hero}>
        <LinearGradient
          colors={[colors.navy, colors.capBg]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroMire} pointerEvents="none">
          <Mire size={130} color={colors.copper} variant="pulse" />
        </View>
        <SafeAreaView>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.back}
          >
            <Feather name="arrow-left" size={20} color={colors.cream} />
          </Pressable>
        </SafeAreaView>
        <View style={styles.heroInfo}>
          <View style={styles.status}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>DISPONIBLE</Text>
          </View>
          <Text style={styles.heroName}>{capsule.name}.</Text>
          <Text style={styles.heroLoc}>
            {capsule.location?.floor?.toUpperCase()} · {capsule.location?.wing?.toUpperCase()} · ~{capsule.location?.walkingMinutes} MIN À PIED
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Features */}
        <View style={styles.feats}>
          {(capsule.features || []).map((f) => (
            <View key={f} style={styles.feat}>
              <Feather name={FEATURE_LABELS[f]?.icon || 'check'} size={12} color={colors.copper} />
              <Text style={styles.featText}>{FEATURE_LABELS[f]?.label || f}</Text>
            </View>
          ))}
        </View>

        {/* Grid */}
        <View style={styles.grid}>
          <View style={[styles.cell, snoozlyShape(14)]}>
            <Text style={styles.cellValue}>{capsule.durations?.[0] || 20}–{capsule.durations?.[capsule.durations?.length - 1] || 45}</Text>
            <Text style={styles.cellLabel}>min / session</Text>
          </View>
          <View style={[styles.cell, snoozlyShape(14)]}>
            <Text style={styles.cellValue}>{(capsule.pricePerMinute * 20).toFixed(2).replace('.', ',')}€</Text>
            <Text style={styles.cellLabel}>à partir de</Text>
          </View>
          <View style={[styles.cell, snoozlyShape(14)]}>
            <Text style={styles.cellValue}>★ {capsule.rating?.toFixed(1) || '4.8'}</Text>
            <Text style={styles.cellLabel}>{capsule.reviewCount || 0} avis</Text>
          </View>
          <View style={[styles.cell, snoozlyShape(14)]}>
            <Text style={styles.cellValue}>2 min</Text>
            <Text style={styles.cellLabel}>nettoyage</Text>
          </View>
        </View>

        {/* Description */}
        {capsule.description && (
          <>
            <Text style={styles.sectionLabel}>━ Description</Text>
            <Text style={styles.desc}>{capsule.description}</Text>
          </>
        )}
      </ScrollView>

      <View style={styles.cta}>
        <Button
          label="Réserver cette capsule"
          variant="navy"
          onPress={() => navigation.navigate('Reserve', { capsuleId: capsule._id })}
          iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  hero: { height: 320, position: 'relative', overflow: 'hidden' },
  heroMire: { position: 'absolute', top: '40%', left: '50%', marginLeft: -65, opacity: 0.6 },
  back: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(244,235,213,0.1)',
    borderWidth: 1, borderColor: 'rgba(244,235,213,0.15)',
    alignItems: 'center', justifyContent: 'center',
    marginLeft: spacing.sm, marginTop: spacing.xs,
  },
  heroInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.lg },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.sagePale, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginBottom: 10 },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.sageDeep },
  statusText: { ...type.labelXS, color: colors.sageDeep, fontSize: 10 },
  heroName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 46, color: colors.cream, lineHeight: 46, marginBottom: 4 },
  heroLoc: { ...type.labelS, color: 'rgba(244,235,213,0.65)' },

  scroll: { padding: spacing.lg, paddingBottom: 120 },
  feats: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: spacing.md },
  feat: {
    backgroundColor: colors.white,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: colors.creamDeep,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featText: { ...type.caption, color: colors.inkSoft, fontFamily: 'Manrope-SemiBold' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  cell: {
    flex: 1, minWidth: '46%',
    backgroundColor: colors.white,
    padding: 14, paddingHorizontal: 16,
    borderWidth: 1, borderColor: colors.creamDeep,
  },
  cellValue: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 24, color: colors.navy, marginBottom: 4 },
  cellLabel: { ...type.labelXS, color: colors.inkMuted },

  sectionLabel: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.lg, marginBottom: 10 },
  desc: { ...type.bodyL, color: colors.inkSoft, lineHeight: 24 },

  cta: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    backgroundColor: colors.cream,
  },
});

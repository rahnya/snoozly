import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  RefreshControl, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { capsulesApi, reservationsApi, getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape, shadow, radius } from '../../theme';

// ─── 3 moods (style HTML v4 : grid 3 colonnes horizontale) ───
const MOODS = [
  { id: 'tired', label: 'Épuisé·e', icon: 'frown',  duration: 45 },
  { id: 'mid',   label: 'Fatigué·e', icon: 'meh',   duration: 30 },
  { id: 'fine',  label: 'En forme',  icon: 'smile', duration: 20 },
];

const formatTime = (d) => new Date(d).toTimeString().slice(0, 5);
const minutesUntil = (d) => Math.floor((new Date(d) - new Date()) / 60000);

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [moodSelected, setMoodSelected] = useState(null);
  const [moodConfirmed, setMoodConfirmed] = useState(null);
  const [capsules, setCapsules] = useState([]);
  const [upcoming, setUpcoming] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const lastTapRef = useRef({ mood: null, at: 0 });

  const loadData = useCallback(async () => {
    try {
      const [capsRes, resRes] = await Promise.all([
        capsulesApi.list(),
        reservationsApi.list({ status: 'upcoming' }),
      ]);
      setCapsules(capsRes.data.capsules || []);
      setUpcoming(resRes.data.reservations?.[0] || null);
    } catch (err) {
      console.warn('[Home]', getApiError(err));
    }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // ─── DOUBLE-TAP MOOD ───
  const handleMoodTap = (value) => {
    const now = Date.now();
    const isDouble = lastTapRef.current.mood === value && now - lastTapRef.current.at < 600;

    if (moodConfirmed === value) {
      // un-confirm si on retape sur le même
      setMoodSelected(value);
      setMoodConfirmed(null);
    } else if (isDouble && moodSelected === value) {
      setMoodConfirmed(value);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      setMoodSelected(value);
      setMoodConfirmed(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    lastTapRef.current = { mood: value, at: now };
  };

  const activeMood = moodConfirmed || moodSelected;
  const moodMeta = MOODS.find((m) => m.id === activeMood);
  const recoCapsule = capsules.find((c) => c.status === 'free') || capsules[0];

  const upcomingMinutes = upcoming ? minutesUntil(upcoming.startsAt) : null;
  const isImminent = upcomingMinutes !== null && upcomingMinutes >= -30 && upcomingMinutes <= 15;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navy} />
          }
        >
          {/* Top: greeting + notification bell (au lieu de l'icône profil) */}
          <View style={styles.top}>
            <View style={{ flex: 1 }}>
              <Text style={styles.day}>▸ MARDI 14 MAI</Text>
              <Text style={styles.greet}>Bonjour, {user?.firstName || 'toi'}.</Text>
            </View>
            <Pressable
              onPress={() => Alert.alert('Notifications', 'Aucune nouvelle notification.', [{ text: 'OK' }])}
              style={styles.bell}
              hitSlop={8}
            >
              <Feather name="bell" size={20} color={colors.navy} />
              {/* Dot quand notif active — laissé en dur pour la démo */}
              <View style={styles.bellDot} />
            </Pressable>
          </View>

          {/* ═══════════════════════════════════════════════ */}
          {/* RÉSA ACTIVE — banner sage / vert (UX HTML)       */}
          {/* ═══════════════════════════════════════════════ */}
          {upcoming && (
            <Pressable
              onPress={() => navigation.navigate('Access', { reservationId: upcoming._id })}
              style={[
                isImminent ? styles.resaActive : styles.resaSoon,
                snoozlyShape(24),
              ]}
            >
              {isImminent && <View style={styles.resaPulseDot} />}
              <View style={styles.resaTop}>
                <Text style={styles.resaTopL}>
                  {isImminent ? '▸ TA RÉSERVATION EST PRÊTE' : '▸ RÉSERVATION À VENIR'}
                </Text>
                <Text style={styles.resaTopR}>
                  {isImminent ? 'MAINTENANT' : `À ${formatTime(upcoming.startsAt)}`}
                </Text>
              </View>
              <Text style={styles.resaTitle}>{upcoming.capsule?.name}</Text>
              <View style={styles.resaMeta}>
                <Feather name="clock" size={12} color="rgba(240,237,231,0.85)" />
                <Text style={styles.resaMetaText}>{upcoming.duration} min</Text>
                <Text style={styles.resaMetaText}>·</Text>
                <Feather name="map-pin" size={12} color="rgba(240,237,231,0.85)" />
                <Text style={styles.resaMetaText}>{upcoming.capsule?.location?.floor}</Text>
              </View>
              <View style={styles.resaArrow}>
                <Feather name="arrow-right" size={18} color={colors.cream} />
              </View>
            </Pressable>
          )}

          {/* ═══════════════════════════════════════════════ */}
          {/* MOOD GRID 3 colonnes (style HTML v4)             */}
          {/* ═══════════════════════════════════════════════ */}
          <Text style={styles.moodQ}>Comment tu te sens, là ?</Text>
          <View style={styles.moodGrid}>
            {MOODS.map((m) => {
              const selected = moodSelected === m.id && moodConfirmed !== m.id;
              const confirmed = moodConfirmed === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => handleMoodTap(m.id)}
                  style={[
                    styles.moodCard,
                    snoozlyShape(18),
                    selected && styles.moodCardSel,
                    confirmed && styles.moodCardOn,
                  ]}
                >
                  {confirmed && (
                    <View style={styles.moodCheck}>
                      <Feather name="check" size={12} color={colors.cream} />
                    </View>
                  )}
                  <Feather
                    name={m.icon}
                    size={36}
                    color={confirmed ? colors.cream : (selected ? colors.copper : colors.navy)}
                  />
                  <Text style={[
                    styles.moodLabel,
                    selected && { color: colors.copper },
                    confirmed && { color: colors.cream },
                  ]}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.moodHelper}>
            Tap pour sélectionner · Tap à nouveau pour confirmer
          </Text>

          {/* Suggestion mood → réserve */}
          {moodConfirmed && recoCapsule && (
            <Pressable
              style={[styles.moodReco, snoozlyShape(18)]}
              onPress={() => navigation.navigate('Reserve', {
                capsuleId: recoCapsule._id,
                duration: moodMeta?.duration,
                mood: moodConfirmed,
              })}
            >
              <View style={styles.moodRecoIc}>
                <Feather name="zap" size={16} color={colors.cream} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.moodRecoTitle}>
                  On te suggère <Text style={{ fontFamily: 'Manrope-Bold' }}>{moodMeta?.duration} min</Text>
                </Text>
                <Text style={styles.moodRecoSub}>
                  ADAPTÉ À TON ÉTAT · TOUCHE POUR RÉSERVER
                </Text>
              </View>
              <Feather name="arrow-right" size={16} color={colors.copper} />
            </Pressable>
          )}

          {/* ═══════════════════════════════════════════════ */}
          {/* CAPSULES À PROXIMITÉ — scroll horizontal HTML    */}
          {/* ═══════════════════════════════════════════════ */}
          <View style={styles.nearHead}>
            <Text style={styles.sectionTitle}>Près de toi</Text>
            <Pressable onPress={() => navigation.navigate('Find')}>
              <Text style={styles.seeAll}>VOIR TOUT →</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.nearScroll}
          >
            {capsules.slice(0, 5).map((c) => (
              <Pressable
                key={c._id}
                onPress={() => navigation.navigate('Reserve', {
                  capsuleId: c._id,
                  duration: moodMeta?.duration || user?.preferences?.preferredDuration || 30,
                  mood: moodConfirmed,
                })}
                style={[styles.nearCard, snoozlyShape(18)]}
              >
                {/* Capsule mini visual */}
                <View style={styles.nearVisual}>
                  <View style={styles.nearVisualCore} />
                </View>
                <Text style={styles.nearName}>{c.name}</Text>
                <Text style={styles.nearLoc}>
                  {c.location?.floor} · ~{c.location?.walkingMinutes || 2} min
                </Text>
                <View style={styles.nearStatusRow}>
                  <View style={[
                    styles.nearStatusDot,
                    c.status === 'free' && styles.nearStatusDotFree,
                    c.status === 'soon' && styles.nearStatusDotSoon,
                    c.status === 'busy' && styles.nearStatusDotBusy,
                  ]} />
                  <Text style={[
                    styles.nearStatus,
                    c.status === 'free' && { color: colors.sageDeep },
                    c.status === 'soon' && { color: colors.copper },
                    c.status === 'busy' && { color: colors.inkMuted },
                  ]}>
                    {c.status === 'free' ? 'Disponible' : c.status === 'soon' ? `Libre ${formatTime(c.nextFreeAt)}` : 'Occupée'}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingBottom: spacing.huge },

  top: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
  },
  day: { ...type.labelS, color: colors.inkFaint, marginBottom: 4 },
  greet: { ...type.display, color: colors.ink, fontSize: 28, letterSpacing: -0.6 },

  bell: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 10, right: 12,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.copper,
    borderWidth: 1.5, borderColor: colors.white,
  },

  // ─── Résa banners (sage / cuivre selon imminence) ───
  resaSoon: {
    backgroundColor: colors.sageDeep,
    marginHorizontal: spacing.lg,
    padding: 18,
    marginBottom: spacing.md,
    overflow: 'hidden',
    position: 'relative',
    ...shadow.sm,
  },
  resaActive: {
    backgroundColor: colors.sageDeep,
    marginHorizontal: spacing.lg,
    padding: 18,
    marginBottom: spacing.md,
    overflow: 'hidden',
    position: 'relative',
    ...shadow.md,
  },
  resaPulseDot: {
    position: 'absolute',
    top: 14, right: 14,
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: colors.cream,
  },
  resaTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  resaTopL: {
    ...type.labelXS, color: 'rgba(240,237,231,0.9)',
  },
  resaTopR: {
    ...type.labelXS, color: 'rgba(240,237,231,0.9)',
    fontFamily: 'Manrope-Bold',
  },
  resaTitle: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 28,
    color: colors.cream,
    lineHeight: 30,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  resaMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resaMetaText: {
    ...type.labelXS,
    color: 'rgba(240,237,231,0.85)',
    fontSize: 11,
  },
  resaArrow: {
    position: 'absolute',
    right: 18, bottom: 16,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(240,237,231,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },

  // ─── Mood ───
  moodQ: {
    fontFamily: 'LeagueSpartan-SemiBold',
    fontSize: 17,
    color: colors.navy,
    paddingHorizontal: spacing.lg,
    marginBottom: 14,
    letterSpacing: -0.3,
  },
  moodGrid: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.lg,
    marginBottom: 8,
  },
  moodCard: {
    flex: 1,
    aspectRatio: 0.95,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: 'rgba(184,176,165,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    position: 'relative',
  },
  moodCardSel: {
    borderColor: colors.copper,
    backgroundColor: 'rgba(175,118,71,0.06)',
  },
  moodCardOn: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },
  moodLabel: {
    ...type.bodyM,
    color: colors.navy,
    fontFamily: 'LeagueSpartan-SemiBold',
    fontSize: 11,
    letterSpacing: -0.1,
  },
  moodCheck: {
    position: 'absolute',
    top: -6, right: -6,
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.copper,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: colors.cream,
  },
  moodHelper: {
    ...type.caption,
    color: colors.inkMuted,
    textAlign: 'center',
    marginVertical: 12,
    fontStyle: 'italic',
    fontFamily: 'CormorantGaramond-Italic',
    fontSize: 12,
  },

  // ─── Mood reco ───
  moodReco: {
    marginHorizontal: spacing.lg,
    backgroundColor: 'rgba(175,118,71,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(175,118,71,0.3)',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: spacing.md,
  },
  moodRecoIc: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.copper,
    alignItems: 'center', justifyContent: 'center',
  },
  moodRecoTitle: {
    ...type.bodyM,
    color: colors.copperDeep,
    fontFamily: 'Manrope-SemiBold',
  },
  moodRecoSub: {
    ...type.labelXS,
    color: colors.inkMuted,
    marginTop: 2,
    fontSize: 10,
  },

  // ─── Near you (capsules horizontal scroll) ───
  nearHead: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 22,
    color: colors.navy,
    letterSpacing: -0.4,
  },
  seeAll: {
    ...type.labelXS,
    color: colors.copper,
    fontFamily: 'Manrope-Bold',
    fontSize: 10,
  },
  nearScroll: {
    paddingHorizontal: spacing.lg,
    gap: 12,
  },
  nearCard: {
    width: 150,
    backgroundColor: colors.white,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  nearVisual: {
    width: 60,
    height: 60,
    backgroundColor: colors.navy,
    borderTopLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 4,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearVisualCore: {
    width: 24, height: 24,
    backgroundColor: colors.copperPale,
    borderRadius: 12,
    opacity: 0.6,
  },
  nearName: {
    fontFamily: 'Manrope-Bold',
    fontSize: 13,
    color: colors.navy,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  nearLoc: {
    ...type.labelXS,
    color: colors.inkMuted,
    marginBottom: 8,
    fontSize: 10,
  },
  nearStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nearStatusDot: {
    width: 6, height: 6, borderRadius: 3,
  },
  nearStatusDotFree: { backgroundColor: colors.sageDeep },
  nearStatusDotSoon: { backgroundColor: colors.copper },
  nearStatusDotBusy: { backgroundColor: colors.inkFaint },
  nearStatus: {
    ...type.labelXS,
    fontSize: 10,
    fontFamily: 'Manrope-Bold',
  },
});

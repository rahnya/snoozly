import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar, RefreshControl, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Snoo from '../../components/Snoo';
import { reservationsApi, getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

const MONTHS = ['JAN', 'FÉV', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];
const AMBIANCE_LABELS = { ocean: 'OCÉAN', forest: 'FORÊT', rain: 'PLUIE', silence: 'SILENCE' };

export default function NapsScreen({ navigation }) {
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState({});
  // ◆ Par défaut : À VENIR (plus logique — l'utilisateur arrive sur sa prochaine sieste)
  const [tab, setTab] = useState('upcoming');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [resData, statsData] = await Promise.all([
        reservationsApi.list({ status: tab === 'past' ? 'past' : 'upcoming' }),
        reservationsApi.stats(),
      ]);
      setReservations(resData.data.reservations || []);
      setStats(statsData.data || {});
    } catch (err) {
      console.warn('[Naps]', getApiError(err));
    }
  }, [tab]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // ─── Métriques ───
  const hours = stats.totalHours || 0;
  const remainMin = stats.remainingMinutes || 0;
  const hasRest = hours > 0 || remainMin > 0;
  const energy = stats.avgEnergy || 0;
  const avgDur = stats.avgDuration || 0;
  const napsCount = stats.napsThisMonth || 0;

  // Energy → pourcentage "récupère" (échelle 0-10 → 0-100%)
  const recoveryPct = energy > 0 ? Math.round(energy * 10) : null;

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Snoo variant={tab === 'upcoming' ? 'wave' : 'sleep'} size={120} animation="float" />
      <Text style={styles.emptyTitle}>
        {tab === 'upcoming' ? 'Rien de prévu encore.' : 'Pas encore de sieste.'}
      </Text>
      <Text style={styles.emptySub}>
        {tab === 'upcoming'
          ? 'Réserve une capsule. Snoozly te rappellera 10 min avant.'
          : 'Tes siestes terminées apparaîtront ici.'}
      </Text>
      {tab === 'upcoming' && (
        <Pressable
          style={[styles.emptyBtn, snoozlyShape(14)]}
          onPress={() => navigation.navigate('Find')}
        >
          <Feather name="map" size={16} color={colors.cream} />
          <Text style={styles.emptyBtnText}>Voir les capsules</Text>
        </Pressable>
      )}
    </View>
  );

  const renderStars = (avg) => {
    if (!avg) return null;
    const full = Math.round(avg / 2);
    return (
      <View style={styles.stars}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Feather
            key={i}
            name="star"
            size={11}
            color={colors.copper}
            style={{ opacity: i <= full ? 1 : 0.3 }}
          />
        ))}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navy} />
          }
        >
          <View style={styles.head}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Mes siestes.</Text>
              <Text style={styles.sub}>▸ {MONTHS[new Date().getMonth()]} {new Date().getFullYear()} · {napsCount} {napsCount > 1 ? 'siestes' : 'sieste'}</Text>
            </View>
            <Pressable
              onPress={() => Alert.alert(
                'Calendrier complet',
                'Vue calendrier avec toutes tes siestes passées et à venir.\n\nProchainement : synchronisation Google Calendar / Outlook depuis Profil → Intégrer un outil.',
                [{ text: 'OK' }]
              )}
              style={styles.calendarBtn}
              hitSlop={8}
            >
              <Feather name="calendar" size={20} color={colors.navy} />
            </Pressable>
          </View>

          {/* ════════════════════════════════════════════════════ */}
          {/* ENCADRÉ STATS · 3 colonnes claires                  */}
          {/*   ▸ REPOS · temps total ce mois                     */}
          {/*   ▸ RÉCUPÈRE · énergie moyenne récupérée            */}
          {/*   ▸ MOYENNE · durée moyenne par sieste              */}
          {/* ════════════════════════════════════════════════════ */}
          <View style={[styles.statsCard, snoozlyShape(24)]}>

            <View style={styles.statsCardSnoo} pointerEvents="none">
              <Snoo variant="sleep" size={90} animation="breathe" />
            </View>

            <Text style={styles.statsTitle}>▸ MA SANTÉ DE REPOS</Text>

            <View style={styles.statsGrid}>
              {/* REPOS */}
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>REPOS</Text>
                <View style={styles.statValueRow}>
                  <Text style={styles.statValue}>{hours}</Text>
                  <Text style={styles.statUnit}>h</Text>
                  <Text style={styles.statValue}>{String(remainMin).padStart(2, '0')}</Text>
                </View>
                <Text style={styles.statHint}>temps total</Text>
              </View>

              <View style={styles.statDivider} />

              {/* RÉCUPÈRE */}
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>RÉCUPÈRE</Text>
                {recoveryPct !== null ? (
                  <View style={styles.statValueRow}>
                    <Text style={styles.statValue}>+{recoveryPct}</Text>
                    <Text style={styles.statUnit}>%</Text>
                  </View>
                ) : (
                  <View style={styles.statValueRow}>
                    <Text style={styles.statValueDim}>—</Text>
                  </View>
                )}
                <Text style={styles.statHint}>énergie / sieste</Text>
              </View>

              <View style={styles.statDivider} />

              {/* MOYENNE */}
              <View style={styles.statCell}>
                <Text style={styles.statLabel}>MOYENNE</Text>
                <View style={styles.statValueRow}>
                  <Text style={styles.statValue}>{avgDur || '—'}</Text>
                  {avgDur > 0 && <Text style={styles.statUnit}>min</Text>}
                </View>
                <Text style={styles.statHint}>par sieste</Text>
              </View>
            </View>

            {!hasRest && (
              <View style={styles.statsFootnote}>
                <Text style={styles.statsFootnoteText}>
                  Commence une sieste pour voir tes stats arriver ici.
                </Text>
              </View>
            )}
          </View>

          {/* ════════════════════════════════════════════════════ */}
          {/* TABS · ordre logique : À VENIR d'abord, PASSÉES après */}
          {/* ════════════════════════════════════════════════════ */}
          <View style={styles.tabs}>
            <Pressable
              onPress={() => setTab('upcoming')}
              style={[styles.tab, tab === 'upcoming' && styles.tabOn]}
            >
              <Text style={[styles.tabText, tab === 'upcoming' && styles.tabTextOn]}>
                À venir
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setTab('past')}
              style={[styles.tab, tab === 'past' && styles.tabOn]}
            >
              <Text style={[styles.tabText, tab === 'past' && styles.tabTextOn]}>
                Passées
              </Text>
            </Pressable>
          </View>

          {/* List */}
          {reservations.length === 0 ? renderEmpty() : (
            reservations.map((r) => {
              const d = new Date(r.startsAt);
              const energy = r.feedback?.energy;
              const isToday = d.toDateString() === new Date().toDateString();
              const isTomorrow = d.toDateString() === new Date(Date.now() + 86400000).toDateString();
              const dayTag = isToday ? "Aujourd'hui" : isTomorrow ? 'Demain' : null;

              return (
                <Pressable
                  key={r._id}
                  style={[styles.napItem, snoozlyShape(18)]}
                  onPress={() => {
                    if (r.status === 'scheduled' || r.status === 'active') {
                      navigation.navigate('Access', { reservationId: r._id });
                    }
                  }}
                >
                  {/* DURATION BLOCK · LEFT */}
                  <View style={styles.napDuration}>
                    <Text style={styles.napDurationN}>{r.duration}</Text>
                    <Text style={styles.napDurationU}>MIN</Text>
                  </View>

                  {/* MAIN INFO */}
                  <View style={{ flex: 1 }}>
                    <View style={styles.napHeader}>
                      <Text style={styles.napName}>{r.capsule?.name}</Text>
                      {/* Badge dayTag · UNIQUEMENT sur l'onglet À VENIR (sinon redondant avec date+heure) */}
                      {tab === 'upcoming' && dayTag && (
                        <View style={styles.napBadge}>
                          <Text style={styles.napBadgeText}>{dayTag.toUpperCase()}</Text>
                        </View>
                      )}
                    </View>

                    <Text style={styles.napDateTime}>
                      {MONTHS[d.getMonth()]} {d.getDate()} · {d.toTimeString().slice(0, 5)}
                    </Text>

                    {/* Chips · pour passées : 1 chip max (ambiance) - l'énergie est déjà à droite via stars */}
                    {tab === 'past' ? (
                      <View style={styles.napChips}>
                        <View style={styles.napChip}>
                          <Feather name="droplet" size={10} color={colors.copper} />
                          <Text style={styles.napChipText}>{AMBIANCE_LABELS[r.ambiance] || 'OCÉAN'}</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.napChips}>
                        <View style={styles.napChip}>
                          <Feather name="droplet" size={10} color={colors.copper} />
                          <Text style={styles.napChipText}>{AMBIANCE_LABELS[r.ambiance] || 'OCÉAN'}</Text>
                        </View>
                        <View style={[styles.napChip, { backgroundColor: 'rgba(112,138,110,0.15)' }]}>
                          <Feather name="clock" size={10} color={colors.sageDeep} />
                          <Text style={[styles.napChipText, { color: colors.sageDeep }]}>À VENIR</Text>
                        </View>
                      </View>
                    )}
                  </View>

                  {/* RIGHT · stars (passées) ou chevron (à venir) */}
                  <View style={{ alignItems: 'flex-end' }}>
                    {energy ? renderStars(energy) :
                      <Feather name="chevron-right" size={20} color={colors.inkFaint} />}
                  </View>
                </Pressable>
              );
            })
          )}

          {/* Footer CTA si onglet À venir et qu'on a déjà des résas */}
          {tab === 'upcoming' && reservations.length > 0 && (
            <Pressable
              style={[styles.addBtn, snoozlyShape(14)]}
              onPress={() => navigation.navigate('Find')}
            >
              <Feather name="plus" size={16} color={colors.copper} />
              <Text style={styles.addBtnText}>Réserver une nouvelle sieste</Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingBottom: spacing.huge * 2 },
  head: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  calendarBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.creamDeep,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { ...type.display, color: colors.ink, marginBottom: 4 },
  sub: { ...type.labelS, color: colors.inkFaint },

  // ─── ENCADRÉ STATS ───
  statsCard: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.navy,
    padding: 22,
    paddingTop: 18,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  statsCardSnoo: {
    position: 'absolute',
    bottom: -10,
    right: -20,
    opacity: 0.18,
  },
  statsTitle: {
    ...type.labelXS,
    color: colors.copperPale,
    marginBottom: 16,
    letterSpacing: 1.8,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statCell: { flex: 1 },
  statDivider: {
    width: 1,
    height: 56,
    backgroundColor: 'rgba(240,237,231,0.12)',
    marginHorizontal: 8,
  },
  statLabel: {
    ...type.labelXS,
    color: colors.copperPale,
    fontSize: 9,
    marginBottom: 8,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statValue: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 32,
    color: colors.cream,
    letterSpacing: -1.5,
    lineHeight: 32,
  },
  statValueDim: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 32,
    color: 'rgba(240,237,231,0.35)',
    letterSpacing: -1.5,
    lineHeight: 32,
  },
  statUnit: {
    fontFamily: 'LeagueSpartan-Medium',
    fontSize: 14,
    color: 'rgba(240,237,231,0.6)',
    marginLeft: 2,
  },
  statHint: {
    ...type.caption,
    color: 'rgba(240,237,231,0.55)',
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 0.2,
  },
  statsFootnote: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(240,237,231,0.1)',
  },
  statsFootnoteText: {
    ...type.bodyS,
    color: 'rgba(240,237,231,0.6)',
    fontFamily: 'CormorantGaramond-Italic',
    fontSize: 14,
  },

  // ─── TABS ───
  tabs: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.lg,
    marginBottom: 14,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    borderRadius: radius.pill,
  },
  tabOn: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  tabText: {
    ...type.bodyS,
    fontFamily: 'Manrope-SemiBold',
    color: colors.inkMuted,
    fontSize: 13,
  },
  tabTextOn: { color: colors.cream },

  // ─── NAP ITEM ───
  napItem: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    padding: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  napDuration: {
    backgroundColor: colors.navy,
    paddingHorizontal: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 64,
    borderTopLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  napDurationN: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 26,
    color: colors.cream,
    letterSpacing: -1.2,
    lineHeight: 26,
  },
  napDurationU: {
    fontFamily: 'Manrope-Bold',
    fontSize: 8,
    color: colors.copperPale,
    letterSpacing: 2,
    marginTop: 2,
  },
  napHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
    flexWrap: 'wrap',
  },
  napName: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 20,
    color: colors.ink,
    lineHeight: 22,
  },
  napDateTime: {
    ...type.labelXS,
    color: colors.inkMuted,
    fontSize: 10,
    marginBottom: 6,
  },
  napChips: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  napChip: {
    backgroundColor: 'rgba(175,118,71,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 99,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  napChipEnergy: {
    backgroundColor: colors.copper,
  },
  napChipText: {
    ...type.labelXS,
    color: colors.copper,
    fontSize: 9,
    fontFamily: 'Manrope-Bold',
  },
  napBadge: {
    backgroundColor: colors.copper,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  napBadgeText: {
    ...type.labelXS,
    color: colors.cream,
    fontSize: 8,
    fontFamily: 'Manrope-Bold',
  },
  stars: { flexDirection: 'row', gap: 1 },

  // ─── EMPTY ───
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 24,
    color: colors.ink,
    marginTop: 8,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  emptySub: {
    ...type.body,
    color: colors.inkMuted,
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 20,
  },
  emptyBtn: {
    backgroundColor: colors.navy,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyBtnText: {
    ...type.button,
    color: colors.cream,
    fontSize: 13,
  },

  // ─── ADD MORE ───
  addBtn: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.copperPale,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: {
    ...type.button,
    color: colors.copper,
    fontSize: 13,
  },
});

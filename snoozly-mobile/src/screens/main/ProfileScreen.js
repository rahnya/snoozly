import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Polyline, Circle } from 'react-native-svg';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { reservationsApi, getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

// Mocks pour stats (mêmes données que la version HTML)
const CHART_DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const SLEEP_BARS = [25, 0, 30, 20, 0, 30, 45]; // minutes/jour
const MOOD_POINTS = [3, 4, 2, 4, 5, 3, 5]; // 1-5

const PERIODS = ['7j', '14j', '1 mois', '3 mois', '1 an'];

export default function ProfileScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const [period, setPeriod] = useState('7j');
  const [periodOpen, setPeriodOpen] = useState(false);
  const [stats, setStats] = useState({});

  const budgetLimit = 30;
  const monthSpent = 18.40;
  const budgetPct = (monthSpent / budgetLimit) * 100;
  const budgetClass = budgetPct > 90 ? colors.error : budgetPct > 70 ? colors.warning : colors.sageDeep;

  const totalSleepMin = SLEEP_BARS.reduce((a, b) => a + b, 0);
  const totalSleepH = Math.floor(totalSleepMin / 60);
  const totalSleepRest = totalSleepMin % 60;
  const maxBar = Math.max(...SLEEP_BARS) || 45;

  useEffect(() => {
    reservationsApi.stats().then(({ data }) => setStats(data || {})).catch(() => {});
  }, []);

  const handleSignOut = () => {
    Alert.alert('Se déconnecter ?', 'Tu pourras te reconnecter à tout moment.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: signOut },
    ]);
  };

  // Settings row
  const SettingsRow = ({ icon, label, onPress, danger }) => (
    <Pressable style={[styles.row, snoozlyShape(14)]} onPress={onPress}>
      <View style={[styles.rowIc, danger && styles.rowIcDanger]}>
        <Feather name={icon} size={18} color={danger ? colors.error : colors.copper} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: colors.error }]}>{label}</Text>
      <Feather name="chevron-right" size={18} color={colors.inkFaint} />
    </Pressable>
  );

  const firstName = user?.firstName || 'M';
  const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Toi';
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* TOP HEADER */}
          <View style={styles.topHead}>
            <Text style={styles.headTitle}>Profil.</Text>
            <Pressable
              onPress={() => navigation.navigate('ProfileEdit', { section: 'account' })}
              style={styles.iconBtn}
              hitSlop={8}
            >
              <Feather name="settings" size={20} color={colors.navy} />
            </Pressable>
          </View>

          {/* USER CARD navy avec avatar cuivre (style HTML) */}
          <View style={[styles.userCard, snoozlyShape(24)]}>
            <View style={styles.userCardGlow} pointerEvents="none" />
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>{initial}</Text>
            </View>
            <View>
              <Text style={styles.userName}>{fullName}</Text>
              <Text style={styles.userSub}>
                Membre depuis {user?.createdAt
                  ? new Date(user.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
                  : 'avril 2026'
                }
              </Text>
            </View>
          </View>

          {/* PERIOD SELECTOR */}
          <View style={styles.periodWrap}>
            <Text style={styles.statsLabel}>Tes statistiques</Text>
            <View style={{ position: 'relative' }}>
              <Pressable style={styles.periodBtn} onPress={() => setPeriodOpen(!periodOpen)}>
                <Text style={styles.periodBtnText}>{period}</Text>
                <Feather name="chevron-down" size={12} color={colors.navy} />
              </Pressable>
              {periodOpen && (
                <View style={styles.periodDropdown}>
                  {PERIODS.map((p) => (
                    <Pressable
                      key={p}
                      style={[styles.periodOpt, p === period && styles.periodOptOn]}
                      onPress={() => { setPeriod(p); setPeriodOpen(false); }}
                    >
                      <Text style={[styles.periodOptText, p === period && styles.periodOptTextOn]}>{p}</Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* STAT CARD 1 — Temps de repos cumulé + bar chart */}
          <View style={[styles.statCard, snoozlyShape(20)]}>
            <Text style={styles.statCardTitle}>Temps de repos cumulé</Text>
            <Text style={styles.statBigNum}>
              {totalSleepH}h {totalSleepRest > 0 ? `${totalSleepRest}` : ''}<Text style={styles.statBigUnit}>min</Text>
            </Text>
            <Text style={styles.statSub}>+45 min vs. semaine dernière</Text>
            <View style={styles.chartBars}>
              {SLEEP_BARS.map((v, i) => (
                <View key={i} style={styles.chartBarCol}>
                  <View
                    style={[
                      styles.chartBar,
                      { height: v === 0 ? 4 : (v / maxBar) * 60 },
                      v === 0 && styles.chartBarMuted,
                    ]}
                  />
                  <Text style={styles.chartDay}>{CHART_DAYS[i]}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* STAT CARD 2 — Mood evolution avec SVG polyline */}
          <View style={[styles.statCard, snoozlyShape(20)]}>
            <Text style={styles.statCardTitle}>Évolution de l'humeur</Text>
            <Text style={styles.statSub}>Humeur post-sieste · échelle 1 à 5</Text>
            <View style={styles.moodChart}>
              <Svg viewBox="0 0 280 60" width="100%" height="60" preserveAspectRatio="none">
                <Polyline
                  fill="none"
                  stroke={colors.copper}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={MOOD_POINTS.map((p, i) => `${(i / (MOOD_POINTS.length - 1)) * 280},${60 - (p / 5) * 50}`).join(' ')}
                />
                {MOOD_POINTS.map((p, i) => (
                  <Circle
                    key={i}
                    cx={(i / (MOOD_POINTS.length - 1)) * 280}
                    cy={60 - (p / 5) * 50}
                    r="3"
                    fill={colors.copper}
                  />
                ))}
              </Svg>
            </View>
            <View style={styles.moodLegend}>
              {CHART_DAYS.map((d, i) => (
                <Text key={i} style={styles.moodLegendText}>{d}</Text>
              ))}
            </View>
          </View>

          {/* STAT CARD 3 — Budget mensuel */}
          <View style={[styles.statCard, snoozlyShape(20)]}>
            <View style={styles.statCardHead}>
              <Text style={styles.statCardTitle}>Budget mensuel</Text>
              <Pressable
                onPress={() => Alert.alert('Modifier le budget', 'Tu peux ajuster ton seuil mensuel dans les paramètres.', [{ text: 'OK' }])}
                style={styles.editBtn}
              >
                <Feather name="edit-2" size={11} color={colors.copper} />
                <Text style={styles.editBtnText}>Modifier</Text>
              </Pressable>
            </View>
            <Text style={styles.statBigNum}>
              {monthSpent.toFixed(2)} €<Text style={[styles.statBigUnit, { fontSize: 14 }]}> / {budgetLimit} €</Text>
            </Text>
            <Text style={styles.statSub}>
              {Math.round(budgetPct)} % du seuil mensuel · alerte à 90 %
            </Text>
            <View style={styles.budgetGauge}>
              <View
                style={[
                  styles.budgetGaugeFill,
                  { width: `${Math.min(100, budgetPct)}%`, backgroundColor: budgetClass },
                ]}
              />
            </View>
            <View style={styles.budgetInfo}>
              <Text style={styles.budgetInfoText}>0 €</Text>
              <Text style={styles.budgetInfoMax}>{budgetLimit} € max</Text>
            </View>
          </View>

          {/* SETTINGS — group 1 */}
          <Text style={styles.sectionLabel}>━ Compte & app</Text>
          <SettingsRow
            icon="user"
            label="Compte & préférences"
            onPress={() => navigation.navigate('ProfileEdit', { section: 'all' })}
          />
          <SettingsRow
            icon="credit-card"
            label="Moyens de paiement"
            onPress={() => navigation.navigate('Payment')}
          />
          <SettingsRow
            icon="bell"
            label="Notifications"
            onPress={() => navigation.navigate('ProfileEdit', { section: 'preferences' })}
          />

          {/* SETTINGS — group 2 */}
          <Text style={styles.sectionLabel}>━ Aide & connexions</Text>
          <SettingsRow
            icon="help-circle"
            label="Support & aide"
            onPress={() => navigation.navigate('Support')}
          />
          <SettingsRow
            icon="link"
            label="Intégrer un outil"
            onPress={() => navigation.navigate('Integrations')}
          />
          <SettingsRow
            icon="shield"
            label="Confidentialité"
            onPress={() => navigation.navigate('Privacy')}
          />
          <SettingsRow
            icon="info"
            label="À propos de Snoozly"
            onPress={() => Alert.alert(
              'À propos',
              'Snoozly · v1.0\nMai 2026',
              [{ text: 'OK' }]
            )}
          />
          <SettingsRow
            icon="log-out"
            label="Se déconnecter"
            onPress={handleSignOut}
            danger
          />

          <Text style={styles.version}>SNOOZLY · V1.0 · MAI 2026</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.huge },

  // ── TOP HEADER
  topHead: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headTitle: { flex: 1, ...type.display, color: colors.ink },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    alignItems: 'center', justifyContent: 'center',
  },

  // ── USER CARD
  userCard: {
    backgroundColor: colors.navy,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
  },
  userCardGlow: {
    position: 'absolute',
    top: -50, right: -50,
    width: 200, height: 200,
    borderRadius: 100,
    backgroundColor: colors.copper,
    opacity: 0.18,
  },
  userAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.copper,
    alignItems: 'center', justifyContent: 'center',
  },
  userAvatarText: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 24,
    color: colors.cream,
  },
  userName: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 18,
    color: colors.cream,
    letterSpacing: -0.4,
  },
  userSub: {
    ...type.caption,
    color: colors.copperPale,
    marginTop: 2,
  },

  // ── PERIOD SELECTOR
  periodWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statsLabel: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 14,
    color: colors.navy,
    letterSpacing: -0.2,
  },
  periodBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.creamDeep,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodBtnText: {
    ...type.bodyS,
    fontFamily: 'Manrope-SemiBold',
    color: colors.navy,
    fontSize: 12,
  },
  periodDropdown: {
    position: 'absolute',
    top: '110%', right: 0,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1, borderColor: colors.creamDeep,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 6,
    minWidth: 110,
    zIndex: 50,
  },
  periodOpt: {
    paddingVertical: 8, paddingHorizontal: 14,
    borderRadius: 8,
  },
  periodOptOn: { backgroundColor: 'rgba(175,118,71,0.1)' },
  periodOptText: {
    ...type.bodyS,
    fontFamily: 'Manrope-SemiBold',
    color: colors.navy,
    fontSize: 12,
  },
  periodOptTextOn: { color: colors.copper },

  // ── STAT CARDS
  statCard: {
    backgroundColor: colors.white,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1, borderColor: colors.creamDeep,
  },
  statCardHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  statCardTitle: {
    fontFamily: 'LeagueSpartan-SemiBold',
    fontSize: 13,
    color: colors.navy,
    letterSpacing: -0.1,
  },
  statBigNum: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 32,
    color: colors.navy,
    letterSpacing: -1,
    marginTop: 6,
    marginBottom: 4,
  },
  statBigUnit: {
    fontSize: 16,
    color: colors.copper,
    fontFamily: 'LeagueSpartan-Medium',
  },
  statSub: {
    ...type.caption,
    color: colors.inkMuted,
    marginBottom: 12,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: 'rgba(175,118,71,0.1)',
    borderRadius: radius.pill,
  },
  editBtnText: {
    ...type.labelXS,
    color: colors.copper,
    fontFamily: 'Manrope-Bold',
    fontSize: 10,
  },

  // ── BAR CHART
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 80,
    marginTop: 6,
  },
  chartBarCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  chartBar: {
    width: 14,
    backgroundColor: colors.copper,
    borderRadius: 4,
  },
  chartBarMuted: {
    backgroundColor: colors.creamDeep,
  },
  chartDay: {
    ...type.labelXS,
    color: colors.inkFaint,
    fontSize: 9,
  },

  // ── MOOD CHART
  moodChart: {
    height: 60,
    marginTop: 6,
    marginBottom: 6,
  },
  moodLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodLegendText: {
    ...type.labelXS,
    color: colors.inkFaint,
    fontSize: 9,
  },

  // ── BUDGET
  budgetGauge: {
    height: 8,
    backgroundColor: colors.creamDeep,
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 4,
  },
  budgetGaugeFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  budgetInfoText: {
    ...type.labelXS,
    color: colors.inkFaint,
    fontSize: 10,
  },
  budgetInfoMax: {
    ...type.labelXS,
    color: colors.copper,
    fontFamily: 'Manrope-Bold',
    fontSize: 10,
  },

  // ── SETTINGS
  sectionLabel: {
    ...type.labelS,
    color: colors.inkFaint,
    marginTop: spacing.lg,
    marginBottom: 10,
  },
  row: {
    backgroundColor: colors.white,
    padding: 14,
    paddingHorizontal: 18,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  rowIc: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  rowIcDanger: { backgroundColor: 'rgba(184,80,80,0.12)' },
  rowLabel: {
    flex: 1,
    ...type.bodyM,
    color: colors.ink,
    fontFamily: 'Manrope-SemiBold',
  },

  version: {
    ...type.labelXS,
    color: colors.inkFaint,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});

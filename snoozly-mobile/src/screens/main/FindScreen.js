import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  StatusBar, RefreshControl, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import Mire from '../../components/Mire';
import { capsulesApi, getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

const formatTime = (d) => d ? new Date(d).toTimeString().slice(0, 5) : '';

export default function FindScreen({ navigation }) {
  const [capsules, setCapsules] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // ◆ Plan caché par défaut, toggle via l'icône en haut à droite
  const [showMap, setShowMap] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const params = activeTab !== 'all' ? { floor: activeTab } : {};
      const res = await capsulesApi.list(params);
      setCapsules(res.data.capsules || []);
    } catch (err) {
      console.warn('[Find]', getApiError(err));
    }
  }, [activeTab]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Tabs uniques par étage
  const floors = ['all', ...new Set(capsules.map((c) => c.location?.floor))].filter(Boolean);

  const filtered = capsules.filter((c) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );
  const freeCount = filtered.filter((c) => c.status === 'free').length;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Réserver.</Text>
            <Text style={styles.subTitle}>▸ {capsules.length} CAPSULES À PROXIMITÉ</Text>
          </View>
          <Pressable
            onPress={() => setShowMap((v) => !v)}
            style={[styles.mapBtn, showMap && styles.mapBtnOn]}
            hitSlop={8}
          >
            <Feather
              name={showMap ? 'list' : 'map'}
              size={20}
              color={showMap ? colors.cream : colors.navy}
            />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <Feather name="search" size={16} color={colors.inkFaint} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher une capsule…"
            placeholderTextColor={colors.inkFaint}
            style={styles.searchInput}
            autoCapitalize="none"
          />
        </View>

        {/* Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabs}
        >
          {floors.map((f) => (
            <Pressable
              key={f}
              onPress={() => setActiveTab(f)}
              style={[styles.tab, activeTab === f && styles.tabOn]}
            >
              <Text style={[styles.tabText, activeTab === f && styles.tabTextOn]}>
                {f === 'all' ? 'Tous' : f}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <ScrollView
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navy} />
          }
        >
          {/* Map visualization — visible UNIQUEMENT si toggle on */}
          {showMap && (
            <View style={[styles.map, snoozlyShape(24)]}>
              <View style={styles.mapLabel}>
                <Text style={styles.mapLabelText}>▸ VUE D'ENSEMBLE</Text>
              </View>
              {filtered.slice(0, 6).map((c, i) => {
                const positions = [
                  { top: '20%', left: '20%' },
                  { top: '40%', left: '60%' },
                  { top: '25%', left: '78%' },
                  { top: '60%', left: '38%' },
                  { top: '70%', left: '70%' },
                  { top: '55%', left: '15%' },
                ];
                const pos = positions[i] || positions[0];
                const pinStyle = c.status === 'free' ? styles.pinFree : c.status === 'soon' ? styles.pinSoon : styles.pinBusy;
                return (
                  <Pressable
                    key={c._id}
                    onPress={() => navigation.navigate('CapsuleDetail', { capsuleId: c._id })}
                    style={[styles.pin, pinStyle, pos]}
                  >
                    <Text style={styles.pinText}>{c.code?.slice(-2) || c.name?.slice(0, 2)}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* List header */}
          <View style={styles.listHead}>
            <Text style={styles.listHeadText}>
              ▸ <Text style={styles.listHeadCount}>{filtered.length} CAPSULE{filtered.length > 1 ? 'S' : ''}</Text>
            </Text>
            <Text style={styles.listHeadText}>{freeCount} LIBRE{freeCount > 1 ? 'S' : ''}</Text>
          </View>

          {/* List */}
          {filtered.map((c) => (
            <Pressable
              key={c._id}
              onPress={() => navigation.navigate('CapsuleDetail', { capsuleId: c._id })}
              style={[styles.row, snoozlyShape(14)]}
            >
              <View style={styles.rowIcon}>
                <Feather name="moon" size={18} color={colors.cream} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>{c.name}</Text>
                <Text style={styles.rowMeta}>
                  {c.location?.floor} · ★ {c.rating?.toFixed(1) || '4.8'} · ~{c.location?.walkingMinutes || 2} MIN
                </Text>
              </View>
              <View style={[
                styles.rowStatus,
                c.status === 'free' ? styles.statFree : c.status === 'soon' ? styles.statSoon : styles.statBusy,
              ]}>
                <Text style={[
                  styles.rowStatusText,
                  c.status === 'free' ? styles.statFreeText : c.status === 'soon' ? styles.statSoonText : styles.statBusyText,
                ]}>
                  {c.status === 'free' ? 'LIBRE' : c.status === 'soon' ? formatTime(c.nextFreeAt) : 'OCCUPÉE'}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  head: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: { ...type.display, color: colors.ink, marginBottom: 4 },
  subTitle: { ...type.labelXS, color: colors.inkFaint },
  mapBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    alignItems: 'center', justifyContent: 'center',
  },
  mapBtnOn: {
    backgroundColor: colors.copper,
    borderColor: colors.copper,
  },

  searchWrap: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.creamDeep,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 44,
    marginBottom: 16,
  },
  searchInput: { ...type.body, color: colors.ink, flex: 1, padding: 0 },

  tabs: { paddingHorizontal: spacing.lg, gap: 8, paddingBottom: 16, paddingTop: 4 },
  tab: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDarker,
    borderRadius: radius.pill,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  tabText: {
    fontFamily: 'Manrope-SemiBold',
    color: colors.navy,
    fontSize: 13,
    lineHeight: 16,
  },
  tabTextOn: { color: colors.cream },

  scroll: { paddingBottom: spacing.huge * 2 },
  map: {
    marginHorizontal: spacing.lg,
    height: 220,
    backgroundColor: colors.sagePale,
    marginBottom: 18,
    overflow: 'hidden',
    position: 'relative',
  },
  mapLabel: {
    position: 'absolute',
    top: 12, left: 12,
    backgroundColor: colors.creamLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  mapLabelText: { ...type.labelXS, color: colors.ink },
  pin: {
    position: 'absolute',
    width: 32, height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -16 }, { translateY: -16 }],
  },
  pinFree: { backgroundColor: colors.navy },
  pinSoon: { backgroundColor: colors.copper },
  pinBusy: { backgroundColor: colors.creamDeep },
  pinText: { fontFamily: 'Manrope-Bold', fontSize: 10, color: colors.cream },

  listHead: {
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listHeadText: { ...type.labelS, color: colors.inkFaint },
  listHeadCount: { color: colors.ink, fontFamily: 'Manrope-Bold' },

  row: {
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
  rowIcon: {
    width: 42, height: 42,
    backgroundColor: colors.navy,
    alignItems: 'center', justifyContent: 'center',
    borderTopLeftRadius: 14,
    borderBottomRightRadius: 14,
  },
  // legacy (kept to avoid breakages if referenced)
  rowMire: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  rowName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 18, color: colors.ink, lineHeight: 18, marginBottom: 4 },
  rowMeta: { ...type.labelXS, color: colors.inkMuted },
  rowStatus: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  rowStatusText: { ...type.labelXS, fontSize: 9 },
  statFree: { backgroundColor: colors.sagePale },
  statFreeText: { color: colors.sageDeep },
  statSoon: { backgroundColor: colors.copperPale },
  statSoonText: { color: colors.copperDeep },
  statBusy: { backgroundColor: colors.creamDeep },
  statBusyText: { color: colors.inkMuted },
});

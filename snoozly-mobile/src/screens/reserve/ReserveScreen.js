import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../../components/Button';
import Toast from '../../components/Toast';
import Snoo from '../../components/Snoo';
import { capsulesApi, reservationsApi, getApiError } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

const DAYS = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTHS = ['JAN', 'FÉV', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];
const DURATIONS = [
  { value: 20, label: '20', tag: 'IDÉAL' },
  { value: 30, label: '30', tag: 'POPULAIRE' },
  { value: 45, label: '45', tag: 'PROFOND' },
];
const AMBIANCES = [
  { value: 'ocean',   label: 'Océan',   icon: 'droplet',   color: '#5d8aa8' },
  { value: 'forest',  label: 'Forêt',   icon: 'feather',   color: '#708A6E' },
  { value: 'rain',    label: 'Pluie',   icon: 'cloud-rain', color: '#9fb5c4' },
  { value: 'silence', label: 'Silence', icon: 'volume-x',  color: '#C8C0B3' },
];

export default function ReserveScreen({ navigation, route }) {
  const { user } = useAuth();
  const { capsuleId } = route.params || {};

  const [capsule, setCapsule] = useState(null);
  const [date, setDate] = useState(new Date());
  const [duration, setDuration] = useState(route.params?.duration || user?.preferences?.preferredDuration || 30);
  const [ambiance, setAmbiance] = useState(user?.preferences?.preferredAmbiance || 'ocean');
  const [allowExtend, setAllowExtend] = useState(true);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });

  // Generate 7 days
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    d.setHours(0, 0, 0, 0);
    return d;
  });

  useEffect(() => {
    if (!capsuleId) return;
    capsulesApi.get(capsuleId).then(({ data }) => setCapsule(data.capsule));
  }, [capsuleId]);

  useEffect(() => {
    if (!capsuleId) return;
    capsulesApi.slots(capsuleId, { date: date.toISOString(), duration }).then(({ data }) => {
      setSlots(data.slots || []);
      setSelectedSlot(null);
    });
  }, [capsuleId, date, duration]);

  // ─── UX v1 : "Comme d'habitude" pré-remplit tout ───
  const applyRoutine = () => {
    if (!user?.routine?.capsuleId) return;
    setDuration(user.routine.duration);
    if (user.routine.ambiance) setAmbiance(user.routine.ambiance);
    const nextFree = slots.find((s) => s.status === 'free');
    if (nextFree) setSelectedSlot(nextFree);
    setToast({ visible: true, message: 'Préférences chargées · choisis ton créneau', type: 'success' });
  };

  const handleReserve = async () => {
    if (!selectedSlot) {
      setToast({ visible: true, message: 'Choisis un créneau', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await reservationsApi.create({
        capsuleId,
        startsAt: selectedSlot.time,
        duration,
        ambiance,
        moodBefore: route.params?.mood,
      });
      navigation.navigate('Confirm', {
        reservationId: res.data.reservation._id,
        allowExtend, // ► flag passé pour info utilisateur
      });
    } catch (err) {
      setToast({ visible: true, message: getApiError(err), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const price = capsule ? (duration * capsule.pricePerMinute) : 0;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={() => setToast((t) => ({ ...t, visible: false }))}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.back}>
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* ═══ TITLE · capsule name as hero, not a boxed tag ═══ */}
          <Text style={styles.eyebrow}>▸ RÉSERVER MA SIESTE</Text>
          <Text style={styles.heroName}>{capsule?.name || 'Capsule'}.</Text>
          <View style={styles.heroMeta}>
            <View style={[styles.heroDot, {
              backgroundColor: capsule?.status === 'free' ? colors.sageDeep : colors.copper,
            }]} />
            <Text style={styles.heroLoc}>
              {capsule?.location?.floor?.toUpperCase()} · {capsule?.location?.wing?.toUpperCase()}
            </Text>
            <Text style={styles.heroDivider}>·</Text>
            <Text style={styles.heroStatus}>
              {capsule?.status === 'free' ? 'LIBRE' : capsule?.status === 'soon' ? 'BIENTÔT' : 'OCCUPÉE'}
            </Text>
          </View>

          {/* Routine button */}
          {user?.routine?.capsuleId && (
            <Pressable style={[styles.sau, snoozlyShape(24)]} onPress={applyRoutine}>
              <View style={styles.sauSnoo} pointerEvents="none">
                <Snoo variant="jump" size={80} animation="float" />
              </View>
              <View style={styles.sauIc}>
                <Feather name="star" size={18} color={colors.cream} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sauTitle}>Comme d'habitude ?</Text>
                <Text style={styles.sauSub}>
                  {user.routine.duration} MIN · {(user.routine.ambiance || 'OCEAN').toUpperCase()}
                </Text>
              </View>
              <View style={styles.sauArr}>
                <Feather name="arrow-right" size={16} color={colors.cream} />
              </View>
            </Pressable>
          )}

          {/* Date · 7 jours scroll horizontal */}
          <Text style={styles.label}>━ Date · 7 prochains jours</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateRow}>
            {days.map((d, i) => {
              const isToday = i === 0;
              const isSelected = d.toDateString() === date.toDateString();
              return (
                <Pressable
                  key={i}
                  onPress={() => setDate(d)}
                  style={[styles.dateBtn, snoozlyShape(14), isSelected && styles.dateBtnOn]}
                >
                  <Text style={[styles.dateDay, isSelected && styles.dateDayOn]}>
                    {isToday ? 'Auj.' : DAYS[d.getDay()]}
                  </Text>
                  <Text style={[styles.dateNum, isSelected && styles.dateNumOn]}>{d.getDate()}</Text>
                  <Text style={[styles.dateMon, isSelected && styles.dateMonOn]}>{MONTHS[d.getMonth()]}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Duration */}
          <Text style={styles.label}>━ Durée</Text>
          <View style={styles.durGrid}>
            {DURATIONS.map((d) => (
              <Pressable
                key={d.value}
                onPress={() => setDuration(d.value)}
                style={[styles.durBtn, snoozlyShape(14), duration === d.value && styles.durBtnOn]}
              >
                <View style={styles.durTag}>
                  <Text style={styles.durTagText}>{d.tag}</Text>
                </View>
                <Text style={[styles.durNum, duration === d.value && styles.durNumOn]}>{d.label}</Text>
                <Text style={[styles.durUnit, duration === d.value && styles.durUnitOn]}>MIN</Text>
              </Pressable>
            ))}
          </View>

          {/* ─── UX v1 : AMBIANCE pendant la résa, pas dans la capsule ─── */}
          <Text style={styles.label}>━ Ambiance · pré-réglée</Text>
          <View style={styles.ambRow}>
            {AMBIANCES.map((a) => {
              const isOn = ambiance === a.value;
              return (
                <Pressable
                  key={a.value}
                  onPress={() => setAmbiance(a.value)}
                  style={[styles.amb, isOn && styles.ambOn]}
                >
                  <View style={[styles.ambSwatch, { backgroundColor: a.color }]} />
                  <Text style={[styles.ambLabel, isOn && styles.ambLabelOn]}>{a.label}</Text>
                  {isOn && (
                    <View style={styles.ambCheck}>
                      <Feather name="check" size={10} color={colors.cream} />
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.helper}>
            Une fois en capsule, plus aucune décision. Tu te poses.
          </Text>

          {/* Slots */}
          <Text style={styles.label}>━ Créneau</Text>
          <View style={styles.slotsGrid}>
            {slots.length === 0 ? (
              <Text style={styles.emptySlots}>Chargement…</Text>
            ) : (
              slots
                .filter((s) => s.status !== 'past')
                .slice(0, 12)
                .map((s) => {
                  const isOn = selectedSlot?.time === s.time;
                  const isBusy = s.status === 'busy';
                  return (
                    <Pressable
                      key={s.time}
                      onPress={() => !isBusy && setSelectedSlot(s)}
                      disabled={isBusy}
                      style={[styles.slot, snoozlyShape(12), isOn && styles.slotOn, isBusy && styles.slotOff]}
                    >
                      <Text style={[styles.slotTime, isOn && styles.slotTimeOn]}>{s.label}</Text>
                      <Text style={[styles.slotState, isOn && styles.slotStateOn]}>
                        {isBusy ? 'OCCUPÉ' : 'LIBRE'}
                      </Text>
                    </Pressable>
                  );
                })
            )}
          </View>

          {/* ─── UX v1 : Toggle "Autoriser à prolonger" ─── */}
          <Text style={styles.label}>━ Pendant la sieste</Text>
          <View style={[styles.toggleRow, snoozlyShape(14)]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Autoriser à prolonger</Text>
              <Text style={styles.toggleSub}>
                +15/30 min en 1 tap sans ressaisir ta carte
              </Text>
            </View>
            <Switch
              value={allowExtend}
              onValueChange={setAllowExtend}
              trackColor={{ false: colors.creamDarker, true: colors.copper }}
              thumbColor={colors.cream}
            />
          </View>

          {/* Summary */}
          {selectedSlot && (
            <View style={[styles.summary, snoozlyShape(14)]}>
              <Text style={styles.sumLabel}>RÉCAPITULATIF</Text>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Capsule</Text>
                <Text style={styles.sumV}>{capsule?.name}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Date</Text>
                <Text style={styles.sumV}>
                  {DAYS[date.getDay()]} {date.getDate()} {MONTHS[date.getMonth()]}
                </Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Créneau</Text>
                <Text style={styles.sumV}>{selectedSlot.label}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Durée</Text>
                <Text style={styles.sumV}>{duration} min</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Ambiance</Text>
                <Text style={styles.sumV}>{AMBIANCES.find(a => a.value === ambiance)?.label}</Text>
              </View>
              <View style={styles.sumRow}>
                <Text style={styles.sumL}>Prolongation</Text>
                <Text style={styles.sumV}>{allowExtend ? 'Autorisée' : 'Non'}</Text>
              </View>
              <View style={styles.sumTotal}>
                <Text style={styles.sumTotalL}>Total</Text>
                <Text style={styles.sumTotalV}>
                  {price.toFixed(2).replace('.', ',')} €
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.cta}>
          <Button
            label={selectedSlot ? `Confirmer · ${price.toFixed(2).replace('.', ',')} €` : 'Choisir un créneau'}
            variant="copper"
            disabled={!selectedSlot}
            loading={loading}
            onPress={handleReserve}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  topBar: { padding: spacing.sm },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: 120 },

  tag: { ...type.labelS, color: colors.copper, marginBottom: 6 },
  title: { ...type.display, color: colors.ink, fontSize: 38, lineHeight: 38, marginBottom: spacing.md },

  // ─── Hero: capsule name comme info principale (pas dans un encadré) ───
  eyebrow: { ...type.labelS, color: colors.copper, marginBottom: 6 },
  heroName: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 46,
    color: colors.ink,
    lineHeight: 46,
    letterSpacing: -1.2,
    marginBottom: 8,
  },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: spacing.md,
  },
  heroDot: {
    width: 8, height: 8, borderRadius: 4,
  },
  heroLoc: {
    ...type.labelS, color: colors.inkMuted,
  },
  heroDivider: {
    ...type.labelS, color: colors.inkFaint,
  },
  heroStatus: {
    ...type.labelS, color: colors.copper,
    fontFamily: 'Manrope-Bold',
  },

  sau: {
    backgroundColor: colors.copper,
    padding: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
    marginBottom: spacing.md,
    position: 'relative',
  },
  sauSnoo: { position: 'absolute', top: -10, right: -10, opacity: 0.25 },
  sauIc: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(240,237,231,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },
  sauTitle: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 22, color: colors.cream, marginBottom: 4 },
  sauSub: { ...type.labelXS, color: 'rgba(240,237,231,0.85)' },
  sauArr: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(240,237,231,0.18)',
    alignItems: 'center', justifyContent: 'center',
  },

  label: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.md, marginBottom: 12 },
  helper: { ...type.caption, color: colors.inkMuted, marginTop: 8, fontStyle: 'italic', fontFamily: 'CormorantGaramond-Italic', fontSize: 13 },

  dateRow: { flexGrow: 0 },
  dateBtn: {
    minWidth: 70, paddingVertical: 14, paddingHorizontal: 12,
    backgroundColor: colors.white, borderWidth: 1.5,
    borderColor: colors.creamDeep,
    alignItems: 'center',
    marginRight: 8,
  },
  dateBtnOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  dateDay: { ...type.labelXS, color: colors.inkMuted, marginBottom: 4 },
  dateDayOn: { color: 'rgba(240,237,231,0.65)' },
  dateNum: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 24, color: colors.ink, lineHeight: 24 },
  dateNumOn: { color: colors.cream },
  dateMon: { ...type.labelXS, color: colors.inkFaint, marginTop: 3, fontSize: 9 },
  dateMonOn: { color: 'rgba(240,237,231,0.55)' },

  durGrid: { flexDirection: 'row', gap: 8 },
  durBtn: {
    flex: 1,
    paddingVertical: 18,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    alignItems: 'center',
    position: 'relative',
  },
  durBtnOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  durTag: {
    position: 'absolute', top: -7,
    backgroundColor: colors.copper,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 6,
  },
  durTagText: { fontFamily: 'Manrope-Bold', fontSize: 8, color: colors.cream, letterSpacing: 1.5 },
  durNum: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 30, color: colors.ink, lineHeight: 30 },
  durNumOn: { color: colors.cream },
  durUnit: { ...type.labelXS, color: colors.inkMuted, marginTop: 2, fontSize: 9 },
  durUnitOn: { color: 'rgba(240,237,231,0.65)' },

  ambRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  amb: {
    flexDirection: 'row', alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    borderRadius: radius.pill,
    position: 'relative',
  },
  ambOn: { borderColor: colors.copper, backgroundColor: 'rgba(175,118,71,0.08)' },
  ambSwatch: { width: 16, height: 16, borderRadius: 8 },
  ambLabel: { ...type.bodyS, color: colors.inkSoft, fontFamily: 'Manrope-SemiBold', fontSize: 13 },
  ambLabelOn: { color: colors.copper },
  ambCheck: {
    position: 'absolute', top: -4, right: -4,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: colors.copper,
    alignItems: 'center', justifyContent: 'center',
  },

  toggleRow: {
    backgroundColor: colors.white,
    padding: 14, paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  toggleTitle: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold' },
  toggleSub: { ...type.caption, color: colors.inkMuted, marginTop: 2 },

  slotsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    width: '31%',
    paddingVertical: 14, paddingHorizontal: 8,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    alignItems: 'center',
  },
  slotOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  slotOff: { opacity: 0.35 },
  slotTime: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 22, color: colors.ink, lineHeight: 22 },
  slotTimeOn: { color: colors.cream },
  slotState: { ...type.labelXS, color: colors.inkMuted, marginTop: 4, fontSize: 9 },
  slotStateOn: { color: 'rgba(240,237,231,0.65)' },
  emptySlots: { ...type.body, color: colors.inkMuted, paddingVertical: 16 },

  summary: {
    backgroundColor: colors.creamLight,
    padding: 16, paddingHorizontal: 20,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  sumLabel: { ...type.labelS, color: colors.inkFaint, marginBottom: 8 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  sumL: { ...type.body, color: colors.inkMuted },
  sumV: { ...type.body, fontFamily: 'Manrope-SemiBold', color: colors.ink },
  sumTotal: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: 12, marginTop: 6,
    borderTopWidth: 1, borderTopColor: colors.creamDeep,
  },
  sumTotalL: { ...type.labelS, color: colors.ink },
  sumTotalV: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 24, color: colors.copper },

  cta: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
});

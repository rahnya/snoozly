import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing,
  Modal, StatusBar, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { reservationsApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { notifyExtensionConfirmed } from '../../services/notifications';
import { colors, type, spacing, radius, snoozlyShape } from '../../theme';

// ─── PLAFOND PROLONGATION ───
// 45 min max d'EXTENSION (au-delà de la durée réservée)
// Permet : 3×15 min, OU 1×30 min + 1×15 min, OU 1×30 min seul, etc.
const MAX_EXTENSION_MIN = 45;

const formatChrono = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const formatClock = (date) => {
  const h = date.getHours();
  const m = date.getMinutes();
  return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`;
};

const PRICE_PER_MIN = 0.1333;
const priceFor = (mins) => (mins * PRICE_PER_MIN).toFixed(2).replace('.', ',') + ' €';

const LIGHTS = [
  { value: 'sunset', label: 'Coucher', color: '#E8A06B' },
  { value: 'twilight', label: 'Crépuscule', color: '#5A6A8A' },
  { value: 'night', label: 'Nuit', color: '#2A2440' },
  { value: 'off', label: 'Éteinte', color: '#0b100e' },
];
const SOUNDS = [
  { value: 'ocean', label: 'Océan', icon: 'droplet' },
  { value: 'forest', label: 'Forêt', icon: 'feather' },
  { value: 'rain', label: 'Pluie', icon: 'cloud-rain' },
  { value: 'silence', label: 'Silence', icon: 'volume-x' },
];

export default function SessionScreen({ navigation, route }) {
  const { reservationId } = route.params || {};
  const { user } = useAuth();
  const [reservation, setReservation] = useState(null);
  const [secs, setSecs] = useState(0);
  const [initialDuration, setInitialDuration] = useState(0); // minutes au démarrage
  const [extendedBy, setExtendedBy] = useState(0); // minutes ajoutées en cumul

  // Heure actuelle (mise à jour chaque minute)
  const [now, setNow] = useState(new Date());

  // Modals
  const [showExtend, setShowExtend] = useState(false);
  const [extendOption, setExtendOption] = useState(15);
  const [showAmbiance, setShowAmbiance] = useState(false);

  // Ambiance live
  const [light, setLight] = useState(user?.preferences?.preferredLight || 'twilight');
  const [sound, setSound] = useState(user?.preferences?.preferredAmbiance || 'ocean');
  const [volume, setVolume] = useState(0.6);

  const glowAnim = useRef(new Animated.Value(0.7)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;

  // Ambient glow loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.7, duration: 4500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Charge la résa et démarre le compteur
  useEffect(() => {
    (async () => {
      try {
        const { data } = await reservationsApi.get(reservationId);
        setReservation(data.reservation);
        setSecs(data.reservation.duration * 60);
        setInitialDuration(data.reservation.duration);
        if (data.reservation.ambiance) setSound(data.reservation.ambiance);
        if (data.reservation.light) setLight(data.reservation.light);
        await reservationsApi.start(reservationId).catch(() => {});
      } catch (err) {
        console.warn('[Session]', err);
      }
    })();
  }, [reservationId]);

  // Chrono décrémentation
  useEffect(() => {
    if (secs <= 0) return;
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          clearInterval(id);
          navigation.replace('Wakeup', { reservationId });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [secs > 0]);

  // Tic horloge chaque 15s (pour rester réactif sans abuser)
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  // Progress bar animation
  useEffect(() => {
    const totalSecs = (initialDuration + extendedBy) * 60;
    if (totalSecs > 0) {
      Animated.timing(progressAnim, {
        toValue: secs / totalSecs,
        duration: 600,
        useNativeDriver: false,
      }).start();
    }
  }, [secs, initialDuration, extendedBy]);

  // ─── Quel reste d'extension dispo ? ───
  const remainingExtension = MAX_EXTENSION_MIN - extendedBy;
  const canExtend15 = remainingExtension >= 15;
  const canExtend30 = remainingExtension >= 30;
  const canExtend45 = remainingExtension >= 45;

  // Snap l'option si pas dispo
  useEffect(() => {
    if (extendOption === 45 && !canExtend45) setExtendOption(canExtend30 ? 30 : (canExtend15 ? 15 : 0));
    else if (extendOption === 30 && !canExtend30) setExtendOption(canExtend15 ? 15 : 0);
  }, [canExtend45, canExtend30, canExtend15, extendOption]);

  const handleExtend = async () => {
    if (!extendOption) return;
    try {
      await reservationsApi.extend(reservationId, { addMinutes: extendOption }).catch(() => {});
      setSecs((s) => s + extendOption * 60);
      setExtendedBy((d) => d + extendOption);
      setShowExtend(false);
      // Notif système : prolongation confirmée
      notifyExtensionConfirmed({
        minutes: extendOption,
        totalPrice: extendOption * PRICE_PER_MIN,
      }).catch(() => {});
    } catch (err) {
      console.warn(err);
    }
  };

  const handleQuit = () => {
    Alert.alert(
      'Terminer ta sieste ?',
      'Tu n\'as pas fini ta sieste, est-ce volontaire ?',
      [
        { text: 'Non, je continue', style: 'cancel' },
        {
          text: 'Oui, terminer',
          style: 'destructive',
          onPress: () => navigation.replace('Wakeup', { reservationId }),
        },
      ],
      { cancelable: true }
    );
  };

  // Heure de fin estimée
  const endTime = new Date(Date.now() + secs * 1000);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" hidden />

      {/* HTML-style background : radial gradient + noise overlay */}
      <LinearGradient
        colors={['#1A3A50', '#0A1620', '#060E16']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <Text style={styles.capName}>
          ▸ {reservation?.capsule?.name?.toUpperCase()} · {(sound || 'ocean').toUpperCase()}
        </Text>

        <View style={styles.content}>
          {/* ════════════════════════════════════════════════ */}
          {/* HEURE COURANTE (en gros) + temps restant (sous)  */}
          {/* Plus de mascotte, plus de Mire — épuré           */}
          {/* ════════════════════════════════════════════════ */}
          <Text style={styles.clock}>{formatClock(now)}</Text>
          <View style={styles.subline}>
            <Feather name="clock" size={12} color="rgba(240,237,231,0.45)" />
            <Text style={styles.subText}>
              <Text style={styles.subTextStrong}>{formatChrono(secs)}</Text>
              <Text>  restant · fin à {formatClock(endTime)}</Text>
            </Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>

          {extendedBy > 0 && (
            <View style={styles.extendedBadge}>
              <Feather name="plus" size={10} color={colors.copper} />
              <Text style={styles.extendedText}>
                PROLONGÉ DE {extendedBy} MIN
              </Text>
            </View>
          )}

          {extendedBy >= MAX_EXTENSION_MIN && (
            <Text style={styles.maxBadge}>● PROLONGATION MAX ATTEINTE</Text>
          )}
        </View>

        <View style={styles.controls}>
          <Pressable style={styles.btnAmb} onPress={() => setShowAmbiance(true)}>
            <Feather name="sliders" size={15} color={colors.copperPale} />
            <Text style={styles.btnAmbText}>Ambiance</Text>
          </Pressable>

          <Pressable
            style={[styles.btnExt, remainingExtension < 15 && styles.btnExtDisabled]}
            onPress={() => remainingExtension >= 15 && setShowExtend(true)}
            disabled={remainingExtension < 15}
          >
            <Feather
              name="plus"
              size={15}
              color={remainingExtension < 15 ? 'rgba(240,237,231,0.3)' : colors.copper}
            />
            <Text
              style={[
                styles.btnExtText,
                remainingExtension < 15 && { color: 'rgba(240,237,231,0.3)' },
              ]}
            >
              Prolonger
            </Text>
          </Pressable>

          <Pressable style={styles.btnQuit} onPress={handleQuit}>
            <Text style={styles.btnQuitText}>TERMINER</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* ═══════════════════════════════════════════════════ */}
      {/* MODAL PROLONGATION                                  */}
      {/* - mêmes tons que l'écran in-session                 */}
      {/* - prix DIRECTEMENT sur les boutons                  */}
      {/* - options non dispo → grisées                       */}
      {/* - bouton confirmer en bas                           */}
      {/* ═══════════════════════════════════════════════════ */}
      <Modal
        visible={showExtend}
        transparent
        animationType="slide"
        onRequestClose={() => setShowExtend(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowExtend(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Prolonger ?</Text>
            <Text style={styles.modalSub}>
              ▸ IL TE RESTE {remainingExtension} MIN AU MAX · 45 MIN TOTAL D'EXTENSION
            </Text>

            <View style={styles.extOpts}>
              {/* +15 min */}
              <Pressable
                onPress={() => canExtend15 && setExtendOption(15)}
                disabled={!canExtend15}
                style={[
                  styles.extOpt,
                  extendOption === 15 && canExtend15 && styles.extOptOn,
                  !canExtend15 && styles.extOptDisabled,
                ]}
              >
                <Text style={[styles.extDur, !canExtend15 && styles.extDurDisabled]}>+ 15 min</Text>
                <Text style={[styles.extPrice, !canExtend15 && styles.extPriceDisabled]}>
                  {priceFor(15)}
                </Text>
                <Text style={[styles.extNote, !canExtend15 && styles.extNoteDisabled]}>
                  recharge légère
                </Text>
              </Pressable>

              {/* +30 min */}
              <Pressable
                onPress={() => canExtend30 && setExtendOption(30)}
                disabled={!canExtend30}
                style={[
                  styles.extOpt,
                  extendOption === 30 && canExtend30 && styles.extOptOn,
                  !canExtend30 && styles.extOptDisabled,
                ]}
              >
                <Text style={[styles.extDur, !canExtend30 && styles.extDurDisabled]}>+ 30 min</Text>
                <Text style={[styles.extPrice, !canExtend30 && styles.extPriceDisabled]}>
                  {priceFor(30)}
                </Text>
                <Text style={[styles.extNote, !canExtend30 && styles.extNoteDisabled]}>
                  sieste prolongée
                </Text>
              </Pressable>

              {/* +45 min */}
              <Pressable
                onPress={() => canExtend45 && setExtendOption(45)}
                disabled={!canExtend45}
                style={[
                  styles.extOpt,
                  extendOption === 45 && canExtend45 && styles.extOptOn,
                  !canExtend45 && styles.extOptDisabled,
                ]}
              >
                <Text style={[styles.extDur, !canExtend45 && styles.extDurDisabled]}>+ 45 min</Text>
                <Text style={[styles.extPrice, !canExtend45 && styles.extPriceDisabled]}>
                  {priceFor(45)}
                </Text>
                <Text style={[styles.extNote, !canExtend45 && styles.extNoteDisabled]}>
                  max
                </Text>
              </Pressable>
            </View>

            <Text style={styles.payHint}>
              💳 Facturé sur ta carte enregistrée · pas besoin de la ressaisir
            </Text>

            <Pressable
              style={[styles.extConfirm, !extendOption && styles.extConfirmDisabled]}
              onPress={handleExtend}
              disabled={!extendOption}
            >
              <Text style={styles.extConfirmText}>
                {extendOption ? `Confirmer · ${priceFor(extendOption)}` : 'Choisis une durée'}
              </Text>
              {extendOption ? (
                <Feather name="arrow-right" size={18} color={colors.cream} />
              ) : null}
            </Pressable>

            <Pressable style={styles.extCancel} onPress={() => setShowExtend(false)}>
              <Text style={styles.extCancelText}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* ═══════════════════════════════════════════════════ */}
      {/* MODAL AMBIANCE                                      */}
      {/* ═══════════════════════════════════════════════════ */}
      <Modal
        visible={showAmbiance}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAmbiance(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowAmbiance(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Ajuste ton ambiance.</Text>

              <Text style={styles.ambLabel}>— Lumière</Text>
              <View style={styles.lightRow}>
                {LIGHTS.map((l) => {
                  const on = light === l.value;
                  return (
                    <Pressable
                      key={l.value}
                      onPress={() => setLight(l.value)}
                      style={[styles.lbtn, snoozlyShape(12), on && styles.lbtnOn]}
                    >
                      <View style={[styles.lSwatch, { backgroundColor: l.color }]} />
                      <Text style={[styles.lName, on && styles.lNameOn]}>{l.label}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.ambLabel}>— Son ambiant</Text>
              <View style={{ gap: 8 }}>
                {SOUNDS.map((s) => {
                  const on = sound === s.value;
                  return (
                    <Pressable
                      key={s.value}
                      onPress={() => setSound(s.value)}
                      style={[styles.sbtn, snoozlyShape(12), on && styles.sbtnOn]}
                    >
                      <Feather name={s.icon} size={20} color={on ? colors.copper : colors.copperPale} />
                      <Text style={styles.sName}>{s.label}</Text>
                      {on && <View style={styles.sDot} />}
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.ambLabel}>— Volume</Text>
              <View style={styles.volRow}>
                <Feather name="volume" size={14} color="rgba(240,237,231,0.4)" />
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
                <Feather name="volume-2" size={14} color="rgba(240,237,231,0.4)" />
              </View>

              <Pressable style={styles.ambConfirm} onPress={() => setShowAmbiance(false)}>
                <Text style={styles.ambConfirmText}>Appliquer</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.capBgDeep },
  ambient: {
    position: 'absolute',
    top: '15%', left: '10%', right: '10%',
    height: 300,
    backgroundColor: colors.copper,
    opacity: 0.1,
    borderRadius: 200,
    transform: [{ scaleX: 1.5 }],
  },
  capName: { ...type.labelS, color: 'rgba(240,237,231,0.25)', textAlign: 'center', paddingTop: spacing.md },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  orb: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  orbInner: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },

  // Clock (heure courante en grand)
  clock: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 80,
    color: colors.cream,
    letterSpacing: -3,
    marginTop: 24, marginBottom: 6,
    lineHeight: 80,
  },
  subline: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 18,
  },
  subText: {
    ...type.labelS,
    color: 'rgba(240,237,231,0.55)',
    letterSpacing: 1,
    textTransform: 'none',
    fontSize: 12,
  },
  subTextStrong: {
    color: colors.copperPale,
    fontFamily: 'Manrope-Bold',
  },

  // Progress bar
  progressTrack: {
    width: 220,
    height: 3,
    backgroundColor: 'rgba(240,237,231,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.copper,
  },

  extendedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    marginTop: 16,
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: 'rgba(175,118,71,0.15)',
    borderRadius: 99,
  },
  extendedText: {
    ...type.labelXS,
    color: colors.copperPale,
    fontSize: 9,
  },
  maxBadge: {
    ...type.labelXS,
    color: colors.copper,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(175,118,71,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(175,118,71,0.3)',
  },

  controls: { padding: spacing.lg, gap: 10 },
  btnAmb: {
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    backgroundColor: 'rgba(240,237,231,0.05)',
    borderWidth: 1.5,
    borderColor: 'rgba(240,237,231,0.15)',
    borderRadius: radius.pill,
  },
  btnAmbText: { ...type.bodyM, color: colors.copperPale, fontFamily: 'Manrope-SemiBold' },
  btnExt: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 13,
    backgroundColor: 'rgba(175,118,71,0.1)',
    borderWidth: 1.5,
    borderColor: 'rgba(175,118,71,0.3)',
    borderRadius: radius.pill,
  },
  btnExtDisabled: {
    backgroundColor: 'rgba(240,237,231,0.03)',
    borderColor: 'rgba(240,237,231,0.08)',
  },
  btnExtText: { ...type.bodyM, color: colors.copper, fontFamily: 'Manrope-SemiBold' },
  btnQuit: {
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: 'rgba(240,237,231,0.15)',
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  btnQuitText: { ...type.labelS, color: 'rgba(240,237,231,0.55)' },

  // ─── MODAL (même tons que session, plus chaud) ───
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet: {
    backgroundColor: colors.capBg,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalHandle: {
    width: 36, height: 4,
    backgroundColor: 'rgba(240,237,231,0.2)',
    borderRadius: 2, alignSelf: 'center', marginBottom: 18,
  },
  modalTitle: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 32, color: colors.cream, marginBottom: 4,
  },
  modalSub: { ...type.labelXS, color: 'rgba(240,237,231,0.45)', marginBottom: 18 },

  // ─── 3 options de prolongation côte à côte ───
  extOpts: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  extOpt: {
    flex: 1,
    padding: 14,
    paddingVertical: 18,
    backgroundColor: 'rgba(240,237,231,0.04)',
    borderWidth: 1.5,
    borderColor: 'rgba(240,237,231,0.1)',
    borderRadius: 16,
    alignItems: 'center',
  },
  extOptOn: {
    borderColor: colors.copper,
    backgroundColor: 'rgba(175,118,71,0.15)',
  },
  extOptDisabled: {
    backgroundColor: 'rgba(240,237,231,0.02)',
    borderColor: 'rgba(240,237,231,0.06)',
    opacity: 0.4,
  },
  extDur: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 18,
    color: colors.cream,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  extDurDisabled: { color: 'rgba(240,237,231,0.4)' },
  extPrice: {
    fontFamily: 'CormorantGaramond-LightItalic',
    fontSize: 22,
    color: colors.copper,
    lineHeight: 22,
  },
  extPriceDisabled: { color: 'rgba(175,118,71,0.4)' },
  extNote: {
    ...type.caption,
    color: 'rgba(240,237,231,0.4)',
    fontSize: 10,
    marginTop: 4,
  },
  extNoteDisabled: { color: 'rgba(240,237,231,0.25)' },

  payHint: {
    ...type.caption,
    color: 'rgba(240,237,231,0.45)',
    textAlign: 'center',
    marginBottom: 14,
    fontSize: 11,
  },

  extConfirm: {
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    backgroundColor: colors.copper,
    borderRadius: radius.pill,
  },
  extConfirmDisabled: {
    backgroundColor: 'rgba(240,237,231,0.08)',
  },
  extConfirmText: { ...type.button, color: colors.cream, fontFamily: 'Manrope-Bold' },
  extCancel: { alignItems: 'center', paddingVertical: 12, marginTop: 4 },
  extCancelText: { ...type.labelS, color: 'rgba(240,237,231,0.45)' },

  // ─── Ambiance modal ─── (gardés depuis l'ancien)
  ambLabel: { ...type.labelS, color: 'rgba(240,237,231,0.35)', marginTop: 18, marginBottom: 12 },
  lightRow: { flexDirection: 'row', gap: 8 },
  lbtn: {
    flex: 1, paddingVertical: 14,
    backgroundColor: 'rgba(240,237,231,0.04)',
    borderWidth: 1.5, borderColor: 'rgba(240,237,231,0.08)',
    alignItems: 'center', gap: 8,
  },
  lbtnOn: { backgroundColor: 'rgba(175,118,71,0.12)', borderColor: colors.copper },
  lSwatch: { width: 28, height: 28, borderRadius: 14 },
  lName: { ...type.labelXS, color: 'rgba(240,237,231,0.6)', fontSize: 10 },
  lNameOn: { color: colors.copper },

  sbtn: {
    backgroundColor: 'rgba(240,237,231,0.04)',
    borderWidth: 1.5, borderColor: 'rgba(240,237,231,0.08)',
    padding: 14, paddingHorizontal: 16,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  sbtnOn: { borderColor: colors.copper, backgroundColor: 'rgba(175,118,71,0.1)' },
  sName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 18, color: colors.cream, flex: 1 },
  sDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.copper },

  volRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  volTrack: { flex: 1, height: 6, backgroundColor: 'rgba(240,237,231,0.1)', borderRadius: 3, position: 'relative' },
  volFill: { height: '100%', backgroundColor: colors.copper, borderRadius: 3 },
  volThumb: {
    position: 'absolute', top: -6, width: 18, height: 18, borderRadius: 9,
    backgroundColor: colors.cream, borderWidth: 2, borderColor: colors.copper, marginLeft: -9,
  },

  ambConfirm: {
    marginTop: 18,
    paddingVertical: 16,
    backgroundColor: colors.copper,
    borderRadius: radius.pill,
    alignItems: 'center',
  },
  ambConfirmText: { ...type.button, color: colors.cream },
});

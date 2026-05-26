import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Snoo from '../../components/Snoo';
import Button from '../../components/Button';
import QRPattern from '../../components/QRPattern';
import { reservationsApi } from '../../api/client';
import { notifyReservation } from '../../services/notifications';
import { colors, type, spacing, snoozlyShape } from '../../theme';

const formatDate = (d) => {
  const date = new Date(d);
  const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  return `${days[date.getDay()]} ${date.getDate()} · ${date.toTimeString().slice(0, 5)}`;
};

export default function ConfirmScreen({ navigation, route }) {
  const { reservationId, allowExtend } = route.params || {};
  const [reservation, setReservation] = useState(null);
  const [notifFired, setNotifFired] = useState(false);

  useEffect(() => {
    reservationsApi.get(reservationId).then(({ data }) => setReservation(data.reservation));
  }, [reservationId]);

  // ── Dès que la résa est chargée, on envoie les notifs (confirm + rappel + top départ)
  useEffect(() => {
    if (reservation && !notifFired) {
      notifyReservation({
        capsuleName: reservation.capsule?.name || 'Ta capsule',
        startsAt: reservation.startsAt,
        duration: reservation.duration,
      }).catch(() => {});
      setNotifFired(true);
    }
  }, [reservation, notifFired]);

  if (!reservation) return <View style={styles.root} />;

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.top}>
            <Snoo variant="jump" size={120} animation="float" />
          </View>
          <Text style={styles.title}>Réservé.</Text>
          <Text style={styles.sub}>▸ TA CAPSULE T'ATTEND</Text>

          {/* Card */}
          <View style={[styles.card, snoozlyShape(32)]}>
            <View style={styles.cardTag}>
              <View style={styles.cardTagDot} />
              <Text style={styles.cardTagText}>RÉSERVATION CONFIRMÉE</Text>
            </View>
            <Text style={styles.cardName}>{reservation.capsule?.name}.</Text>

            <View style={styles.row}>
              <Text style={styles.rowL}>Créneau</Text>
              <Text style={styles.rowV}>{formatDate(reservation.startsAt)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowL}>Durée</Text>
              <Text style={styles.rowV}>{reservation.duration} minutes</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowL}>Lieu</Text>
              <Text style={styles.rowV}>
                {reservation.capsule?.location?.floor} · {reservation.capsule?.location?.wing}
              </Text>
            </View>
            {reservation.ambiance && (
              <View style={styles.row}>
                <Text style={styles.rowL}>Ambiance</Text>
                <Text style={styles.rowV}>
                  {{ ocean: 'Océan', forest: 'Forêt', rain: 'Pluie', silence: 'Silence' }[reservation.ambiance] || 'Océan'}
                </Text>
              </View>
            )}
            {allowExtend !== undefined && (
              <View style={styles.row}>
                <Text style={styles.rowL}>Prolongation</Text>
                <Text style={styles.rowV}>{allowExtend ? 'Autorisée · 1 tap' : 'Désactivée'}</Text>
              </View>
            )}
            <View style={[styles.row, styles.rowLast]}>
              <Text style={styles.rowL}>Montant</Text>
              <Text style={styles.rowV}>{reservation.price.toFixed(2).replace('.', ',')} €</Text>
            </View>

            {/* ─── UX v1 : Carte sauvegardée affichée ─── */}
            <View style={styles.payRow}>
              <View style={styles.payIc}>
                <Feather name="credit-card" size={14} color={colors.cream} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.payL}>Payé · Visa •••• 4271</Text>
                <Text style={styles.payS}>CARTE SAUVEGARDÉE · TU NE LA RESAISIS PAS</Text>
              </View>
              <Feather name="check" size={16} color={colors.sageDeep} />
            </View>
          </View>

          {/* QR mini */}
          <Pressable
            style={[styles.qrCard, snoozlyShape(24)]}
            onPress={() => navigation.navigate('Access', { reservationId })}
          >
            <Text style={styles.qrCardLabel}>▸ CODE D'ACCÈS</Text>
            <QRPattern size={130} />
            <Text style={styles.qrCode}>{reservation.accessCode}</Text>
            <Text style={styles.qrHint}>SCANNE À LA PORTE · TOUCHE POUR AGRANDIR</Text>
          </Pressable>
        </ScrollView>

        <View style={styles.cta}>
          <Button
            label="Accéder à ma capsule"
            variant="navy"
            onPress={() => navigation.navigate('Access', { reservationId })}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
          <Pressable onPress={() => navigation.navigate('Main')} style={styles.later}>
            <Text style={styles.laterText}>Plus tard</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  scroll: { padding: spacing.lg, paddingBottom: 120 },
  top: { alignItems: 'center', marginTop: spacing.lg, marginBottom: 16 },
  title: { ...type.display, color: colors.ink, textAlign: 'center', marginBottom: 8 },
  sub: { ...type.labelS, color: colors.inkMuted, textAlign: 'center', marginBottom: spacing.lg },

  card: { backgroundColor: colors.navy, padding: 24, marginBottom: 16, overflow: 'hidden' },
  cardTag: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  cardTagDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.copper },
  cardTagText: { ...type.labelXS, color: colors.copperPale },
  cardName: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 38, color: colors.cream, marginBottom: 18, lineHeight: 38 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(240,237,231,0.12)' },
  rowLast: { borderBottomWidth: 0 },
  rowL: { ...type.labelXS, color: 'rgba(240,237,231,0.5)' },
  rowV: { ...type.bodyM, color: colors.cream, fontFamily: 'Manrope-SemiBold' },

  payRow: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(240,237,231,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  payIc: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: 'rgba(240,237,231,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  payL: { ...type.bodyS, color: colors.cream, fontFamily: 'Manrope-SemiBold' },
  payS: { ...type.labelXS, color: 'rgba(240,237,231,0.55)', marginTop: 2, fontSize: 9 },

  qrCard: { backgroundColor: colors.white, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: colors.creamDeep },
  qrCardLabel: { ...type.labelS, color: colors.inkMuted, marginBottom: 14 },
  qrCode: { fontFamily: 'CormorantGaramond-LightItalic', fontSize: 32, color: colors.ink, letterSpacing: 6, marginTop: 14, marginBottom: 8 },
  qrHint: { ...type.labelXS, color: colors.inkFaint },

  cta: { padding: spacing.lg, gap: 10 },
  later: { alignItems: 'center', paddingVertical: 8 },
  laterText: { ...type.bodyM, color: colors.inkMuted, fontFamily: 'Manrope-SemiBold' },
});

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, Switch, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Toast from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { getApiError } from '../../api/client';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

const DURATIONS = [20, 30, 45];
const AMBIANCES = [
  { value: 'ocean', label: 'Océan' },
  { value: 'forest', label: 'Forêt' },
  { value: 'rain', label: 'Pluie' },
  { value: 'silence', label: 'Silence' },
];
const LIGHTS = [
  { value: 'sunset', label: 'Coucher' },
  { value: 'twilight', label: 'Crépuscule' },
  { value: 'night', label: 'Nuit' },
  { value: 'off', label: 'Éteinte' },
];
const CONTEXTS = [
  { value: 'student', label: 'Étudiant·e' },
  { value: 'employee', label: 'Salarié·e' },
  { value: 'other', label: 'Autre' },
];
const FREQUENCIES = [
  { value: 'occasional', label: 'Occasionnelle' },
  { value: 'regular', label: 'Régulière' },
  { value: 'daily', label: 'Quotidienne' },
];

// ─── ProfileEditScreen ───
// Reçoit en option { section: 'account' | 'profile' | 'preferences' | 'all' }
// pour scroller / titre auto, sinon affiche tout.
export default function ProfileEditScreen({ navigation, route }) {
  const focusSection = route?.params?.section || 'all';
  const { user, updatePreferences, signOut } = useAuth();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  // ── State : profil
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [email] = useState(user?.email || '');
  const [context, setContext] = useState(user?.profile?.context || 'employee');
  const [frequency, setFrequency] = useState(user?.profile?.frequency || 'regular');

  // ── State : préférences
  const [duration, setDuration] = useState(user?.preferences?.preferredDuration || 30);
  const [ambiance, setAmbiance] = useState(user?.preferences?.preferredAmbiance || 'ocean');
  const [light, setLight] = useState(user?.preferences?.preferredLight || 'twilight');
  const [notifications, setNotifications] = useState(user?.preferences?.notifications ?? true);
  const [breathSync, setBreathSync] = useState(user?.preferences?.breathSync ?? true);
  const [progressiveWake, setProgressiveWake] = useState(user?.preferences?.progressiveWake ?? true);

  const onSave = async () => {
    if (!firstName.trim()) {
      setToast({ visible: true, message: 'Le prénom est requis', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      await updatePreferences({
        firstName,
        lastName,
        profile: { context, frequency },
        preferences: {
          preferredDuration: duration,
          preferredAmbiance: ambiance,
          preferredLight: light,
          notifications,
          breathSync,
          progressiveWake,
        },
      });
      setToast({ visible: true, message: 'Préférences enregistrées', type: 'success' });
      setTimeout(() => navigation.goBack(), 700);
    } catch (err) {
      setToast({ visible: true, message: getApiError(err), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const titleByFocus = {
    account: 'Mon compte',
    profile: 'Mon contexte',
    preferences: 'Mes préférences',
    all: 'Modifier mon profil',
  };

  const ChipRow = ({ items, value, onChange }) => (
    <View style={styles.chips}>
      {items.map((it) => {
        const v = typeof it === 'object' ? it.value : it;
        const l = typeof it === 'object' ? it.label : `${it} min`;
        return (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            style={[styles.chip, value === v && styles.chipOn]}
          >
            <Text style={[styles.chipText, value === v && styles.chipTextOn]}>{l}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  const showAccount = focusSection === 'all' || focusSection === 'account';
  const showProfile = focusSection === 'all' || focusSection === 'profile';
  const showPreferences = focusSection === 'all' || focusSection === 'preferences';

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
          <Text style={styles.topTitle}>{titleByFocus[focusSection]}</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* ═══════════════════════════════════════════════════ */}
          {/* COMPTE · identité + email                           */}
          {/* ═══════════════════════════════════════════════════ */}
          {showAccount && (
            <>
              <Text style={styles.label}>━ Identité</Text>
              <View style={styles.section}>
                <Input label="Prénom" value={firstName} onChangeText={setFirstName} icon="user" />
                <Input label="Nom" value={lastName} onChangeText={setLastName} icon="user" />
              </View>

              <Text style={styles.label}>━ Email</Text>
              <View style={styles.section}>
                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() =>
                    Alert.alert(
                      'Changer mon email',
                      'Tu recevras un lien de confirmation sur ton nouvel email.',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Continuer', onPress: () => setToast({ visible: true, message: 'Email envoyé', type: 'success' }) },
                      ]
                    )
                  }
                >
                  <Feather name="mail" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>{email}</Text>
                    <Text style={styles.staticSub}>Toucher pour changer</Text>
                  </View>
                  <Feather name="edit-2" size={14} color={colors.inkFaint} />
                </Pressable>
              </View>

              <Text style={styles.label}>━ Sécurité</Text>
              <View style={styles.section}>
                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() =>
                    Alert.alert(
                      'Changer mon mot de passe',
                      'Tu recevras un lien sécurisé par email.',
                      [
                        { text: 'Annuler', style: 'cancel' },
                        { text: 'Envoyer le lien', onPress: () => setToast({ visible: true, message: 'Lien envoyé', type: 'success' }) },
                      ]
                    )
                  }
                >
                  <Feather name="lock" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>Mot de passe</Text>
                    <Text style={styles.staticSub}>Modifié il y a 14 jours</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>

                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() =>
                    Alert.alert(
                      'Authentification à deux facteurs',
                      'Activer la 2FA renforce la sécurité de ton compte.',
                      [
                        { text: 'Plus tard', style: 'cancel' },
                        { text: 'Activer', onPress: () => setToast({ visible: true, message: '2FA bientôt disponible', type: 'success' }) },
                      ]
                    )
                  }
                >
                  <Feather name="shield" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>Double authentification</Text>
                    <Text style={styles.staticSub}>Désactivée</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>
              </View>

              <Text style={styles.label}>━ Moyens de paiement</Text>
              <View style={styles.section}>
                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() => navigation.navigate('Payment')}
                >
                  <Feather name="credit-card" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>Visa •••• 4271</Text>
                    <Text style={styles.staticSub}>Carte par défaut · expire 09/27</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>
                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() => navigation.navigate('Payment', { mode: 'add' })}
                >
                  <Feather name="plus-circle" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>Ajouter une carte</Text>
                    <Text style={styles.staticSub}>VISA · MASTERCARD · AMEX</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>
              </View>

              <Text style={styles.label}>━ Mes données</Text>
              <View style={styles.section}>
                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() => setToast({ visible: true, message: 'Téléchargement préparé. Envoyé par email.', type: 'success' })}
                >
                  <Feather name="download" size={16} color={colors.copper} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.staticVal}>Exporter mes données</Text>
                    <Text style={styles.staticSub}>JSON · RGPD</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>

                <Pressable
                  style={[styles.staticRow, snoozlyShape(14)]}
                  onPress={() =>
                    Alert.alert(
                      'Supprimer mon compte ?',
                      'Toutes tes données seront effacées définitivement après 30 jours. Tu peux annuler avant.',
                      [
                        { text: 'Garder', style: 'cancel' },
                        {
                          text: 'Supprimer',
                          style: 'destructive',
                          onPress: () => {
                            setToast({ visible: true, message: 'Demande prise en compte.', type: 'success' });
                            setTimeout(() => signOut?.(), 1000);
                          },
                        },
                      ]
                    )
                  }
                >
                  <Feather name="trash-2" size={16} color={colors.error} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.staticVal, { color: colors.error }]}>Supprimer mon compte</Text>
                    <Text style={styles.staticSub}>Action irréversible</Text>
                  </View>
                  <Feather name="chevron-right" size={16} color={colors.inkFaint} />
                </Pressable>
              </View>
            </>
          )}

          {/* ═══════════════════════════════════════════════════ */}
          {/* CONTEXTE · qui tu es                                */}
          {/* ═══════════════════════════════════════════════════ */}
          {showProfile && (
            <>
              <Text style={styles.label}>━ Mon contexte</Text>
              <View style={styles.section}>
                <ChipRow items={CONTEXTS} value={context} onChange={setContext} />
              </View>

              <Text style={styles.label}>━ Fréquence prévue</Text>
              <View style={styles.section}>
                <ChipRow items={FREQUENCIES} value={frequency} onChange={setFrequency} />
                <Text style={styles.helper}>
                  Snoozly adapte ses suggestions à la fréquence de tes pauses.
                </Text>
              </View>
            </>
          )}

          {/* ═══════════════════════════════════════════════════ */}
          {/* PRÉFÉRENCES · sieste                                */}
          {/* ═══════════════════════════════════════════════════ */}
          {showPreferences && (
            <>
              <Text style={styles.label}>━ Durée par défaut</Text>
              <View style={styles.section}>
                <ChipRow items={DURATIONS} value={duration} onChange={setDuration} />
                <Text style={styles.helper}>
                  Pré-sélectionnée à chaque réservation. Tu peux toujours la changer.
                </Text>
              </View>

              <Text style={styles.label}>━ Ambiance par défaut</Text>
              <View style={styles.section}>
                <ChipRow items={AMBIANCES} value={ambiance} onChange={setAmbiance} />
              </View>

              <Text style={styles.label}>━ Lumière par défaut</Text>
              <View style={styles.section}>
                <ChipRow items={LIGHTS} value={light} onChange={setLight} />
              </View>

              <Text style={styles.label}>━ Confort</Text>
              <View style={styles.section}>
                <View style={[styles.toggleRow, snoozlyShape(14)]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.toggleTitle}>Notifications</Text>
                    <Text style={styles.toggleSub}>Rappels & capsule libre repérée</Text>
                  </View>
                  <Switch
                    value={notifications}
                    onValueChange={setNotifications}
                    trackColor={{ false: colors.creamDarker, true: colors.copper }}
                    thumbColor={colors.cream}
                  />
                </View>
                <View style={[styles.toggleRow, snoozlyShape(14)]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.toggleTitle}>Breath sync</Text>
                    <Text style={styles.toggleSub}>3 respirations avant la sieste</Text>
                  </View>
                  <Switch
                    value={breathSync}
                    onValueChange={setBreathSync}
                    trackColor={{ false: colors.creamDarker, true: colors.copper }}
                    thumbColor={colors.cream}
                  />
                </View>
                <View style={[styles.toggleRow, snoozlyShape(14)]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.toggleTitle}>Réveil progressif</Text>
                    <Text style={styles.toggleSub}>Lumière qui monte sur 90 secondes</Text>
                  </View>
                  <Switch
                    value={progressiveWake}
                    onValueChange={setProgressiveWake}
                    trackColor={{ false: colors.creamDarker, true: colors.copper }}
                    thumbColor={colors.cream}
                  />
                </View>
              </View>
            </>
          )}
        </ScrollView>

        <View style={styles.bottom}>
          <Button
            label="Enregistrer"
            variant="copper"
            onPress={onSave}
            loading={loading}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.md,
  },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topTitle: { flex: 1, textAlign: 'center', ...type.titleL, color: colors.ink },
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },

  label: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.md, marginBottom: 10 },
  section: { marginBottom: spacing.sm },
  helper: { ...type.caption, color: colors.inkMuted, marginTop: 8, paddingHorizontal: 4 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.creamDeep,
    backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  chipText: { ...type.bodyS, color: colors.inkMuted, fontFamily: 'Manrope-SemiBold', fontSize: 13 },
  chipTextOn: { color: colors.cream },

  toggleRow: {
    backgroundColor: colors.white,
    padding: 14, paddingHorizontal: 18,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  toggleTitle: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold' },
  toggleSub: { ...type.caption, color: colors.inkMuted, marginTop: 2 },

  staticRow: {
    backgroundColor: colors.white,
    padding: 14,
    paddingHorizontal: 18,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  staticVal: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold' },
  staticSub: { ...type.caption, color: colors.inkMuted, marginTop: 2 },

  bottom: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.cream },
});

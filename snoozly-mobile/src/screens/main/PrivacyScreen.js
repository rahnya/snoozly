import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar, Switch, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Toast from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

export default function PrivacyScreen({ navigation }) {
  const { signOut } = useAuth();
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const [shareEmployer, setShareEmployer] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);

  const askDelete = () => {
    Alert.alert(
      'Supprimer mon compte ?',
      'Toutes tes données seront effacées définitivement après 30 jours. Tu peux annuler avant.',
      [
        { text: 'Garder mon compte', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            setToast({ visible: true, message: 'Compte programmé pour suppression.', type: 'success' });
            setTimeout(() => signOut?.(), 1200);
          },
        },
      ]
    );
  };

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
          <Text style={styles.topTitle}>Confidentialité</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.intro}>
            Snoozly prend soin de tes données comme de tes pauses : avec discrétion. Tu décides de tout.
          </Text>

          {/* Partage employeur */}
          <Text style={styles.label}>━ Partage avec mon employeur</Text>
          <View style={[styles.toggleRow, snoozlyShape(14)]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Partager des statistiques globales</Text>
              <Text style={styles.toggleSub}>
                Ton employeur voit la fréquentation moyenne — jamais qui ni quand.
              </Text>
            </View>
            <Switch
              value={shareEmployer}
              onValueChange={setShareEmployer}
              trackColor={{ false: colors.creamDarker, true: colors.copper }}
              thumbColor={colors.cream}
            />
          </View>

          {/* Analytics */}
          <Text style={styles.label}>━ Amélioration de l'app</Text>
          <View style={[styles.toggleRow, snoozlyShape(14)]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Analytics anonymes</Text>
              <Text style={styles.toggleSub}>
                Nous aide à identifier les écrans qui méritent d'être améliorés. Aucune donnée perso.
              </Text>
            </View>
            <Switch
              value={analytics}
              onValueChange={setAnalytics}
              trackColor={{ false: colors.creamDarker, true: colors.copper }}
              thumbColor={colors.cream}
            />
          </View>

          {/* Marketing */}
          <Text style={styles.label}>━ Communications</Text>
          <View style={[styles.toggleRow, snoozlyShape(14)]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Emails marketing</Text>
              <Text style={styles.toggleSub}>
                Nouveautés, conseils sieste, offres. Promis on n'abuse pas.
              </Text>
            </View>
            <Switch
              value={marketingEmails}
              onValueChange={setMarketingEmails}
              trackColor={{ false: colors.creamDarker, true: colors.copper }}
              thumbColor={colors.cream}
            />
          </View>

          {/* Données */}
          <Text style={styles.label}>━ Mes données</Text>

          <Pressable
            style={[styles.actionRow, snoozlyShape(14)]}
            onPress={() => setToast({ visible: true, message: 'Export envoyé par email sous 24h.', type: 'success' })}
          >
            <View style={styles.actionIc}>
              <Feather name="download" size={16} color={colors.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Exporter mes données</Text>
              <Text style={styles.actionSub}>JSON · conforme RGPD</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.inkFaint} />
          </Pressable>

          <Pressable
            style={[styles.actionRow, snoozlyShape(14)]}
            onPress={() => setToast({ visible: true, message: 'Historique de connexion envoyé par email.', type: 'success' })}
          >
            <View style={styles.actionIc}>
              <Feather name="activity" size={16} color={colors.copper} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.actionTitle}>Historique de connexion</Text>
              <Text style={styles.actionSub}>VOIR LES 30 DERNIERS JOURS</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.inkFaint} />
          </Pressable>

          <Pressable
            style={[styles.actionRow, snoozlyShape(14)]}
            onPress={askDelete}
          >
            <View style={[styles.actionIc, { backgroundColor: 'rgba(184,80,80,0.12)' }]}>
              <Feather name="trash-2" size={16} color={colors.error} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionTitle, { color: colors.error }]}>Supprimer mon compte</Text>
              <Text style={styles.actionSub}>ACTION IRRÉVERSIBLE</Text>
            </View>
            <Feather name="chevron-right" size={16} color={colors.inkFaint} />
          </Pressable>

          {/* Legal links */}
          <Text style={styles.label}>━ Mentions légales</Text>
          <Pressable style={[styles.legalLink, snoozlyShape(14)]}>
            <Text style={styles.legalText}>Politique de confidentialité</Text>
            <Feather name="external-link" size={14} color={colors.inkFaint} />
          </Pressable>
          <Pressable style={[styles.legalLink, snoozlyShape(14)]}>
            <Text style={styles.legalText}>Conditions générales d'utilisation</Text>
            <Feather name="external-link" size={14} color={colors.inkFaint} />
          </Pressable>
          <Pressable style={[styles.legalLink, snoozlyShape(14)]}>
            <Text style={styles.legalText}>Gestion des cookies</Text>
            <Feather name="external-link" size={14} color={colors.inkFaint} />
          </Pressable>

          <View style={styles.footnote}>
            <Feather name="shield" size={14} color={colors.sageDeep} />
            <Text style={styles.footnoteText}>
              Snoozly est conforme RGPD. Tes données sont stockées en Europe et chiffrées.
            </Text>
          </View>
        </ScrollView>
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
  scroll: { paddingHorizontal: spacing.lg, paddingBottom: spacing.huge },

  intro: { ...type.body, color: colors.inkMuted, marginBottom: spacing.sm, lineHeight: 21 },
  label: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.md, marginBottom: 10 },

  toggleRow: {
    backgroundColor: colors.white,
    padding: 14, paddingHorizontal: 18,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  toggleTitle: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold', marginRight: 12 },
  toggleSub: { ...type.caption, color: colors.inkMuted, marginTop: 2, marginRight: 12, lineHeight: 17 },

  actionRow: {
    backgroundColor: colors.white,
    padding: 14, paddingHorizontal: 18,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  actionIc: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.cream,
    alignItems: 'center', justifyContent: 'center',
  },
  actionTitle: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold' },
  actionSub: { ...type.labelXS, color: colors.inkMuted, marginTop: 2 },

  legalLink: {
    backgroundColor: colors.white,
    paddingVertical: 14, paddingHorizontal: 18,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  legalText: { ...type.body, color: colors.ink, fontFamily: 'Manrope-SemiBold' },

  footnote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(152,174,149,0.12)',
    padding: 14,
    borderRadius: radius.sm,
    marginTop: spacing.md,
  },
  footnoteText: { ...type.caption, color: colors.inkSoft, flex: 1, lineHeight: 18 },
});

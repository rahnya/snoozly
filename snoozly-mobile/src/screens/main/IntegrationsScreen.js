import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Toast from '../../components/Toast';
import { colors, type, spacing, snoozlyShape, radius } from '../../theme';

// ─── IntegrationsScreen ───
// Repris de la version HTML — connecte Snoozly à tes outils du quotidien
const TOOLS_INITIAL = [
  {
    id: 'gcal',
    name: 'Google Calendar',
    desc: 'Synchroniser tes siestes avec ton agenda Google.',
    color: '#4285F4',
    iconLabel: 'G',
    connected: false,
  },
  {
    id: 'outlook',
    name: 'Outlook Calendar',
    desc: 'Bloquer automatiquement les créneaux de sieste.',
    color: '#0078D4',
    iconLabel: 'O',
    connected: false,
  },
  {
    id: 'flect',
    name: 'Flect',
    desc: 'Snoozly se déclenche après une session Flect intense.',
    color: colors.copper,
    iconLabel: 'F',
    connected: false,
  },
  {
    id: 'apple-health',
    name: 'Apple Santé',
    desc: 'Partager les données de récupération vers Apple Santé.',
    color: '#FA243C',
    iconLabel: 'A',
    connected: true,
  },
  {
    id: 'slack',
    name: 'Slack',
    desc: 'Activer ton statut "en pause" pendant ta sieste.',
    color: '#4A154B',
    iconLabel: 'S',
    connected: false,
  },
];

export default function IntegrationsScreen({ navigation }) {
  const [tools, setTools] = useState(TOOLS_INITIAL);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });

  const toggle = (id) => {
    setTools(tools.map((t) => {
      if (t.id === id) {
        const newConnected = !t.connected;
        setToast({
          visible: true,
          message: newConnected ? `${t.name} connecté ✓` : `${t.name} déconnecté`,
          type: 'success',
        });
        return { ...t, connected: newConnected };
      }
      return t;
    }));
  };

  const connectedCount = tools.filter((t) => t.connected).length;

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
          <Text style={styles.topTitle}>Intégrer un outil</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.intro}>
            Connecte Snoozly à tes outils du quotidien.{'\n'}
            <Text style={{ color: colors.copper, fontFamily: 'Manrope-SemiBold' }}>
              {connectedCount} outil{connectedCount > 1 ? 's' : ''} connecté{connectedCount > 1 ? 's' : ''}.
            </Text>
          </Text>

          {tools.map((t) => (
            <View key={t.id} style={[styles.tool, snoozlyShape(14)]}>
              <View style={[styles.toolIc, { backgroundColor: `${t.color}20`, borderColor: t.color }]}>
                <Text style={[styles.toolIcLabel, { color: t.color }]}>{t.iconLabel}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.toolName}>{t.name}</Text>
                <Text style={styles.toolDesc}>{t.desc}</Text>
              </View>
              <Pressable
                onPress={() => toggle(t.id)}
                style={[styles.toolBtn, t.connected ? styles.toolBtnOn : null]}
              >
                {t.connected ? (
                  <>
                    <Feather name="check" size={12} color={colors.cream} />
                    <Text style={styles.toolBtnOnText}>LIÉ</Text>
                  </>
                ) : (
                  <Text style={styles.toolBtnText}>LIER</Text>
                )}
              </Pressable>
            </View>
          ))}

          {/* Footer info */}
          <View style={styles.legalBox}>
            <Feather name="shield" size={14} color={colors.sageDeep} />
            <Text style={styles.legalText}>
              Snoozly utilise OAuth 2.0 pour se connecter à tes outils. Tu peux révoquer l'accès à tout moment.
            </Text>
          </View>

          {/* Suggest a tool */}
          <Pressable
            style={[styles.suggestBtn, snoozlyShape(14)]}
            onPress={() => setToast({ visible: true, message: 'Merci, on note ta suggestion !', type: 'success' })}
          >
            <Feather name="plus-circle" size={16} color={colors.copper} />
            <Text style={styles.suggestText}>Suggérer un outil à intégrer</Text>
          </Pressable>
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

  intro: { ...type.body, color: colors.inkMuted, marginBottom: spacing.md, lineHeight: 21 },

  tool: {
    backgroundColor: colors.white,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: colors.creamDeep,
  },
  toolIc: {
    width: 44, height: 44,
    borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
  },
  toolIcLabel: {
    fontFamily: 'LeagueSpartan-Bold',
    fontSize: 20,
  },
  toolName: {
    fontFamily: 'Manrope-Bold',
    fontSize: 14,
    color: colors.navy,
    letterSpacing: -0.2,
  },
  toolDesc: {
    ...type.caption,
    color: colors.inkMuted,
    marginTop: 2,
    lineHeight: 16,
  },
  toolBtn: {
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: colors.navy,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  toolBtnOn: {
    backgroundColor: colors.sageDeep,
  },
  toolBtnText: {
    ...type.labelXS,
    color: colors.cream,
    fontFamily: 'Manrope-Bold',
    fontSize: 10,
  },
  toolBtnOnText: {
    ...type.labelXS,
    color: colors.cream,
    fontFamily: 'Manrope-Bold',
    fontSize: 10,
  },

  legalBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: 'rgba(152,174,149,0.12)',
    padding: 12,
    borderRadius: radius.sm,
    marginTop: spacing.md,
    marginBottom: 8,
  },
  legalText: { ...type.caption, color: colors.inkSoft, flex: 1, lineHeight: 18 },

  suggestBtn: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.copperPale,
    borderStyle: 'dashed',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  suggestText: {
    ...type.button,
    color: colors.copper,
    fontSize: 13,
  },
});

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors, type, spacing, snoozlyShape } from '../../theme';

const FAQS = [
  {
    q: 'Comment annuler une réservation ?',
    a: "Depuis Mes siestes, ouvre la réservation à venir et appuie sur Annuler. Possible jusqu'à 5 minutes avant le créneau.",
  },
  {
    q: 'Que faire si la capsule est sale ?',
    a: "Signale-le immédiatement depuis l'app : on te trouve une autre capsule et on te rembourse intégralement.",
  },
  {
    q: 'Puis-je prolonger ma sieste ?',
    a: "Oui, depuis l'écran de session, si la capsule reste disponible après ton créneau.",
  },
  {
    q: 'Comment fonctionne le réveil progressif ?',
    a: "Sur les dernières 90 secondes, la lumière monte doucement et un message t'invite à émerger sans à-coup.",
  },
  {
    q: 'Est-ce que Snoozly est confidentiel ?',
    a: "Tes données de mood et de sieste restent privées. Ton employeur ne reçoit que des statistiques anonymisées globales.",
  },
];

export default function SupportScreen({ navigation }) {
  const [open, setOpen] = useState(null);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.topBar}>
          <Pressable onPress={() => navigation.goBack()} style={styles.back}>
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Aide.</Text>

          <Text style={styles.label}>━ Questions fréquentes</Text>
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            return (
              <Pressable
                key={i}
                onPress={() => setOpen(isOpen ? null : i)}
                style={[styles.faq, snoozlyShape(14)]}
              >
                <View style={styles.faqHead}>
                  <Text style={styles.q}>▸ {f.q}</Text>
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={colors.inkFaint}
                    style={isOpen && { transform: [{ rotate: '90deg' }] }}
                  />
                </View>
                {isOpen && <Text style={styles.a}>{f.a}</Text>}
              </Pressable>
            );
          })}

          <Text style={styles.label}>━ Nous contacter</Text>
          <Pressable style={[styles.faq, snoozlyShape(14)]}>
            <View style={styles.faqHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.q}>Chat avec l'équipe</Text>
                <Text style={styles.a}>Réponse en 4 min · 9h-19h</Text>
              </View>
              <Feather name="message-circle" size={18} color={colors.copper} />
            </View>
          </Pressable>
          <Pressable style={[styles.faq, snoozlyShape(14)]}>
            <View style={styles.faqHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.q}>hello@snoozly.fr</Text>
                <Text style={styles.a}>Réponse sous 24h</Text>
              </View>
              <Feather name="mail" size={18} color={colors.copper} />
            </View>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  topBar: { padding: spacing.sm },
  back: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: spacing.lg, paddingBottom: spacing.huge },
  title: { ...type.display, color: colors.ink, marginBottom: spacing.md },
  label: { ...type.labelS, color: colors.inkFaint, marginTop: spacing.md, marginBottom: 12 },
  faq: {
    backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.creamDeep,
    padding: 14, paddingHorizontal: 18,
    marginBottom: 8,
  },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  q: { ...type.bodyM, color: colors.ink, fontFamily: 'Manrope-SemiBold', flex: 1 },
  a: { ...type.bodyS, color: colors.inkMuted, lineHeight: 20, marginTop: 8 },
});

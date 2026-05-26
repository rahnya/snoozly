import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, StatusBar, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Mire from '../../components/Mire';
import Button from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { colors, type, radius, spacing, snoozlyShape, shadow } from '../../theme';

const STEPS = [
  {
    key: 'context',
    question: 'Tu es...',
    sub: 'Pour mieux comprendre ton contexte.',
    options: [
      { value: 'student', title: 'Étudiant·e', desc: 'Université, école, prépa…', icon: 'book-open' },
      { value: 'employee', title: 'Salarié·e', desc: 'Bureau, télétravail, terrain…', icon: 'briefcase' },
      { value: 'other', title: 'Autre', desc: 'Freelance, en transition, autre', icon: 'compass' },
    ],
  },
  {
    key: 'frequency',
    question: 'À quelle fréquence ?',
    sub: 'Combien de pauses tu imagines prendre.',
    options: [
      { value: 'occasional', title: 'Occasionnellement', desc: 'Quand j\'en ressens le besoin', icon: 'cloud' },
      { value: 'regular', title: 'Régulièrement', desc: '1 à 2 fois par semaine', icon: 'repeat' },
      { value: 'daily', title: 'Quotidiennement', desc: 'C\'est ma routine', icon: 'sun' },
    ],
  },
  {
    key: 'duration',
    question: 'Ta durée idéale ?',
    sub: 'On te recommandera celle-ci par défaut.',
    options: [
      { value: 20, title: '20 minutes', desc: 'Recharge express, pas de réveil lourd', icon: 'zap' },
      { value: 30, title: '30 minutes', desc: 'Le sweet spot · le plus populaire', icon: 'star' },
      { value: 45, title: '45 minutes', desc: 'Sommeil plus profond, plus restauratif', icon: 'moon' },
    ],
  },
  {
    key: 'ambiance',
    question: 'Ton ambiance préférée ?',
    sub: 'Tu pourras la changer à tout moment.',
    options: [
      { value: 'ocean', title: 'Océan', desc: 'Vagues douces, continues', icon: 'droplet' },
      { value: 'forest', title: 'Forêt', desc: 'Bruissements, oiseaux lointains', icon: 'feather' },
      { value: 'rain', title: 'Pluie', desc: 'Pluie légère sur les feuilles', icon: 'cloud-rain' },
      { value: 'silence', title: 'Silence', desc: 'Isolation acoustique pure', icon: 'volume-x' },
    ],
  },
];

export default function OnboardingScreen({ navigation }) {
  const { user, completeOnboarding, skipOnboarding } = useAuth();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);

  const step = STEPS[stepIndex];
  const isLast = stepIndex === STEPS.length - 1;
  const selected = answers[step.key];

  const handleNext = async () => {
    if (selected === undefined) return;
    if (!isLast) {
      setStepIndex(stepIndex + 1);
    } else {
      await submitAll();
    }
  };

  const handleBack = () => {
    if (stepIndex === 0) navigation.goBack();
    else setStepIndex(stepIndex - 1);
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await skipOnboarding();
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  const submitAll = async () => {
    setLoading(true);
    try {
      await completeOnboarding({
        profile: {
          context: answers.context,
          frequency: answers.frequency,
        },
        preferences: {
          preferredDuration: answers.duration,
          preferredAmbiance: answers.ambiance,
        },
      });
      // Navigation auto vers Done via RootNavigator
      navigation.replace('OnboardingDone');
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }}>
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable onPress={handleBack} hitSlop={12} style={styles.iconBtn}>
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>

          <View style={styles.steps}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.stepBar,
                  i < stepIndex && styles.stepDone,
                  i === stepIndex && styles.stepActive,
                ]}
              />
            ))}
          </View>

          <Pressable onPress={handleSkip} hitSlop={12} style={styles.skip} disabled={loading}>
            <Text style={styles.skipText}>PASSER</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.question}>{step.question}</Text>
          <Text style={styles.sub}>{step.sub}</Text>

          <View style={styles.options}>
            {step.options.map((opt) => {
              const isOn = selected === opt.value;
              return (
                <Pressable
                  key={String(opt.value)}
                  onPress={() => setAnswers({ ...answers, [step.key]: opt.value })}
                  style={[styles.opt, snoozlyShape(20), isOn && styles.optOn]}
                >
                  <View style={[styles.optIcon, isOn && styles.optIconOn]}>
                    <Feather
                      name={opt.icon}
                      size={20}
                      color={isOn ? colors.copperPale : colors.copper}
                    />
                  </View>
                  <View style={styles.optContent}>
                    <Text style={[styles.optTitle, isOn && styles.optTitleOn]}>{opt.title}</Text>
                    <Text style={[styles.optDesc, isOn && styles.optDescOn]}>{opt.desc}</Text>
                  </View>
                  <View style={[styles.optCheck, isOn && styles.optCheckOn]}>
                    {isOn && <Feather name="check" size={14} color={colors.cream} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.bottom}>
          <Button
            label={isLast ? 'Terminer' : 'Continuer'}
            variant="navy"
            onPress={handleNext}
            disabled={selected === undefined}
            loading={loading}
            iconRight={<Feather name="arrow-right" size={18} color={colors.cream} />}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  steps: { flex: 1, flexDirection: 'row', gap: 4 },
  stepBar: {
    flex: 1, height: 3,
    backgroundColor: colors.creamDarker,
    borderRadius: 2,
  },
  stepDone: { backgroundColor: colors.sageDeep },
  stepActive: { backgroundColor: colors.navy },
  skip: { paddingHorizontal: 8, paddingVertical: 4 },
  skipText: { ...type.labelXS, color: colors.inkMuted },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  question: { ...type.display, color: colors.ink, marginTop: spacing.lg, marginBottom: 8 },
  sub: { ...type.body, color: colors.inkMuted, marginBottom: spacing.xxl },
  options: { gap: 10 },
  opt: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.creamDarker,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  optOn: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  optIcon: {
    width: 44, height: 44,
    borderRadius: 22,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optIconOn: { backgroundColor: 'rgba(244,235,213,0.1)' },
  optContent: { flex: 1 },
  optTitle: { ...type.bodyL, fontFamily: 'Manrope-SemiBold', color: colors.ink, marginBottom: 2 },
  optTitleOn: { color: colors.cream },
  optDesc: { ...type.caption, color: colors.inkMuted },
  optDescOn: { color: 'rgba(244,235,213,0.55)' },
  optCheck: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: colors.cream,
    borderWidth: 1.5,
    borderColor: colors.creamDarker,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optCheckOn: { backgroundColor: colors.copper, borderColor: colors.copper },
  bottom: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, paddingTop: spacing.sm },
});

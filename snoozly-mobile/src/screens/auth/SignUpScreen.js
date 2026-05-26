import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, KeyboardAvoidingView,
  Platform, ScrollView, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Toast from '../../components/Toast';
import { useAuth } from '../../context/AuthContext';
import { getApiError } from '../../api/client';
import { colors, type, spacing } from '../../theme';

export default function SignUpScreen({ navigation }) {
  const { signUp } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });

  const validate = () => {
    const e = {};
    if (!firstName.trim()) e.firstName = 'Prénom requis';
    if (!email.trim()) e.email = 'Email requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Email invalide';
    if (!password) e.password = 'Mot de passe requis';
    else if (password.length < 8) e.password = 'Minimum 8 caractères';
    if (!acceptTerms) e.terms = 'Tu dois accepter les conditions';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signUp(email.trim().toLowerCase(), password, firstName.trim());
    } catch (err) {
      setToast({ visible: true, message: getApiError(err), type: 'error' });
    } finally {
      setLoading(false);
    }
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
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <Pressable onPress={() => navigation.goBack()} style={styles.back} hitSlop={12}>
            <Feather name="arrow-left" size={20} color={colors.ink} />
          </Pressable>

          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.head}>
              <Text style={styles.title}>Bienvenue.</Text>
              <Text style={styles.sub}>Crée ton compte en 30 secondes.</Text>
            </View>

            <Input
              label="Prénom"
              placeholder="Sofia"
              icon="user"
              value={firstName}
              onChangeText={(v) => { setFirstName(v); setErrors({ ...errors, firstName: null }); }}
              autoCapitalize="words"
              error={errors.firstName}
            />
            <Input
              label="Email"
              placeholder="ton@email.fr"
              icon="mail"
              value={email}
              onChangeText={(v) => { setEmail(v); setErrors({ ...errors, email: null }); }}
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />
            <Input
              label="Mot de passe"
              placeholder="Minimum 8 caractères"
              icon="lock"
              value={password}
              onChangeText={(v) => { setPassword(v); setErrors({ ...errors, password: null }); }}
              secureTextEntry
              error={errors.password}
              hint={!errors.password ? 'Choisis un mot de passe fort, on ne pourra pas le retrouver' : null}
            />

            <Pressable
              onPress={() => { setAcceptTerms(!acceptTerms); setErrors({ ...errors, terms: null }); }}
              style={styles.checkbox}
            >
              <View style={[styles.box, acceptTerms && styles.boxOn]}>
                {acceptTerms && <Feather name="check" size={14} color={colors.cream} />}
              </View>
              <Text style={styles.checkboxText}>
                J'accepte les <Text style={styles.link}>conditions</Text> et la{' '}
                <Text style={styles.link}>confidentialité</Text>
              </Text>
            </Pressable>
            {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}

            <Button
              label="Créer mon compte"
              variant="navy"
              onPress={onSubmit}
              loading={loading}
              style={{ marginTop: spacing.lg }}
            />
          </ScrollView>

          <View style={styles.bottom}>
            <Text style={styles.bottomText}>
              Tu as déjà un compte ?{' '}
              <Text
                style={styles.bottomLink}
                onPress={() => navigation.replace('SignIn')}
              >
                Connexion
              </Text>
            </Text>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.cream },
  back: {
    width: 40, height: 40,
    alignItems: 'center', justifyContent: 'center',
    marginTop: spacing.sm,
    marginLeft: spacing.xs,
  },
  scroll: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  head: { marginTop: spacing.lg, marginBottom: spacing.xl },
  title: { ...type.display, color: colors.ink, marginBottom: 8 },
  sub: { ...type.body, color: colors.inkMuted },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: spacing.md,
    paddingVertical: 4,
  },
  box: {
    width: 22, height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.creamDarker,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  boxOn: { backgroundColor: colors.navy, borderColor: colors.navy },
  checkboxText: { ...type.bodyS, color: colors.inkSoft, flex: 1, lineHeight: 20 },
  link: { color: colors.navy, fontFamily: 'Manrope-SemiBold' },
  errorText: { ...type.caption, color: colors.error, marginTop: 6, marginLeft: 34 },
  bottom: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  bottomText: { ...type.body, color: colors.inkMuted },
  bottomLink: {
    color: colors.navy,
    fontFamily: 'Manrope-SemiBold',
  },
});

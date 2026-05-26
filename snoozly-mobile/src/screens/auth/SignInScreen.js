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

export default function SignInScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' });

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email requis';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Email invalide';
    if (!password) e.password = 'Mot de passe requis';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Navigation auto via RootNavigator
    } catch (err) {
      setToast({
        visible: true,
        message: getApiError(err),
        type: 'error',
      });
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
              <Text style={styles.title}>Te revoilà.</Text>
              <Text style={styles.sub}>Connecte-toi pour retrouver tes capsules.</Text>
            </View>

            <View style={styles.form}>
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
                placeholder="••••••••"
                icon="lock"
                value={password}
                onChangeText={(v) => { setPassword(v); setErrors({ ...errors, password: null }); }}
                secureTextEntry
                error={errors.password}
              />

              <Pressable onPress={() => {}} style={styles.forgot}>
                <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
              </Pressable>

              <Button
                label="Se connecter"
                variant="navy"
                onPress={onSubmit}
                loading={loading}
                style={{ marginTop: spacing.sm }}
              />
            </View>
          </ScrollView>

          <View style={styles.bottom}>
            <Text style={styles.bottomText}>
              Pas encore de compte ?{' '}
              <Text
                style={styles.bottomLink}
                onPress={() => navigation.replace('SignUp')}
              >
                Crée-le ici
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
  form: { },
  forgot: { alignSelf: 'flex-end', paddingVertical: 4 },
  forgotText: { ...type.bodyS, color: colors.navy, fontFamily: 'Manrope-SemiBold' },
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

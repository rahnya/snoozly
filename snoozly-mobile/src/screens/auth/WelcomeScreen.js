import React from 'react';
import { View, Text, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Snoo from '../../components/Snoo';
import Button from '../../components/Button';
import { colors, type, spacing } from '../../theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[colors.navyDeep, colors.navy, colors.tealDeep]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.bgGlow} pointerEvents="none" />

      <SafeAreaView style={styles.safe}>
        <View style={styles.top}>
          <Text style={styles.logo}>Snoo<Text style={styles.logoZ}>z</Text>ly</Text>
          <Text style={styles.tag}>▸ TON ÉNERGIE, RECHARGÉE</Text>
        </View>

        <View style={styles.middle}>
          <View style={styles.centerSnoo}>
            <Snoo variant="focus" size={180} animation="float" />
          </View>
          <Text style={styles.headline}>Le repos retrouve{'\n'}sa place.</Text>
          <Text style={styles.sub}>
            Des capsules de repos là où tu travailles.{'\n'}
            Quand tu en as besoin.
          </Text>
        </View>

        <View style={styles.bottom}>
          <Button
            label="Créer un compte"
            variant="copper"
            onPress={() => navigation.navigate('SignUp')}
          />
          <Button
            label="J'ai déjà un compte"
            variant="ghostLight"
            onPress={() => navigation.navigate('SignIn')}
            style={{ marginTop: spacing.sm }}
            haptic={false}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.navyDeep },
  bgGlow: {
    position: 'absolute',
    top: '20%',
    left: '50%',
    width: 400, height: 400,
    marginLeft: -200,
    borderRadius: 200,
    backgroundColor: colors.copper,
    opacity: 0.12,
  },
  safe: { flex: 1, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  top: { paddingTop: spacing.lg, alignItems: 'center' },
  logo: {
    ...type.logo,
    color: colors.cream,
    fontSize: 48,
  },
  logoZ: {
    color: colors.copperPale,
  },
  tag: {
    ...type.labelS,
    color: colors.copperPale,
    marginTop: spacing.xs,
    letterSpacing: 3,
  },
  middle: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  centerSnoo: { marginBottom: spacing.xl },
  headline: {
    ...type.display,
    color: colors.cream,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontSize: 36,
    lineHeight: 38,
  },
  sub: {
    ...type.body,
    color: 'rgba(240,237,231,0.65)',
    textAlign: 'center',
    maxWidth: 280,
  },
  bottom: { gap: spacing.sm },
});

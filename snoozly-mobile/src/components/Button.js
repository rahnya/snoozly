import React from 'react';
import { Pressable, Text, View, ActivityIndicator, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, type, radius, shadow, spacing } from '../theme';

/**
 * Button universel
 * variants: navy | copper | cream | ghost | ghostLight
 */
export default function Button({
  label,
  onPress,
  variant = 'navy',
  loading = false,
  disabled = false,
  icon = null,
  iconRight = null,
  style,
  textStyle,
  haptic = true,
}) {
  const handlePress = () => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress?.();
  };

  const variantStyle = styles[variant] || styles.navy;
  const variantTextStyle = textStyles[variant] || textStyles.navy;

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        variantStyle,
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'navy' || variant === 'copper' ? colors.cream : colors.ink}
          size="small"
        />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.iconLeft}>{icon}</View>}
          <Text style={[styles.label, variantTextStyle, textStyle]}>{label}</Text>
          {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  iconLeft: { marginRight: spacing.xs },
  iconRight: { marginLeft: spacing.xs },
  label: {
    ...type.button,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.4 },

  // Variants
  navy: { backgroundColor: colors.navy, ...shadow.cta },
  copper: { backgroundColor: colors.copper, ...shadow.ctaCopper },
  cream: { backgroundColor: colors.creamLight, ...shadow.sm },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.inkGhost,
  },
  ghostLight: {
    backgroundColor: 'rgba(244,235,213,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(244,235,213,0.18)',
  },
});

const textStyles = StyleSheet.create({
  navy: { color: colors.cream },
  copper: { color: colors.cream },
  cream: { color: colors.ink },
  ghost: { color: colors.ink },
  ghostLight: { color: colors.cream },
});

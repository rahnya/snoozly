import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, snoozlyShape, shadow, spacing } from '../theme';

/**
 * SnoozlyCard — card avec border-radius asymétrique (24px 0 24px 0)
 * Notre signature géométrique
 */
export default function SnoozlyCard({
  children,
  variant = 'light', // light (cream) | navy | copper
  size = 24,
  style,
  ...props
}) {
  const variantStyle = {
    light: { backgroundColor: colors.white },
    navy: { backgroundColor: colors.navy },
    copper: { backgroundColor: colors.copper },
    cream: { backgroundColor: colors.creamLight },
  }[variant];

  return (
    <View
      style={[
        styles.card,
        variantStyle,
        snoozlyShape(size),
        shadow.sm,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    overflow: 'hidden',
  },
});

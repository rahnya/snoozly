import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { colors, type, spacing } from '../theme';

/**
 * TicketStrip — composant signature
 * Bandeau navy avec encoches latérales (effet ticket)
 */
export default function TicketStrip({
  left,
  right,
  variant = 'light', // light (sur cream) | dark (sur capsule sombre)
  showDot = true,
  containerStyle,
}) {
  const dotAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!showDot) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, {
          toValue: 0.4,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(dotAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [dotAnim, showDot]);

  const notchColor = variant === 'dark' ? colors.capBg : colors.cream;

  return (
    <View style={[styles.outer, containerStyle]}>
      <View style={[styles.notch, styles.notchLeft, { backgroundColor: notchColor }]} />
      <View style={styles.strip}>
        <View style={styles.row}>
          {showDot && (
            <Animated.View style={[styles.dot, { opacity: dotAnim }]} />
          )}
          <Text style={styles.text}>{left}</Text>
        </View>
        {right && <Text style={styles.textAccent}>{right}</Text>}
      </View>
      <View style={[styles.notch, styles.notchRight, { backgroundColor: notchColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    position: 'relative',
    marginHorizontal: 22,
  },
  strip: {
    backgroundColor: colors.navy,
    paddingVertical: 10,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.copper,
    marginRight: 8,
  },
  text: {
    ...type.labelS,
    color: colors.cream,
  },
  textAccent: {
    ...type.labelS,
    color: colors.copper,
  },
  notch: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    top: '50%',
    marginTop: -7,
  },
  notchLeft: { left: -7 },
  notchRight: { right: -7 },
});

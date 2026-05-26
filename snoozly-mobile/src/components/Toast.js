import React, { useEffect, useRef } from 'react';
import { Animated, Text, View, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, type, radius, spacing, shadow } from '../theme';

export default function Toast({ message, type: variant = 'info', visible, onHide }) {
  const translateY = useRef(new Animated.Value(-120)).current;
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 12,
      }).start();

      const timeout = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: -120,
          duration: 300,
          useNativeDriver: true,
        }).start(() => onHide?.());
      }, 3000);

      return () => clearTimeout(timeout);
    } else {
      Animated.timing(translateY, {
        toValue: -120,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  const bgColor = {
    info: colors.navy,
    success: colors.sageDeep,
    error: colors.error,
  }[variant];

  const iconName = {
    info: 'info',
    success: 'check-circle',
    error: 'alert-circle',
  }[variant];

  return (
    <Animated.View
      style={[
        styles.toast,
        { top: insets.top + 12, backgroundColor: bgColor, transform: [{ translateY }] },
      ]}
      pointerEvents={visible ? 'auto' : 'none'}
    >
      <Pressable onPress={onHide} style={styles.row}>
        <Feather name={iconName} size={18} color={colors.cream} />
        <Text style={styles.text}>{message}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    zIndex: 1000,
    ...shadow.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  text: { ...type.bodyM, color: colors.cream, flex: 1 },
});

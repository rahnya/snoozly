import React, { useState } from 'react';
import { View, TextInput, Text, Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, type, radius, spacing } from '../theme';

export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  icon, // Feather icon name
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = false,
  error,
  hint,
  style,
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <View style={[styles.wrap, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputWrapFocused,
          !!error && styles.inputWrapError,
        ]}
      >
        {icon && (
          <Feather
            name={icon}
            size={18}
            color={focused ? colors.navy : colors.inkFaint}
            style={styles.iconLeft}
          />
        )}
        <TextInput
          style={[styles.input, !icon && styles.inputNoIcon]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.inkFaint}
          secureTextEntry={hidden}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secureTextEntry && (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={8} style={styles.iconRight}>
            <Feather
              name={hidden ? 'eye' : 'eye-off'}
              size={18}
              color={colors.inkFaint}
            />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!error && !!hint && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  label: {
    ...type.labelS,
    color: colors.inkMuted,
    marginBottom: spacing.xs,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.creamDarker,
    paddingHorizontal: spacing.md,
  },
  inputWrapFocused: {
    borderColor: colors.navy,
    backgroundColor: colors.creamLight,
  },
  inputWrapError: {
    borderColor: colors.error,
  },
  iconLeft: { marginRight: spacing.sm },
  iconRight: { marginLeft: spacing.sm },
  input: {
    flex: 1,
    ...type.bodyL,
    color: colors.ink,
    paddingVertical: 16,
  },
  inputNoIcon: { paddingLeft: 0 },
  error: {
    ...type.caption,
    color: colors.error,
    marginTop: 6,
  },
  hint: {
    ...type.caption,
    color: colors.inkMuted,
    marginTop: 6,
  },
});

import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors, radius } from '../theme';

export function Button({ label, onPress, variant = 'primary', style }) {
  const boxStyles = {
    primary: styles.primary,
    outline: styles.outline,
    danger: styles.danger,
  };
  const textStyles = {
    primary: styles.primaryText,
    outline: styles.outlineText,
    danger: styles.dangerText,
  };
  return (
    <TouchableOpacity
      accessibilityRole="button"
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.buttonBase, boxStyles[variant] ?? styles.primary, style]}
    >
      <Text style={[styles.buttonTextBase, textStyles[variant] ?? styles.primaryText]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  error,
  maxLength,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSoft}
        keyboardType={keyboardType}
        maxLength={maxLength ?? 60}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function NoteText({ children, style }) {
  return <Text style={[styles.note, style]}>{children}</Text>;
}

export function SectionTitle({ children, style }) {
  return <Text style={[styles.sectionTitle, style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  buttonBase: {
    borderRadius: radius.medium,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonTextBase: {
    fontSize: 16,
    fontWeight: '600',
  },
  primary: {
    backgroundColor: colors.teal,
  },
  primaryText: {
    color: colors.white,
  },
  outline: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.teal,
  },
  outlineText: {
    color: colors.tealDark,
  },
  danger: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.danger,
  },
  dangerText: {
    color: colors.danger,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.large,
    padding: 16,
  },
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.medium,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  error: {
    marginTop: 6,
    fontSize: 13,
    color: colors.danger,
  },
  note: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSoft,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textSoft,
    marginBottom: 8,
    marginTop: 8,
  },
});

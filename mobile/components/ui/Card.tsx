import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { BorderRadius, Shadows } from '@/utils/theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined';
}

export function Card({ children, style, variant = 'default' }: Props) {
  const { colors } = useThemeStore();

  const getCardStyle = (): ViewStyle[] => {
    const base: ViewStyle = {
      backgroundColor: colors.surface,
      borderRadius: BorderRadius.lg,
      padding: 16,
    };

    const variants: Record<string, ViewStyle> = {
      default: {},
      elevated: { ...Shadows.md },
      outlined: { borderWidth: 1, borderColor: colors.border },
    };

    return [base, variants[variant], style || {}];
  };

  return <View style={getCardStyle()}>{children}</View>;
}

export function Badge({ text, color }: { text: string; color: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});

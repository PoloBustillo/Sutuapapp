import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  icon,
}: Props) {
  const { colors } = useThemeStore();

  const getButtonStyle = () => {
    const base: ViewStyle = {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      opacity: disabled ? 0.6 : 1,
    };

    const sizes = { sm: { paddingVertical: 8, paddingHorizontal: 12 }, md: { paddingVertical: 12, paddingHorizontal: 16 }, lg: { paddingVertical: 16, paddingHorizontal: 24 } };

    const variants: Record<string, ViewStyle> = {
      primary: { backgroundColor: colors.primary },
      secondary: { backgroundColor: colors.secondary },
      outline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.primary },
      ghost: { backgroundColor: 'transparent' },
    };

    return [base, sizes[size], variants[variant], style];
  };

  const getTextColor = () => {
    if (variant === 'primary' || variant === 'secondary') return colors.textInverse;
    return colors.primary;
  };

  return (
    <TouchableOpacity style={getButtonStyle()} onPress={onPress} disabled={disabled || loading}>
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {icon}
          <Text style={[styles.text, { color: getTextColor(), fontSize: size === 'sm' ? 14 : size === 'lg' ? 18 : 16 }]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  text: { fontWeight: '600', marginLeft: 8 },
});

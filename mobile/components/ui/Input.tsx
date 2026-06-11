import React from 'react';
import { TextInput, View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';

interface Props {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  error?: string;
  disabled?: boolean;
  style?: ViewStyle;
  inputStyle?: ViewStyle;
  noBackground?: boolean;
  children?: React.ReactNode;
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  disabled = false,
  style,
  inputStyle,
  noBackground = false,
  children,
}: Props) {
  const { colors } = useThemeStore();

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <View style={[
        noBackground ? styles.inputNoBg : [
          styles.input,
          {
            backgroundColor: colors.surfaceVariant,
            color: colors.text,
            borderColor: error ? colors.error : colors.border,
          },
        ],
        disabled && styles.disabled,
        inputStyle,
      ]}>
        <TextInput
          style={[noBackground ? styles.textInputNoBg : styles.textInput, { color: colors.text }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
        />
        {children}
      </View>
      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 8, padding: 12, fontSize: 16 },
  inputNoBg: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  textInput: { flex: 1, fontSize: 16 },
  textInputNoBg: { flex: 1, fontSize: 16, paddingVertical: 12 },
  disabled: { opacity: 0.5 },
  error: { fontSize: 12, marginTop: 4 },
});

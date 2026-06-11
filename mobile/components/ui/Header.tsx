import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { Bell, LogOut, ArrowLeft } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface Props {
  title?: string;
  showLogo?: boolean;
  showBack?: boolean;
}

export function Header({ title, showLogo = false, showBack = false }: Props) {
  const { colors } = useThemeStore();
  const { logout } = useAuthStore();
  const router = useRouter();

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      {showBack && (
        <TouchableOpacity style={styles.iconButton} onPress={() => router.back()}>
          <ArrowLeft color="#fff" size={22} />
        </TouchableOpacity>
      )}
      {showLogo && (
        <Image
          source={require('@/assets/images/logo-suntuap.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      )}
      {title && <Text style={[styles.title, showBack && { marginLeft: 8 }]}>{title}</Text>}
      <View style={styles.actions}>
        {!showBack && (
          <TouchableOpacity style={styles.iconButton}>
            <Bell color="#fff" size={22} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => {
            logout();
            router.replace('/(auth)/login');
          }}
        >
          <LogOut color="#fff" size={22} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
  },
  logo: { width: 40, height: 40 },
  title: { color: '#fff', fontSize: 18, fontWeight: 'bold', flex: 1, marginLeft: 12 },
  actions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

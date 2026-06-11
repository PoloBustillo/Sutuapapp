import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { Header, Card } from '@/components/ui';
import { User, Mail, Building, MapPin, Moon, Sun, LogOut } from 'lucide-react-native';

export default function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useThemeStore();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Mi Perfil" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <User color="#fff" size={40} />
        </View>
        <Text style={[styles.name, { color: colors.text }]}>{user?.email}</Text>
        <Text style={[styles.role, { color: colors.textSecondary }]}>{user?.role}</Text>

        <Card variant="outlined" style={styles.infoCard}>
          <InfoRow icon={<Mail color={colors.primary} size={18} />} label="Email" value={user?.email || '—'} colors={colors} />
          <InfoRow icon={<Building color={colors.primary} size={18} />} label="Rol" value={user?.role || '—'} colors={colors} />
        </Card>

        <TouchableOpacity style={[styles.themeToggle, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={toggleTheme}>
          {isDark ? <Sun color={colors.accent} size={20} /> : <Moon color={colors.primary} size={20} />}
          <Text style={[styles.themeText, { color: colors.text }]}>{isDark ? 'Modo Claro' : 'Modo Oscuro'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.logoutBtn, { backgroundColor: colors.error }]} onPress={handleLogout}>
          <LogOut color="#fff" size={20} />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function InfoRow({ icon, label, value, colors }: { icon: any; label: string; value: string; colors: any }) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      {icon}
      <View style={{ marginLeft: 12, flex: 1 }}>
        <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
        <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { alignItems: 'center', padding: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  name: { fontSize: 18, fontWeight: 'bold' },
  role: { fontSize: 14, marginBottom: 16 },
  infoCard: { width: '100%', marginBottom: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
  infoLabel: { fontSize: 12 },
  infoValue: { fontSize: 15, fontWeight: '500' },
  themeToggle: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%', padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1 },
  themeText: { fontSize: 16, fontWeight: '500' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', padding: 16, borderRadius: 12 },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

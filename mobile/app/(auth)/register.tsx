import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Button, Input } from '@/components/ui';

export default function RegisterScreen() {
  const { colors } = useThemeStore();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '', first_name: '', last_name_paterno: '', last_name_materno: '' });
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.first_name || !form.last_name_paterno) {
      Alert.alert('Error', 'Completa todos los campos obligatorios');
      return;
    }
    setLoading(true);
    try {
      const { apiClient } = await import('@/services/api');
      await apiClient.post('/auth/register', form);
      Alert.alert('Éxito', 'Cuenta creada. Inicia sesión.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.form, { backgroundColor: colors.surface }]}>
          <Text style={[styles.title, { color: colors.primary }]}>Crear Cuenta</Text>

          <Input label="Nombre(s)" value={form.first_name} onChangeText={(t) => setForm({ ...form, first_name: t })} placeholder="Juan" />
          <Input label="Apellido Paterno" value={form.last_name_paterno} onChangeText={(t) => setForm({ ...form, last_name_paterno: t })} placeholder="García" />
          <Input label="Apellido Materno" value={form.last_name_materno} onChangeText={(t) => setForm({ ...form, last_name_materno: t })} placeholder="López (opcional)" />
          <Input label="Email" value={form.email} onChangeText={(t) => setForm({ ...form, email: t })} placeholder="tu@email.com" keyboardType="email-address" />
          <Input label="Contraseña" value={form.password} onChangeText={(t) => setForm({ ...form, password: t })} placeholder="••••••••" secureTextEntry />

          <Button title="Registrarse" onPress={handleRegister} loading={loading} style={styles.button} />
          <Button title="Ya tengo cuenta" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  form: { borderRadius: 16, padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  button: { marginTop: 8 },
});

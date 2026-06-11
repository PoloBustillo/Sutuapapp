import { Stack } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';

export default function ReceiptsLayout() {
  const { colors } = useThemeStore();
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: colors.primary }, headerTintColor: '#fff' }}>
      <Stack.Screen name="index" options={{ title: 'Mis Recibos' }} />
      <Stack.Screen name="capture" options={{ title: 'Capturar Recibo', presentation: 'modal', headerShown: false }} />
    </Stack>
  );
}

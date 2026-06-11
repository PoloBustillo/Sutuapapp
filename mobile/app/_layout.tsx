import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useThemeStore } from '@/stores/themeStore';
import { useColorScheme } from 'react-native';
import { useEffect } from 'react';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { mode, setSystemIsDark } = useThemeStore();
  const colorScheme = useColorScheme();

  useEffect(() => {
    setSystemIsDark(colorScheme === 'dark');
  }, [colorScheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      />
    </QueryClientProvider>
  );
}

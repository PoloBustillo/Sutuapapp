import { Tabs } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Home, FileText, Clock, Users, User } from 'lucide-react-native';

export default function TabsLayout() {
  const { colors } = useThemeStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: ({ color, size }) => <Home color={color} size={22} /> }} />
      <Tabs.Screen name="receipts" options={{ title: 'Recibos', tabBarIcon: ({ color, size }) => <FileText color={color} size={22} /> }} />
      <Tabs.Screen name="history/index" options={{ title: 'Expediente', tabBarIcon: ({ color, size }) => <Clock color={color} size={22} /> }} />
      <Tabs.Screen name="directory/index" options={{ title: 'Directorio', tabBarIcon: ({ color, size }) => <Users color={color} size={22} /> }} />
      <Tabs.Screen name="profile/index" options={{ title: 'Perfil', tabBarIcon: ({ color, size }) => <User color={color} size={22} /> }} />
      <Tabs.Screen name="communications/index" options={{ href: null }} />
    </Tabs>
  );
}

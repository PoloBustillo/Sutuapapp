import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card, Badge } from '@/components/ui';
import { Newspaper, CalendarDays, Megaphone, FileText } from 'lucide-react-native';
import { useCommunications } from '@/hooks/useApi';

const TYPE_MAP: Record<string, { label: string; color: string; icon: any }> = {
  assembly_call: { label: 'Convocatoria', color: '#d71a21', icon: Megaphone },
  news: { label: 'Noticia', color: '#3b82f6', icon: Newspaper },
  event: { label: 'Evento', color: '#22c55e', icon: CalendarDays },
  bulletin: { label: 'Boletín', color: '#8b5cf6', icon: FileText },
  general: { label: 'General', color: '#6b7280', icon: Megaphone },
};

export default function CommunicationsScreen() {
  const { colors } = useThemeStore();
  const { data, isLoading, error } = useCommunications();

  const communications = data?.items || data || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Noticias" />
      <FlatList
        data={communications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : error ? (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.error }]}>Error al cargar comunicados</Text>
            </Card>
          ) : (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No hay comunicados disponibles</Text>
            </Card>
          )
        }
        renderItem={({ item }) => {
          const typeInfo = TYPE_MAP[item.type] || TYPE_MAP.news;
          const Icon = typeInfo.icon;
          return (
            <Card variant="elevated" style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={[styles.iconCircle, { backgroundColor: typeInfo.color + '20' }]}>
                  <Icon color={typeInfo.color} size={20} />
                </View>
                <Badge text={typeInfo.label} color={typeInfo.color} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.content, { color: colors.textSecondary }]} numberOfLines={2}>{item.content}</Text>
              <Text style={[styles.date, { color: colors.textSecondary }]}>{item.published_at || item.created_at?.split('T')[0]}</Text>
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
  content: { fontSize: 14, marginBottom: 8 },
  date: { fontSize: 13 },
  emptyText: { fontSize: 14, textAlign: 'center', padding: 20 },
});

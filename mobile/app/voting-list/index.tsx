import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card, Badge } from '@/components/ui';
import { Vote, ChevronRight, Users } from 'lucide-react-native';
import { useVotations } from '@/hooks/useApi';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  active: { label: 'Activa', color: '#22c55e' },
  closed: { label: 'Cerrada', color: '#94a3b8' },
  draft: { label: 'Borrador', color: '#f59e0b' },
  cancelled: { label: 'Cancelada', color: '#ef4444' },
};

export default function VotingListScreen() {
  const { colors } = useThemeStore();
  const router = useRouter();
  const { data, isLoading, error } = useVotations();

  const votations = data?.items || data || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Votaciones" showBack />
      <FlatList
        data={votations}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : error ? (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.error }]}>Error al cargar votaciones</Text>
            </Card>
          ) : (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No hay votaciones disponibles</Text>
            </Card>
          )
        }
        renderItem={({ item }) => {
          const status = STATUS_MAP[item.status] || STATUS_MAP.draft;
          const pct = item.total_eligible > 0 ? Math.round((item.total_votes / item.total_eligible) * 100) : 0;
          return (
            <TouchableOpacity onPress={() => item.status === 'active' && router.push(`/voting/${item.id}`)}>
              <Card variant="elevated" style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconCircle, { backgroundColor: colors.primary + '20' }]}>
                    <Vote color={colors.primary} size={20} />
                  </View>
                  <Badge text={status.label} color={status.color} />
                </View>
                <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.desc, { color: colors.textSecondary }]} numberOfLines={2}>{item.description}</Text>
                <View style={styles.cardFooter}>
                  <View style={styles.participation}>
                    <Users color={colors.textSecondary} size={14} />
                    <Text style={[styles.participationText, { color: colors.textSecondary }]}>{pct}% participación ({item.total_votes}/{item.total_eligible})</Text>
                  </View>
                  {item.status === 'active' && <ChevronRight color={colors.primary} size={20} />}
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: { marginBottom: 12, padding: 16 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: 'bold', marginBottom: 4 },
  desc: { fontSize: 13, lineHeight: 19, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  participation: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  participationText: { fontSize: 12 },
  emptyText: { fontSize: 14, textAlign: 'center', padding: 20 },
});

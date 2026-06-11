import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card, Badge } from '@/components/ui';
import { Clock, TrendingUp, Calendar, DollarSign } from 'lucide-react-native';
import { useContributions } from '@/hooks/useApi';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  confirmed: { label: 'Confirmado', color: '#22c55e' },
  pending: { label: 'Pendiente', color: '#f59e0b' },
  disputed: { label: 'Disputado', color: '#ef4444' },
};

export default function ContributionsScreen() {
  const { colors } = useThemeStore();
  const { data, isLoading, error } = useContributions();

  const contributions = data?.items || data || [];
  const totalPaid = contributions.filter((c: any) => c.status === 'confirmed').reduce((s: number, c: any) => s + (c.amount || 0), 0);
  const currentYear = new Date().getFullYear();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Mis Aportaciones" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsRow}>
          <Card variant="elevated" style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <DollarSign color={colors.primary} size={24} />
            <Text style={[styles.statValue, { color: colors.text }]}>${totalPaid.toLocaleString()}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total {currentYear}</Text>
          </Card>
          <Card variant="elevated" style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <Calendar color="#8b5cf6" size={24} />
            <Text style={[styles.statValue, { color: colors.text }]}>{contributions.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pagos</Text>
          </Card>
          <Card variant="elevated" style={[styles.statCard, { backgroundColor: colors.surface }]}>
            <TrendingUp color="#22c55e" size={24} />
            <Text style={[styles.statValue, { color: colors.text }]}>Al corriente</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Estado</Text>
          </Card>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Historial de Pagos</Text>

        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
        ) : error ? (
          <Card variant="elevated" style={styles.contribCard}>
            <Text style={[styles.emptyText, { color: colors.error }]}>Error al cargar aportaciones</Text>
          </Card>
        ) : contributions.length === 0 ? (
          <Card variant="elevated" style={styles.contribCard}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No hay aportaciones registradas</Text>
          </Card>
        ) : (
          contributions.map((item: any) => {
            const statusInfo = STATUS_MAP[item.status] || STATUS_MAP.pending;
            return (
              <Card key={item.id} variant="elevated" style={styles.contribCard}>
                <View style={styles.contribHeader}>
                  <View>
                    <Text style={[styles.contribConcept, { color: colors.text }]}>{item.concept}</Text>
                    <Text style={[styles.contribDate, { color: colors.textSecondary }]}>{item.contribution_date}</Text>
                  </View>
                  <Badge text={statusInfo.label} color={statusInfo.color} />
                </View>
                <View style={[styles.contribFooter, { borderTopColor: colors.border }]}>
                  <Text style={[styles.contribFolio, { color: colors.textSecondary }]}>Periodo: {item.period || '-'}</Text>
                  <Text style={[styles.contribAmount, { color: colors.primary }]}>${(item.amount || 0).toFixed(2)}</Text>
                </View>
              </Card>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard: { flex: 1, alignItems: 'center', padding: 14, gap: 4 },
  statValue: { fontSize: 18, fontWeight: 'bold' },
  statLabel: { fontSize: 11 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  contribCard: { marginBottom: 10, padding: 14 },
  contribHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  contribConcept: { fontSize: 15, fontWeight: '600' },
  contribDate: { fontSize: 12, marginTop: 2 },
  contribFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTopWidth: 1 },
  contribFolio: { fontSize: 12 },
  contribAmount: { fontSize: 16, fontWeight: 'bold' },
  emptyText: { fontSize: 14, textAlign: 'center', padding: 20 },
});

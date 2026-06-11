import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Card, Badge } from '@/components/ui';
import { Camera, FileText } from 'lucide-react-native';
import { useReceipts } from '@/hooks/useApi';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  validated: { label: 'Validado', color: '#22c55e' },
  pending: { label: 'Pendiente', color: '#f59e0b' },
  processing: { label: 'Procesando', color: '#3b82f6' },
  corrected: { label: 'Corregido', color: '#8b5cf6' },
  rejected: { label: 'Rechazado', color: '#ef4444' },
};

export default function ReceiptsListScreen() {
  const { colors } = useThemeStore();
  const router = useRouter();
  const { data, isLoading, error } = useReceipts({ limit: 50 });

  const receipts = data?.items || data || [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={receipts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <TouchableOpacity style={[styles.captureBtn, { backgroundColor: colors.primary }]} onPress={() => router.push('/(tabs)/receipts/capture')}>
            <Camera color="#fff" size={20} />
            <Text style={styles.captureBtnText}>Capturar Recibo</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : error ? (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.error }]}>Error al cargar recibos</Text>
            </Card>
          ) : (
            <Card variant="elevated" style={styles.card}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No hay recibos registrados</Text>
            </Card>
          )
        }
        renderItem={({ item }) => {
          const status = STATUS_MAP[item.status] || STATUS_MAP.pending;
          return (
            <Card variant="elevated" style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <FileText color={colors.primary} size={20} />
                  <Text style={[styles.folio, { color: colors.text }]}>{item.folio || 'Sin folio'}</Text>
                </View>
                <Badge text={status.label} color={status.color} />
              </View>
              <Text style={[styles.concept, { color: colors.textSecondary }]}>{item.concept || 'Sin concepto'}</Text>
              <View style={styles.cardFooter}>
                <Text style={[styles.date, { color: colors.textSecondary }]}>{item.receipt_date || item.created_at?.split('T')[0]}</Text>
                <Text style={[styles.amount, { color: colors.primary }]}>${(item.amount || 0).toFixed(2)}</Text>
              </View>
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
  captureBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, marginBottom: 16, gap: 8 },
  captureBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  cardTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  folio: { fontSize: 16, fontWeight: 'bold' },
  concept: { fontSize: 14, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 13 },
  amount: { fontSize: 16, fontWeight: 'bold' },
  emptyText: { fontSize: 14, textAlign: 'center', padding: 20 },
});

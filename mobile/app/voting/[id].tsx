import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card, Badge, Button } from '@/components/ui';
import { Vote, Check } from 'lucide-react-native';

const MOCK_VOTATION = {
  id: '1',
  title: 'Presupuesto 2025',
  description: 'Votación para aprobar el presupuesto del sindicato para el año 2025.',
  options: [
    { id: 'a', text: 'Aprobar presupuesto' },
    { id: 'b', text: 'Rechazar presupuesto' },
    { id: 'c', text: 'Solicitar revisión' },
  ],
  totalEligible: 3000,
  totalVotes: 1200,
};

export default function VotingDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colors } = useThemeStore();
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [voted, setVoted] = useState(false);

  const handleVote = () => {
    if (!selected) { Alert.alert('Error', 'Selecciona una opción'); return; }
    Alert.alert('Confirmar voto', '¿Estás seguro de votar por esta opción?', [
      { text: 'Cancelar' },
      { text: 'Confirmar', onPress: () => setVoted(true) },
    ]);
  };

  if (voted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Votación" />
        <View style={styles.center}>
          <Check color={colors.success} size={64} />
          <Text style={[styles.votedTitle, { color: colors.text }]}>¡Voto registrado!</Text>
          <Text style={[styles.votedSub, { color: colors.textSecondary }]}>Tu voto ha sido contabilizado de forma anónima.</Text>
          <Button title="Volver" onPress={() => router.back()} style={{ marginTop: 24, width: 200 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Votación" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card variant="elevated">
          <View style={styles.titleRow}>
            <Vote color={colors.primary} size={24} />
            <Text style={[styles.title, { color: colors.text }]}>{MOCK_VOTATION.title}</Text>
          </View>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{MOCK_VOTATION.description}</Text>
          <Text style={[styles.participation, { color: colors.textSecondary }]}>
            Participación: {Math.round((MOCK_VOTATION.totalVotes / MOCK_VOTATION.totalEligible) * 100)}%
          </Text>
        </Card>

        <Text style={[styles.section, { color: colors.text }]}>Selecciona tu opción:</Text>
        {MOCK_VOTATION.options.map((opt) => (
          <TouchableOpacity key={opt.id} onPress={() => setSelected(opt.id)}>
            <Card variant="outlined" style={[styles.optionCard, selected === opt.id && { borderColor: colors.primary, borderWidth: 2 }]}>
              <View style={styles.optionRow}>
                <View style={[styles.radio, { borderColor: colors.primary }, selected === opt.id && { backgroundColor: colors.primary }]}>
                  {selected === opt.id && <Check color="#fff" size={14} />}
                </View>
                <Text style={[styles.optionText, { color: colors.text }]}>{opt.text}</Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        <Button title="Emitir Voto" onPress={handleVote} disabled={!selected} style={{ marginTop: 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  content: { padding: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  title: { fontSize: 20, fontWeight: 'bold' },
  desc: { fontSize: 14, marginBottom: 8 },
  participation: { fontSize: 13 },
  section: { fontSize: 16, fontWeight: '600', marginVertical: 12 },
  optionCard: { marginBottom: 8 },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  optionText: { fontSize: 15 },
  votedTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 16 },
  votedSub: { fontSize: 14, textAlign: 'center', marginTop: 8 },
});

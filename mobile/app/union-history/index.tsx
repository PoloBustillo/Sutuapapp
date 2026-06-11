import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { Header } from '@/components/ui';

interface TimelineEvent {
  year: string;
  title: string;
  description: string;
  color: string;
}

const timeline: TimelineEvent[] = [
  { year: '1981', title: 'Fundación del SUNTUAP', description: 'Nace el Sindicato Unitario de Trabajadores de la Universidad Autónoma de Puebla como organización de resistencia de los asalariados universitarios.', color: '#d71a21' },
  { year: '1988', title: 'Política Neoliberal', description: 'El presidente Carlos De Gortari implanta la política neoliberal en México, afectando derechos laborales.', color: '#e74c3c' },
  { year: '1990', title: 'Rector Impuesto', description: 'Es impuesto como rector José Doger Corte en la BUAP.', color: '#e67e22' },
  { year: '1992', title: 'Defensa de Derechos Laborales', description: 'El SUNTUAP se opone a ceder los derechos laborales de la contratación del personal académico. José Doger Corte crea los sindicatos ASPABUAP y SITBUAP como contraparte.', color: '#d71a21' },
  { year: '1994', title: 'Victoria en Recuentos', description: 'Se realizan recuentos de académicos y administrativos, los cuales gana el SUNTUAP, demostrando su legitimidad como representante de los trabajadores.', color: '#27ae60' },
  { year: '1997', title: 'Contrato Colectivo', description: 'Doger firma el Contrato Colectivo de Trabajo (CCT) con ASPABUAP y SITBUAP, excluyendo al SUNTUAP.', color: '#8e44ad' },
  { year: '2003', title: 'Cuota de Previsión Social', description: 'El ASPABUAP firma la cuota de previsión social para los trabajadores.', color: '#3498db' },
  { year: '2021', title: 'Reforma de Estatutos', description: 'El Congreso General Extraordinario reforma los Estatutos del SUNTUAP el 17 de abril, aprobados en Asamblea General el 24 de abril.', color: '#d71a21' },
  { year: '2023', title: 'Legitimación del CCT', description: 'Consulta de legitimación del Contrato Colectivo de Trabajo del SUNTUAP, reafirmando la voluntad de los trabajadores.', color: '#27ae60' },
  { year: '2025', title: '45 Aniversario', description: 'El SUNTUAP celebra 45 años de lucha por los derechos laborales de los trabajadores universitarios.', color: '#d71a21' },
  { year: '2026', title: 'Aumento Salarial de Emergencia', description: 'Entrega de solicitud de aumento de emergencia respaldada por más de 1200 firmas a la Rectoría, Secretaría de Hacienda y del Trabajo.', color: '#e74c3c' },
];

export default function UnionHistoryScreen() {
  const { colors } = useThemeStore();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Historia del SUNTUAP" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.intro, { color: colors.textSecondary }]}>
          Más de 45 años de lucha ininterrumpida por los derechos laborales de los trabajadores de la Universidad Autónoma de Puebla.
        </Text>

        {timeline.map((event, i) => (
          <View key={i} style={styles.eventRow}>
            <View style={styles.eventLeft}>
              <View style={[styles.dot, { backgroundColor: event.color }]} />
              {i < timeline.length - 1 && <View style={[styles.line, { backgroundColor: colors.border }]} />}
            </View>
            <View style={styles.eventRight}>
              <View style={[styles.yearBadge, { backgroundColor: event.color }]}>
                <Text style={styles.yearText}>{event.year}</Text>
              </View>
              <Text style={[styles.eventTitle, { color: colors.text }]}>{event.title}</Text>
              <Text style={[styles.eventDesc, { color: colors.textSecondary }]}>{event.description}</Text>
            </View>
          </View>
        ))}

        <View style={[styles.mottoCard, { backgroundColor: colors.primary }]}>
          <Text style={styles.mottoText}>GLORIA A LOS QUE HAN DADO SU VIDA POR EL SUNTUAP.</Text>
          <Text style={styles.mottoSubtext}>SUNTUAP VIVE Y VIVE. LA LUCHA SIGUE Y SIGUE. EL FUTURO ES NUESTRO.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  intro: { fontSize: 14, lineHeight: 22, marginBottom: 24, textAlign: 'center' },
  eventRow: { flexDirection: 'row', marginBottom: 0 },
  eventLeft: { width: 30, alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 4 },
  line: { width: 2, flex: 1, marginTop: 4 },
  eventRight: { flex: 1, marginLeft: 12, marginBottom: 24 },
  yearBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, marginBottom: 6 },
  yearText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  eventTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  eventDesc: { fontSize: 13, lineHeight: 19 },
  mottoCard: { borderRadius: 12, padding: 20, marginTop: 16, alignItems: 'center' },
  mottoText: { color: '#fff', fontSize: 14, fontWeight: 'bold', textAlign: 'center', lineHeight: 20 },
  mottoSubtext: { color: '#fff', fontSize: 12, textAlign: 'center', marginTop: 8, opacity: 0.9, lineHeight: 18 },
});

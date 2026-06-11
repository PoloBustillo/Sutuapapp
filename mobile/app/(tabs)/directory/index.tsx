import { View, Text, ScrollView, Linking, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card } from '@/components/ui';
import { Mail, ExternalLink } from 'lucide-react-native';

interface CommitteeMember {
  name: string;
  role: string;
  email: string;
  photo?: any;
}

const SECRETARY_GENERAL: CommitteeMember = {
  name: 'Juan Francisco Estrada García',
  role: 'Secretario General',
  email: 'secretario.general@suntuapweb.com',
  photo: require('@/assets/images/committee/001_estrada.jpg'),
};

const SECRETARIAS: CommitteeMember[] = [
  { name: 'Héctor Martín Román Salgado', role: 'Secretaría de Organización', email: 'sec.organizacion@suntuapweb.com', photo: require('@/assets/images/committee/002_roman.jpg') },
  { name: 'Eric Cervantes Calva', role: 'Secretaría de Trabajo y Conflictos', email: 'sec.trabajo.conflictos@suntuapweb.com', photo: require('@/assets/images/committee/003_cervantes.jpg') },
  { name: 'Juan José Sosa Saucedo', role: 'Secretaría de Relaciones Exteriores', email: 'sec.relaciones.exteriores@suntuapweb.com', photo: require('@/assets/images/committee/004_sosa.jpg') },
  { name: 'José Alfonso del Carmen Garcés Baez', role: 'Secretaría de Asuntos Universitarios', email: 'sec.asuntos.univ@suntuapweb.com', photo: require('@/assets/images/committee/005garces.jpg') },
  { name: 'Aicela Fernández Zamora', role: 'Secretaría de Formación y Capacitación Sindical', email: 'sec.formacion@suntuapweb.com', photo: require('@/assets/images/committee/006_fernandez.jpg') },
  { name: 'Alina Téllez Torres', role: 'Secretaría de Prensa y Propaganda', email: 'sec.prensa.propaganda@suntuapweb.com', photo: require('@/assets/images/committee/008_tellez.jpg') },
  { name: 'Bartola Morales Juárez', role: 'Secretaría de Finanzas / Tesorera', email: 'sec.finanzas@suntuapweb.com', photo: require('@/assets/images/committee/009_morales.jpg') },
  { name: 'María de Lourdes Velázquez Flores', role: 'Secretaría Previsión Social', email: 'sec.prevision.social@suntuapweb.com', photo: require('@/assets/images/committee/010_velazquez.jpg') },
  { name: 'María Teresa Alvarado Villa', role: 'Secretaría de Asuntos de Género', email: 'sec.asuntos.femeniles@suntuapweb.com', photo: require('@/assets/images/committee/011_alvarado.jpg') },
  { name: 'Rafael Hernández Rendón', role: 'Secretaría de Eventos Culturales y Deportivos', email: 'sec.cultura.deporte@suntuapweb.com', photo: require('@/assets/images/committee/012_hernandez.jpg') },
  { name: 'María Inés Torres Romero', role: 'Secretaría de Representación, Atención y Defensa de Jubilados', email: 'sec.jubilados@suntuapweb.com', photo: require('@/assets/images/committee/007_torres.jpg') },
];

const COMMISSIONS: CommitteeMember[] = [
  { name: 'José Jacobo Tepoz Grande', role: 'Comisión de Vigilancia (Presidente)', email: 'com.vigilancia.01@suntuapweb.com', photo: require('@/assets/images/committee/013_tepoz.jpg') },
  { name: 'Miguel Patricio Tlapanco', role: 'Comisión de Vigilancia (Secretario)', email: 'com.vigilancia.02@suntuapweb.com', photo: require('@/assets/images/committee/014_tlapanco.jpg') },
  { name: 'María Antonia del Carmen Clemente', role: 'Comisión de Vigilancia (Vocal)', email: 'com.vigilancia.03@suntuapweb.com', photo: require('@/assets/images/committee/015_clemente.jpg') },
  { name: 'José Mario Mora Velázquez', role: 'Comisión de Honor y Justicia (Presidente)', email: 'com.honor.01@suntuapweb.com', photo: require('@/assets/images/committee/016_mora.jpg') },
  { name: 'Martha Mejía González', role: 'Comisión de Honor y Justicia (Secretaria)', email: 'com.honor.02@suntuapweb.com', photo: require('@/assets/images/committee/017_mejia.jpg') },
  { name: 'María Alejandra Cordero Vázquez', role: 'Comisión de Honor y Justicia (Vocal)', email: 'com.honor.03@suntuapweb.com', photo: require('@/assets/images/committee/018_cordero.jpg') },
  { name: 'María Susana Ortega González', role: 'Comisión de Hacienda (Presidente)', email: 'com.hacienda.01@suntuapweb.com' },
  { name: 'Edith Pérez Montiel', role: 'Comisión de Hacienda (Secretaria)', email: 'com.hacienda.02@suntuapweb.com', photo: require('@/assets/images/committee/019_perez.jpg') },
  { name: 'Marcelino Ramírez Mendoza', role: 'Comisión de Hacienda (Vocal)', email: 'com.hacienda.03@suntuapweb.com', photo: require('@/assets/images/committee/020_ramirez.jpg') },
];

function MemberCard({ member, colors, large }: { member: CommitteeMember; colors: any; large?: boolean }) {
  const initials = member.name.split(' ').map(n => n[0]).filter(Boolean).slice(0, 2).join('');
  return (
    <Card variant="elevated" style={[s.memberCard, large && s.memberCardLarge]}>
      {member.photo ? (
        <Image source={member.photo} style={[s.avatar, large && s.avatarLarge]} />
      ) : (
        <View style={[s.avatar, { backgroundColor: colors.primary }, large && s.avatarLarge, s.avatarFallback]}>
          <Text style={[s.avatarText, large && s.avatarTextLarge]}>{initials}</Text>
        </View>
      )}
      <View style={s.memberInfo}>
        <Text style={[s.memberName, { color: colors.text }, large && s.memberNameLarge]}>{member.name}</Text>
        <Text style={[s.memberRole, { color: colors.primary }]}>{member.role}</Text>
        <TouchableOpacity style={s.emailRow} onPress={() => Linking.openURL(`mailto:${member.email}`)}>
          <Mail color={colors.textSecondary} size={14} />
          <Text style={[s.emailText, { color: colors.textSecondary }]}>{member.email}</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

export default function DirectoryScreen() {
  const { colors } = useThemeStore();

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <Header title="Comité Ejecutivo" showBack />
      <ScrollView contentContainerStyle={s.content}>
        <Text style={[s.sectionTitle, { color: colors.text }]}>Secretario General</Text>
        <MemberCard member={SECRETARY_GENERAL} colors={colors} large />

        <Text style={[s.sectionTitle, { color: colors.text }]}>Secretarías</Text>
        {SECRETARIAS.map((m, i) => (
          <MemberCard key={i} member={m} colors={colors} />
        ))}

        <Text style={[s.sectionTitle, { color: colors.text }]}>Comisiones</Text>
        {COMMISSIONS.map((m, i) => (
          <MemberCard key={i} member={m} colors={colors} />
        ))}

        <TouchableOpacity
          style={[s.linkButton, { borderColor: colors.primary }]}
          onPress={() => Linking.openURL('https://www.suntuapweb.com/directorio/')}
        >
          <ExternalLink color={colors.primary} size={18} />
          <Text style={[s.linkText, { color: colors.primary }]}>Ver directorio completo en la web</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 16, marginBottom: 12 },
  memberCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, padding: 12 },
  memberCardLarge: { padding: 16, marginBottom: 16 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarLarge: { width: 60, height: 60, borderRadius: 30 },
  avatarFallback: {},
  avatarText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  avatarTextLarge: { fontSize: 22 },
  memberInfo: { flex: 1, marginLeft: 12 },
  memberName: { fontSize: 14, fontWeight: '600' },
  memberNameLarge: { fontSize: 16 },
  memberRole: { fontSize: 12, marginTop: 2, fontWeight: '500' },
  emailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  emailText: { fontSize: 11 },
  linkButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 20, padding: 14, borderWidth: 1.5, borderRadius: 12 },
  linkText: { fontSize: 14, fontWeight: '600' },
});

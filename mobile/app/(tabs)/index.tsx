import { View, Text, ScrollView, TouchableOpacity, Image, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { Camera, Clock, Vote, Megaphone, ChevronRight, Users, FileText, UserPlus, Scale, Globe, Phone } from 'lucide-react-native';

export default function HomeScreen() {
  const { colors } = useThemeStore();
  const { user } = useAuthStore();
  const router = useRouter();

  const actions = [
    { title: 'Capturar Recibo', desc: 'Digitalizar un recibo físico', icon: Camera, color: colors.primary, route: '/(tabs)/receipts/capture' },
    { title: 'Mis Aportaciones', desc: 'Historial de cuotas sindicales', icon: Clock, color: '#8b5cf6', route: '/(tabs)/history' },
    { title: 'Votaciones', desc: 'Participar en votaciones activas', icon: Vote, color: '#f59e0b', route: '/voting-list' },
    { title: 'Noticias', desc: 'Últimos comunicados sindicales', icon: Megaphone, color: '#10b981', route: '/(tabs)/communications' },
  ];

  const unionActions = [
    { title: 'Directorio', desc: 'Comité Ejecutivo y secretarías', icon: Users, color: '#6366f1', route: '/(tabs)/directory' },
    { title: 'Afiliación', desc: 'Solicitar afiliación al sindicato', icon: UserPlus, color: colors.primary, route: '/affiliate' },
    { title: 'Documentos', desc: 'CCT, Estatutos, Ley Federal del Trabajo', icon: FileText, color: '#0891b2', route: '/documents' },
    { title: 'Historia SUNTUAP', desc: '45 años de lucha sindical', icon: Scale, color: '#d97706', route: '/union-history' },
  ];

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={s.content}>
        <Image source={require('@/assets/images/logo-suntuap.png')} style={s.logo} resizeMode="contain" />
        <Text style={[s.welcome, { color: colors.text }]}>Bienvenido, {user?.nombre || 'Compañero'}</Text>
        <Text style={[s.email, { color: colors.textSecondary }]}>{user?.email}</Text>

        <Text style={[s.section, { color: colors.text }]}>Acceso Rápido</Text>
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <TouchableOpacity key={i} onPress={() => router.push(action.route as any)} style={[s.card, { backgroundColor: colors.surface }]}>
              <View style={[s.iconCircle, { backgroundColor: action.color }]}>
                <Icon color="#fff" size={22} />
              </View>
              <View style={s.cardContent}>
                <Text style={[s.cardTitle, { color: colors.text }]}>{action.title}</Text>
                <Text style={[s.cardDesc, { color: colors.textSecondary }]}>{action.desc}</Text>
              </View>
              <ChevronRight color={colors.textSecondary} size={20} />
            </TouchableOpacity>
          );
        })}

        <Text style={[s.section, { color: colors.text, marginTop: 16 }]}>El Sindicato</Text>
        {unionActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <TouchableOpacity key={i} onPress={() => router.push(action.route as any)} style={[s.card, { backgroundColor: colors.surface }]}>
              <View style={[s.iconSmall, { backgroundColor: action.color }]}>
                <Icon color="#fff" size={20} />
              </View>
              <View style={s.cardContent}>
                <Text style={[s.cardTitle, { color: colors.text }]}>{action.title}</Text>
                <Text style={[s.cardDesc, { color: colors.textSecondary }]}>{action.desc}</Text>
              </View>
              <ChevronRight color={colors.textSecondary} size={20} />
            </TouchableOpacity>
          );
        })}

        <View style={[s.contactCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[s.contactTitle, { color: colors.text }]}>Contacto</Text>
          <TouchableOpacity style={s.contactRow} onPress={() => Linking.openURL('tel:+52222376229')}>
            <Phone color={colors.primary} size={16} />
            <Text style={[s.contactText, { color: colors.textSecondary }]}>(222) 2 37 62 29</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.contactRow} onPress={() => Linking.openURL('mailto:contacto@suntuapweb.com')}>
            <Megaphone color={colors.primary} size={16} />
            <Text style={[s.contactText, { color: colors.textSecondary }]}>contacto@suntuapweb.com</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.contactRow} onPress={() => Linking.openURL('https://www.suntuapweb.com')}>
            <Globe color={colors.primary} size={16} />
            <Text style={[s.contactText, { color: colors.textSecondary }]}>www.suntuapweb.com</Text>
          </TouchableOpacity>
          <Text style={[s.contactAddr, { color: colors.textSecondary }]}>Av. 21 Oriente #11, El Carmen, 72530 Puebla, Pue.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  logo: { width: 80, height: 80, alignSelf: 'center', marginBottom: 12 },
  welcome: { fontSize: 22, fontWeight: 'bold', textAlign: 'center' },
  email: { fontSize: 14, textAlign: 'center', marginBottom: 24 },
  section: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, padding: 14, borderRadius: 14 },
  iconCircle: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  iconSmall: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  cardContent: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  cardDesc: { fontSize: 12, marginTop: 2 },
  contactCard: { borderRadius: 12, padding: 16, marginTop: 16, borderWidth: 1 },
  contactTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  contactText: { fontSize: 13 },
  contactAddr: { fontSize: 12, marginTop: 8, lineHeight: 18 },
});

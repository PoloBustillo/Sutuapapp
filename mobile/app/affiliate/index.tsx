import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { useThemeStore } from '@/stores/themeStore';
import { Header, Card } from '@/components/ui';
import { UserPlus, CheckCircle, AlertCircle, Send, FileText, Loader2 } from 'lucide-react-native';
import { api } from '@/services/api';

export default function AffiliateScreen() {
  const { colors } = useThemeStore();
  const [form, setForm] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    numeroEmpleado: '',
    dependencia: '',
    cargo: '',
    tipoPersonal: '' as 'admin' | 'academico' | '',
    correo: '',
    telefono: '',
    otroSindicato: false,
    aceptaEstatutos: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!form.nombre || !form.apellidoPaterno || !form.correo || !form.dependencia || !form.aceptaEstatutos) {
      Alert.alert('Campos requeridos', 'Por favor llena todos los campos obligatorios.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/affiliates', {
        datos_personales: {
          email: form.correo,
          nombre: form.nombre,
          apellido_paterno: form.apellidoPaterno,
          apellido_materno: form.apellidoMaterno || undefined,
          telefono: form.telefono || undefined,
        },
        datos_laborales: {
          numero_empleado: form.numeroEmpleado || '0',
          unidad_academica: form.dependencia,
          actividad_desempenada: form.cargo || undefined,
        },
        clasificacion: 'activo',
        declaracion: {
          libre_voluntaria: true,
          no_otro_sindicato: !form.otroSindicato,
          acepta_estatutos: form.aceptaEstatutos,
          autoriza_cuotas: true,
        },
      });
      setSubmitted(true);
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Error al enviar la solicitud. Intenta de nuevo.';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Afiliación" showBack />
        <View style={styles.successContainer}>
          <CheckCircle color={colors.success} size={64} />
          <Text style={[styles.successTitle, { color: colors.text }]}>Solicitud Enviada</Text>
          <Text style={[styles.successDesc, { color: colors.textSecondary }]}>
            Tu solicitud de afiliación ha sido recibida. El comité revisará tu información y te contactará pronto.
          </Text>
          <TouchableOpacity style={[styles.successButton, { backgroundColor: colors.primary }]} onPress={() => setSubmitted(false)}>
            <Text style={styles.successButtonText}>Enviar otra solicitud</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Afiliación" showBack />
      <ScrollView contentContainerStyle={styles.content}>
        <Card variant="elevated" style={styles.infoCard}>
          <View style={[styles.infoIcon, { backgroundColor: colors.primary }]}>
            <UserPlus color="#fff" size={24} />
          </View>
          <View style={styles.infoContent}>
            <Text style={[styles.infoTitle, { color: colors.text }]}>Solicitud de Afiliación al SUNTUAP</Text>
            <Text style={[styles.infoDesc, { color: colors.textSecondary }]}>
              El SUNTUAP se organiza por la libre decisión de sus agremiados. La afiliación es voluntaria y requiere no militancia en otro sindicato.
            </Text>
          </View>
        </Card>

        <View style={styles.declarationBox}>
          <AlertCircle color={colors.warning} size={16} />
          <Text style={[styles.declarationText, { color: colors.textSecondary }]}>
            DECLARO BAJO PROTESTA DE DECIR VERDAD que no milito en algún otro sindicato de la BUAP, expresando mi voluntad de cumplir con sus estatutos y aportar las cuotas sindicales en los términos establecidos en los mismos.
          </Text>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Datos Personales</Text>

        <Text style={[styles.label, { color: colors.text }]}>Nombre(s) *</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.nombre} onChangeText={t => setForm({ ...form, nombre: t })} placeholder="Juan Carlos" placeholderTextColor={colors.textSecondary} />

        <Text style={[styles.label, { color: colors.text }]}>Apellido Paterno *</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.apellidoPaterno} onChangeText={t => setForm({ ...form, apellidoPaterno: t })} placeholder="García" placeholderTextColor={colors.textSecondary} />

        <Text style={[styles.label, { color: colors.text }]}>Apellido Materno</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.apellidoMaterno} onChangeText={t => setForm({ ...form, apellidoMaterno: t })} placeholder="López" placeholderTextColor={colors.textSecondary} />

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Datos Laborales</Text>

        <Text style={[styles.label, { color: colors.text }]}>No. de Empleado *</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.numeroEmpleado} onChangeText={t => setForm({ ...form, numeroEmpleado: t })} placeholder="Ej: 12345" placeholderTextColor={colors.textSecondary} keyboardType="numeric" />

        <Text style={[styles.label, { color: colors.text }]}>Dependencia / Unidad Académica *</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.dependencia} onChangeText={t => setForm({ ...form, dependencia: t })} placeholder="Ej: FCFM, Facultad de Derecho..." placeholderTextColor={colors.textSecondary} />

        <Text style={[styles.label, { color: colors.text }]}>Puesto / Cargo</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.cargo} onChangeText={t => setForm({ ...form, cargo: t })} placeholder="Ej: Académico, Administrativo..." placeholderTextColor={colors.textSecondary} />

        <Text style={[styles.label, { color: colors.text }]}>Tipo de Personal *</Text>
        <View style={styles.radioRow}>
          {(['academico', 'admin'] as const).map(tipo => (
            <TouchableOpacity key={tipo} style={[styles.radioOption, { borderColor: form.tipoPersonal === tipo ? colors.primary : colors.border }]} onPress={() => setForm({ ...form, tipoPersonal: tipo })}>
              <View style={[styles.radioCircle, { borderColor: colors.primary }, form.tipoPersonal === tipo && { backgroundColor: colors.primary }]} />
              <Text style={[styles.radioLabel, { color: colors.text }]}>{tipo === 'academico' ? 'Académico' : 'Administrativo'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Correo Electrónico *</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.correo} onChangeText={t => setForm({ ...form, correo: t })} placeholder="correo@uap.mx" placeholderTextColor={colors.textSecondary} keyboardType="email-address" autoCapitalize="none" />

        <Text style={[styles.label, { color: colors.text }]}>Teléfono</Text>
        <TextInput style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]} value={form.telefono} onChangeText={t => setForm({ ...form, telefono: t })} placeholder="222 123 4567" placeholderTextColor={colors.textSecondary} keyboardType="phone-pad" />

        <TouchableOpacity style={[styles.checkbox, { borderColor: form.otroSindicato ? colors.primary : colors.border }]} onPress={() => setForm({ ...form, otroSindicato: !form.otroSindicato })}>
          <View style={[styles.checkboxBox, { borderColor: colors.primary }, form.otroSindicato && { backgroundColor: colors.primary }]}>
            {form.otroSindicato && <CheckCircle color="#fff" size={14} />}
          </View>
          <Text style={[styles.checkboxLabel, { color: colors.textSecondary }]}>Perteneczo actualmente a otro sindicato de la BUAP</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.checkbox, { borderColor: form.aceptaEstatutos ? colors.primary : colors.border }]} onPress={() => setForm({ ...form, aceptaEstatutos: !form.aceptaEstatutos })}>
          <View style={[styles.checkboxBox, { borderColor: colors.primary }, form.aceptaEstatutos && { backgroundColor: colors.primary }]}>
            {form.aceptaEstatutos && <CheckCircle color="#fff" size={14} />}
          </View>
          <Text style={[styles.checkboxLabel, { color: colors.textSecondary }]}>Acepto los Estatutos del SUNTUAP y me comprometo a aportar cuotas sindicales *</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.submitBtn, { backgroundColor: colors.primary }, (!form.aceptaEstatutos || loading) && { opacity: 0.5 }]} onPress={handleSubmit} disabled={!form.aceptaEstatutos || loading}>
          {loading ? <Loader2 color="#fff" size={20} className="animate-spin" /> : <Send color="#fff" size={20} />}
          <Text style={styles.submitText}>{loading ? 'Enviando...' : 'Enviar Solicitud'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.webLink} onPress={() => require('react-native').Linking.openURL('https://forms.gle/zqjnWJd5M6fPVKZA6')}>
          <FileText color={colors.primary} size={16} />
          <Text style={[styles.webLinkText, { color: colors.primary }]}>O completar el formulario web</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  infoCard: { flexDirection: 'row', marginBottom: 16, padding: 16 },
  infoIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  infoContent: { flex: 1, marginLeft: 12 },
  infoTitle: { fontSize: 15, fontWeight: 'bold' },
  infoDesc: { fontSize: 12, marginTop: 4, lineHeight: 18 },
  declarationBox: { flexDirection: 'row', backgroundColor: '#fef3cd', borderRadius: 8, padding: 12, marginBottom: 20, gap: 8 },
  declarationText: { flex: 1, fontSize: 11, lineHeight: 16, color: '#856404' },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginTop: 8, marginBottom: 12 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 12 },
  radioRow: { flexDirection: 'row', gap: 16, marginBottom: 12 },
  radioOption: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderWidth: 1, borderRadius: 10, flex: 1 },
  radioCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 2 },
  radioLabel: { fontSize: 13 },
  checkbox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 12, borderWidth: 1, borderRadius: 10, marginBottom: 12 },
  checkboxBox: { width: 20, height: 20, borderRadius: 4, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkboxLabel: { flex: 1, fontSize: 12, lineHeight: 18 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, borderRadius: 12, marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  webLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 16, padding: 12 },
  webLinkText: { fontSize: 13, fontWeight: '600' },
  successContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  successTitle: { fontSize: 22, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  successDesc: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
  successButton: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10 },
  successButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});

import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert, ScrollView, TextInput, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { Camera, Image as ImageIcon, Check, RefreshCw, Zap, ArrowRight, ScanLine, CheckCircle } from 'lucide-react-native';
import { imageService } from '@/services/imageService';
import { ocrService } from '@/services/ocrService';
import { Header } from '@/components/ui';

type Step = 'choose' | 'preview' | 'review' | 'done';

export default function CaptureScreen() {
  const { colors } = useThemeStore();
  const router = useRouter();
  const [step, setStep] = useState<Step>('choose');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [form, setForm] = useState({ folio: '', amount: '', concept: '', dependency: '' });

  const handleCapture = async () => {
    try {
      const r = await imageService.captureFromCamera();
      if (r) { setImageUri(r.uri); setStep('preview'); }
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const handlePick = async () => {
    try {
      const r = await imageService.pickFromGallery();
      if (r) { setImageUri(r.uri); setStep('preview'); }
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const handleProcess = async () => {
    if (!imageUri) return;
    setProcessing(true);
    try {
      const processed = await imageService.preprocessImage(imageUri);
      const r = await ocrService.processImage(processed);
      setResult(r);
      setForm({
        folio: r.fields.folio?.text || '',
        amount: r.fields.amount?.text || '',
        concept: r.fields.concept?.text || '',
        dependency: r.fields.dependency?.text || '',
      });
      setStep('review');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setProcessing(false); }
  };

  const handleSave = async () => {
    try {
      const { apiClient } = await import('@/services/api');
      await apiClient.post('/receipts', {
        folio: form.folio,
        amount: parseFloat(form.amount || '0'),
        concept: form.concept,
        dependency: form.dependency,
      });
      setStep('done');
    } catch (e: any) { Alert.alert('Error', e.message); }
  };

  const handleReset = () => {
    setImageUri(null);
    setResult(null);
    setForm({ folio: '', amount: '', concept: '', dependency: '' });
    setStep('choose');
  };

  const steps = [
    { key: 'choose', label: 'Seleccionar' },
    { key: 'preview', label: 'Vista previa' },
    { key: 'review', label: 'Revisar' },
    { key: 'done', label: 'Listo' },
  ];
  const stepIndex = steps.findIndex(s => s.key === step);

  if (step === 'done') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Capturar Recibo" showBack />
        <View style={styles.doneContainer}>
          <View style={[styles.doneCircle, { backgroundColor: '#22c55e20' }]}>
            <CheckCircle color="#22c55e" size={64} />
          </View>
          <Text style={[styles.doneTitle, { color: colors.text }]}>Recibo Guardado</Text>
          <Text style={[styles.doneDesc, { color: colors.textSecondary }]}>
            Tu recibo ha sido registrado exitosamente en el sistema.
          </Text>
          <TouchableOpacity style={[styles.doneBtn, { backgroundColor: colors.primary }]} onPress={handleReset}>
            <Text style={styles.doneBtnText}>Capturar otro recibo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.doneLink} onPress={() => router.back()}>
            <Text style={[styles.doneLinkText, { color: colors.primary }]}>Volver al inicio</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Capturar Recibo" showBack />

      <View style={[styles.progressBar, { backgroundColor: colors.surface }]}>
        {steps.map((s, i) => (
          <View key={s.key} style={styles.progressStep}>
            <View style={[styles.progressDot, { backgroundColor: i <= stepIndex ? colors.primary : colors.border }]} />
            <Text style={[styles.progressLabel, { color: i <= stepIndex ? colors.primary : colors.textSecondary }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {step === 'choose' && (
          <>
            <View style={[styles.illustrationBox, { backgroundColor: colors.surface }]}>
              <ScanLine color={colors.primary} size={80} />
              <Text style={[styles.illustTitle, { color: colors.text }]}>Digitaliza tu recibo de cuota sindical</Text>
              <Text style={[styles.illustDesc, { color: colors.textSecondary }]}>
                Toma una foto o selecciona una imagen de tu recibo. El sistema extraerá la información automáticamente.
              </Text>
            </View>

            <TouchableOpacity style={[styles.captureBtn, { backgroundColor: colors.primary }]} onPress={handleCapture}>
              <Camera color="#fff" size={24} />
              <View style={styles.captureBtnText}>
                <Text style={styles.captureBtnTitle}>Tomar foto</Text>
                <Text style={styles.captureBtnDesc}>Usa la cámara de tu dispositivo</Text>
              </View>
              <ArrowRight color="#fff" size={20} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.galleryBtn, { borderColor: colors.border }]} onPress={handlePick}>
              <ImageIcon color={colors.primary} size={24} />
              <View style={styles.captureBtnText}>
                <Text style={[styles.captureBtnTitle, { color: colors.text }]}>Elegir de galería</Text>
                <Text style={[styles.captureBtnDesc, { color: colors.textSecondary }]}>Selecciona una imagen existente</Text>
              </View>
              <ArrowRight color={colors.textSecondary} size={20} />
            </TouchableOpacity>

            <View style={[styles.tipsBox, { backgroundColor: '#fef3cd' }]}>
              <Text style={styles.tipsTitle}>Consejos para mejor resultado:</Text>
              <Text style={styles.tipItem}>Asegúrate de que el recibo esté bien iluminado</Text>
              <Text style={styles.tipItem}>Evita sombras sobre el documento</Text>
              <Text style={styles.tipItem}>Enfoca bien todos los datos del recibo</Text>
            </View>
          </>
        )}

        {step === 'preview' && imageUri && (
          <>
            <Image source={{ uri: imageUri }} style={styles.preview} />
            <Text style={[styles.previewHint, { color: colors.textSecondary }]}>
              Verifica que la imagen sea clara antes de procesar
            </Text>
            <View style={styles.previewActions}>
              <TouchableOpacity style={[styles.retryBtn, { borderColor: colors.border }]} onPress={handleReset}>
                <RefreshCw color={colors.text} size={18} />
                <Text style={[styles.retryText, { color: colors.text }]}>Cambiar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.processBtn, { backgroundColor: colors.primary }]} onPress={handleProcess} disabled={processing}>
                {processing ? (
                  <RefreshCw color="#fff" size={18} />
                ) : (
                  <Zap color="#fff" size={18} />
                )}
                <Text style={styles.processBtnText}>{processing ? 'Procesando...' : 'Procesar OCR'}</Text>
              </TouchableOpacity>
            </View>
            {processing && (
              <View style={styles.processingBox}>
                <Text style={[styles.processingText, { color: colors.textSecondary }]}>Extrayendo datos del recibo...</Text>
              </View>
            )}
          </>
        )}

        {step === 'review' && (
          <>
            {imageUri && <Image source={{ uri: imageUri }} style={styles.reviewThumb} />}
            <Text style={[styles.reviewTitle, { color: colors.text }]}>Revisa los datos extraídos</Text>
            <Text style={[styles.reviewHint, { color: colors.textSecondary }]}>Verifica y corrige si es necesario antes de guardar.</Text>

            <View style={[styles.fieldGroup, { backgroundColor: colors.surface }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Folio</Text>
              <TextInput style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]} value={form.folio} onChangeText={t => setForm({ ...form, folio: t })} placeholder="Número de folio" placeholderTextColor={colors.textSecondary} />
            </View>

            <View style={[styles.fieldGroup, { backgroundColor: colors.surface }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Monto</Text>
              <TextInput style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]} value={form.amount} onChangeText={t => setForm({ ...form, amount: t })} placeholder="0.00" placeholderTextColor={colors.textSecondary} keyboardType="decimal-pad" />
            </View>

            <View style={[styles.fieldGroup, { backgroundColor: colors.surface }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Concepto</Text>
              <TextInput style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]} value={form.concept} onChangeText={t => setForm({ ...form, concept: t })} placeholder="Concepto del pago" placeholderTextColor={colors.textSecondary} />
            </View>

            <View style={[styles.fieldGroup, { backgroundColor: colors.surface }]}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Dependencia</Text>
              <TextInput style={[styles.fieldInput, { color: colors.text, borderColor: colors.border }]} value={form.dependency} onChangeText={t => setForm({ ...form, dependency: t })} placeholder="Unidad académica o dependencia" placeholderTextColor={colors.textSecondary} />
            </View>

            <View style={styles.reviewActions}>
              <TouchableOpacity style={[styles.retryBtn, { borderColor: colors.border }]} onPress={() => setStep('preview')}>
                <RefreshCw color={colors.text} size={18} />
                <Text style={[styles.retryText, { color: colors.text }]}>Repetir OCR</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.processBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
                <Check color="#fff" size={18} />
                <Text style={styles.processBtnText}>Guardar recibo</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 48 },
  progressBar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 12, marginHorizontal: 16, borderRadius: 12, marginTop: 8 },
  progressStep: { alignItems: 'center', gap: 4 },
  progressDot: { width: 12, height: 12, borderRadius: 6 },
  progressLabel: { fontSize: 10, fontWeight: '600' },
  illustrationBox: { alignItems: 'center', padding: 32, borderRadius: 16, marginBottom: 20, gap: 12 },
  illustTitle: { fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  illustDesc: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  captureBtn: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, marginBottom: 12, gap: 12 },
  captureBtnText: { flex: 1 },
  captureBtnTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  captureBtnDesc: { color: '#ffffffcc', fontSize: 12, marginTop: 2 },
  galleryBtn: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 14, borderWidth: 1.5, marginBottom: 16, gap: 12 },
  tipsBox: { borderRadius: 12, padding: 16, marginTop: 4 },
  tipsTitle: { fontSize: 13, fontWeight: 'bold', color: '#856404', marginBottom: 6 },
  tipItem: { fontSize: 12, color: '#856404', lineHeight: 20, paddingLeft: 8 },
  preview: { width: '100%', height: 280, borderRadius: 14, marginBottom: 12 },
  previewHint: { fontSize: 13, textAlign: 'center', marginBottom: 16 },
  previewActions: { flexDirection: 'row', gap: 12 },
  retryBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, borderWidth: 1.5, gap: 6 },
  retryText: { fontSize: 14, fontWeight: '600' },
  processBtn: { flex: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 14, borderRadius: 12, gap: 6 },
  processBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  processingBox: { alignItems: 'center', marginTop: 16, padding: 16 },
  processingText: { fontSize: 13 },
  reviewThumb: { width: '100%', height: 160, borderRadius: 12, marginBottom: 12 },
  reviewTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  reviewHint: { fontSize: 13, marginBottom: 16 },
  fieldGroup: { borderRadius: 12, padding: 14, marginBottom: 10 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  fieldInput: { fontSize: 15, borderWidth: 1, borderRadius: 8, padding: 10 },
  reviewActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  doneContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  doneCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  doneTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  doneDesc: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  doneBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 12 },
  doneBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  doneLink: { marginTop: 16, padding: 8 },
  doneLinkText: { fontSize: 14, fontWeight: '600' },
});

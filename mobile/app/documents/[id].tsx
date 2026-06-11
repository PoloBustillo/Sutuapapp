import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import * as Linking from 'expo-linking';
import { Header } from '@/components/ui';
import { useThemeStore } from '@/stores/themeStore';
import { Download, RefreshCw } from 'lucide-react-native';
import { documents } from './data';

export default function DocumentViewerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useThemeStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const webViewRef = useRef<WebView>(null);

  const doc = documents.find(d => d.id === id);

  if (!doc) {
    return (
      <View style={[s.container, { backgroundColor: colors.background }]}>
        <Header title="Documento" showBack />
        <View style={s.center}>
          <Text style={[s.errorText, { color: colors.text }]}>Documento no encontrado</Text>
        </View>
      </View>
    );
  }

  const viewerUrl = `https://docs.google.com/gview?url=${encodeURIComponent(doc.pdfUrl)}&embedded=true`;

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);

    try {
      const filename = `${doc.id}.pdf`;
      const fileUri = FileSystem.documentDirectory + filename;

      const existing = await FileSystem.getInfoAsync(fileUri);
      if (existing.exists) {
        Alert.alert(
          'Documento descargado',
          'Este documento ya está descargado. ¿Deseas abrirlo?',
          [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Abrir', onPress: () => openFile(fileUri) },
          ]
        );
        setDownloading(false);
        return;
      }

      const downloadResumable = FileSystem.createDownloadResumable(
        doc.pdfUrl,
        fileUri,
        {},
        (downloadProgress) => {
          const percent = Math.round(
            (downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100
          );
          console.log(`Descargando: ${percent}%`);
        }
      );

      const { uri } = await downloadResumable.downloadAsync();

      Alert.alert(
        'Descarga completada',
        `"${doc.title}" se ha descargado correctamente.`,
        [
          { text: 'Cerrar', style: 'cancel' },
          { text: 'Abrir', onPress: () => openFile(uri) },
        ]
      );
    } catch (err) {
      console.error('Error al descargar:', err);
      Alert.alert('Error', 'No se pudo descargar el documento. Inténtalo de nuevo.');
    } finally {
      setDownloading(false);
    }
  };

  const openFile = async (uri: string) => {
    try {
      if (Platform.OS === 'android') {
        const contentUri = await FileSystem.getContentUriAsync(uri);
        await Linking.openURL(contentUri);
      } else {
        await Linking.openURL(uri);
      }
    } catch (err) {
      console.error('Error al abrir archivo:', err);
      Alert.alert('Error', 'No se pudo abrir el documento.');
    }
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <Header title={doc.title} showBack />
      <View style={s.webViewContainer}>
        {loading && (
          <View style={s.loadingOverlay}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[s.loadingText, { color: colors.textSecondary }]}>Cargando documento...</Text>
          </View>
        )}
        {error ? (
          <View style={s.center}>
            <Text style={[s.errorText, { color: colors.text }]}>Error al cargar el documento</Text>
            <TouchableOpacity
              style={[s.retryButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                setError(false);
                setLoading(true);
                webViewRef.current?.reload();
              }}
            >
              <RefreshCw color="#fff" size={18} />
              <Text style={s.retryText}>Reintentar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: viewerUrl }}
            style={s.webView}
            onLoadEnd={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setError(true);
            }}
            originWhitelist={['*']}
            javaScriptEnabled
            domStorageEnabled
          />
        )}
      </View>
      <View style={[s.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[s.downloadButton, { backgroundColor: colors.primary }, downloading && s.downloadButtonDisabled]}
          onPress={handleDownload}
          disabled={downloading}
        >
          <Download color="#fff" size={20} />
          <Text style={s.downloadText}>{downloading ? 'Descargando...' : 'Descargar PDF'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  webViewContainer: { flex: 1 },
  webView: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    zIndex: 1,
  },
  loadingText: { marginTop: 12, fontSize: 14 },
  errorText: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  bottomBar: {
    padding: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  downloadButtonDisabled: { opacity: 0.6 },
  downloadText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

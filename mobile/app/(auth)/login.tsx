/**
 * Login Screen - SUNTUAP
 * Modern login with email/password, Google sign-in,
 * fingerprint/face ID, and pattern lock.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Image, KeyboardAvoidingView, Platform, ScrollView,
  Alert, StyleSheet, TouchableOpacity, Dimensions, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';
import { Button, Input } from '@/components/ui';
import { PatternLock } from '@/components/pattern';
import {
  Fingerprint, Lock, Eye, EyeOff, ChevronRight,
  Mail, Shield, Grid3x3,
} from 'lucide-react-native';
import * as SecureStore from 'expo-secure-store';
import {
  isBiometricAvailable, getBiometricType,
  authenticateWithBiometric, isBiometricEnabled,
  isPatternSet, verifyPattern,
} from '@/services/biometricService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type LoginMode = 'credentials' | 'biometric' | 'pattern';

export default function LoginScreen() {
  const { colors } = useThemeStore();
  const { setLoading, isLoading, setAuth } = useAuthStore();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginMode, setLoginMode] = useState<LoginMode>('credentials');

  const [hasBiometric, setHasBiometric] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [hasPattern, setHasPattern] = useState(false);
  const [patternError, setPatternError] = useState<string | null>(null);

  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(30))[0];

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();

    checkAuthMethods();
  }, []);

  const checkAuthMethods = async () => {
    const biometricAvail = await isBiometricAvailable();
    const biometricOn = await isBiometricEnabled();
    const type = await getBiometricType();
    const patternOn = await isPatternSet();

    setHasBiometric(biometricAvail);
    setBiometricEnabled(biometricOn);
    setBiometricType(type);
    setHasPattern(patternOn);

    if (biometricOn && biometricAvail) {
      setLoginMode('biometric');
    } else if (patternOn) {
      setLoginMode('pattern');
    }
  };

  const loginWithTokens = async (tokens: any) => {
    await SecureStore.setItemAsync('accessToken', tokens.access_token);
    await SecureStore.setItemAsync('refreshToken', tokens.refresh_token);
    const { apiClient } = await import('@/services/api');
    const user = await apiClient.get('/auth/me').then(r => r.data);
    setAuth(user, tokens);
    router.replace('/(tabs)');
  };

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Ingresa email y contraseña');
      return;
    }
    setLoading(true);
    try {
      const { apiClient } = await import('@/services/api');
      const tokens = await apiClient.post('/auth/login', { email, password }).then(r => r.data);
      await loginWithTokens(tokens);
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.detail || 'Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    const result = await authenticateWithBiometric(
      biometricType === 'face' ? 'Autenticar con Face ID' : 'Autenticar con huella digital'
    );
    if (result.success) {
      setLoading(true);
      try {
        const storedRefresh = await SecureStore.getItemAsync('refreshToken');
        if (!storedRefresh) {
          Alert.alert('Error', 'No hay sesión guardada. Inicia sesión con email.');
          setLoginMode('credentials');
          setLoading(false);
          return;
        }
        const { apiClient } = await import('@/services/api');
        const tokens = await apiClient.post('/auth/refresh', { refresh_token: storedRefresh }).then(r => r.data);
        await loginWithTokens(tokens);
      } catch (error: any) {
        Alert.alert('Error', 'Sesión expirada. Inicia sesión con email.');
        setLoginMode('credentials');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const { Google } = await import('expo-auth-session/providers');
      const { useAuthRequest } = await import('expo-auth-session');

      Alert.alert(
        'Google Login',
        'Para habilitar Google Login, registra tu app en Google Cloud Console y configura el clientId en app.json.\n\nPor ahora usa email/contraseña.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Google Login no disponible aún');
    }
  };

  const handlePatternComplete = async (pattern: number[]) => {
    const valid = await verifyPattern(pattern);
    if (valid) {
      setPatternError(null);
      setLoading(true);
      try {
        const storedRefresh = await SecureStore.getItemAsync('refreshToken');
        if (!storedRefresh) {
          Alert.alert('Error', 'No hay sesión guardada. Inicia sesión con email.');
          setLoginMode('credentials');
          setLoading(false);
          return;
        }
        const { apiClient } = await import('@/services/api');
        const tokens = await apiClient.post('/auth/refresh', { refresh_token: storedRefresh }).then(r => r.data);
        await loginWithTokens(tokens);
      } catch {
        Alert.alert('Error', 'Sesión expirada. Inicia sesión con email.');
        setLoginMode('credentials');
      } finally {
        setLoading(false);
      }
    } else {
      setPatternError('Patrón incorrecto. Intenta de nuevo.');
    }
  };

  const renderCredentialsForm = () => (
    <View style={s.formSection}>
      <View style={s.inputGroup}>
        <View style={[s.inputWrapper, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
          <Mail color={colors.textSecondary} size={20} />
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="tu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={[s.inputWrapper, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}>
          <Lock color={colors.textSecondary} size={20} />
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Contraseña"
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            {showPassword ? (
              <EyeOff color={colors.textSecondary} size={20} />
            ) : (
              <Eye color={colors.textSecondary} size={20} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={[s.forgotPassword]}>
        <Text style={[s.forgotText, { color: colors.primary }]}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[s.loginButton, { backgroundColor: colors.primary }]}
        onPress={handleEmailLogin}
        disabled={isLoading}
      >
        {isLoading ? (
          <Text style={s.loginButtonText}>Ingresando...</Text>
        ) : (
          <>
            <Text style={s.loginButtonText}>Iniciar Sesión</Text>
            <ChevronRight color="#fff" size={20} />
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderBiometricLogin = () => (
    <View style={s.formSection}>
      <TouchableOpacity
        style={[s.biometricButton, { backgroundColor: colors.surfaceVariant, borderColor: colors.border }]}
        onPress={handleBiometricLogin}
      >
        <View style={[s.biometricIcon, { backgroundColor: colors.primary + '15' }]}>
          <Fingerprint color={colors.primary} size={48} />
        </View>
        <Text style={[s.biometricTitle, { color: colors.text }]}>
          {biometricType === 'face' ? 'Face ID' : 'Huella Digital'}
        </Text>
        <Text style={[s.biometricSubtitle, { color: colors.textSecondary }]}>
          Toca para autenticar
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderPatternLogin = () => (
    <View style={s.formSection}>
      <PatternLock
        onComplete={handlePatternComplete}
        title="Dibuja tu patrón"
        subtitle="Conecta al menos 4 puntos"
        error={patternError}
      />
    </View>
  );

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <Animated.View style={[s.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={[s.logoContainer, { backgroundColor: colors.primary + '10' }]}>
              <Image
                source={require('@/assets/images/logo-suntuap.png')}
                style={s.logo}
                resizeMode="contain"
              />
            </View>
            <Text style={[s.appName, { color: colors.primary }]}>SUNTUAP</Text>
            <Text style={[s.appSubtitle, { color: colors.textSecondary }]}>
              Sindicato Unitario de Trabajadores{'\n'}Universidad Autónoma de Puebla
            </Text>
          </Animated.View>

          {/* Auth Mode Selector */}
          <Animated.View style={[s.modeSelector, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {hasBiometric && biometricEnabled && (
              <TouchableOpacity
                style={[s.modeTab, loginMode === 'biometric' && { borderBottomColor: colors.primary }]}
                onPress={() => setLoginMode('biometric')}
              >
                <Fingerprint color={loginMode === 'biometric' ? colors.primary : colors.textSecondary} size={18} />
                <Text style={[s.modeTabText, { color: loginMode === 'biometric' ? colors.primary : colors.textSecondary }]}>
                  Biométrico
                </Text>
              </TouchableOpacity>
            )}
            {hasPattern && (
              <TouchableOpacity
                style={[s.modeTab, loginMode === 'pattern' && { borderBottomColor: colors.primary }]}
                onPress={() => setLoginMode('pattern')}
              >
                <Grid3x3 color={loginMode === 'pattern' ? colors.primary : colors.textSecondary} size={18} />
                <Text style={[s.modeTabText, { color: loginMode === 'pattern' ? colors.primary : colors.textSecondary }]}>
                  Patrón
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[s.modeTab, loginMode === 'credentials' && { borderBottomColor: colors.primary }]}
              onPress={() => setLoginMode('credentials')}
            >
              <Mail color={loginMode === 'credentials' ? colors.primary : colors.textSecondary} size={18} />
              <Text style={[s.modeTabText, { color: loginMode === 'credentials' ? colors.primary : colors.textSecondary }]}>
                Email
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Login Content */}
          <Animated.View style={[s.formCard, { backgroundColor: colors.surface, opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            {loginMode === 'credentials' && renderCredentialsForm()}
            {loginMode === 'biometric' && renderBiometricLogin()}
            {loginMode === 'pattern' && renderPatternLogin()}
          </Animated.View>

          {/* Divider */}
          {loginMode === 'credentials' && (
            <View style={s.dividerRow}>
              <View style={[s.dividerLine, { backgroundColor: colors.border }]} />
              <Text style={[s.dividerText, { color: colors.textSecondary }]}>o continúa con</Text>
              <View style={[s.dividerLine, { backgroundColor: colors.border }]} />
            </View>
          )}

          {/* Social Login */}
          {loginMode === 'credentials' && (
            <View style={s.socialRow}>
              <TouchableOpacity
                style={[s.socialButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleGoogleLogin}
              >
                <Text style={s.socialIcon}>G</Text>
                <Text style={[s.socialText, { color: colors.text }]}>Google</Text>
              </TouchableOpacity>

              {hasBiometric && (
                <TouchableOpacity
                  style={[s.socialButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => setLoginMode('biometric')}
                >
                  <Fingerprint color={colors.primary} size={22} />
                  <Text style={[s.socialText, { color: colors.text }]}>Biométrico</Text>
                </TouchableOpacity>
              )}

              {hasPattern && (
                <TouchableOpacity
                  style={[s.socialButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => setLoginMode('pattern')}
                >
                  <Grid3x3 color={colors.primary} size={22} />
                  <Text style={[s.socialText, { color: colors.text }]}>Patrón</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Register */}
          <TouchableOpacity
            style={s.registerRow}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={[s.registerText, { color: colors.textSecondary }]}>
              ¿No tienes cuenta?{' '}
            </Text>
            <Text style={[s.registerLink, { color: colors.primary }]}>Regístrate</Text>
          </TouchableOpacity>

          {/* Security Badge */}
          <View style={s.securityBadge}>
            <Shield color={colors.textSecondary} size={14} />
            <Text style={[s.securityText, { color: colors.textSecondary }]}>
              Conexión segura y encriptada
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  header: { alignItems: 'center', marginBottom: 32 },
  logoContainer: {
    width: 100, height: 100, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  logo: { width: 70, height: 70 },
  appName: { fontSize: 28, fontWeight: '800', letterSpacing: 1 },
  appSubtitle: { fontSize: 13, textAlign: 'center', lineHeight: 18, marginTop: 4 },

  modeSelector: {
    flexDirection: 'row', justifyContent: 'center', marginBottom: 20, gap: 4,
  },
  modeTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 16,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  modeTabText: { fontSize: 13, fontWeight: '600' },

  formCard: {
    borderRadius: 20, padding: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12 },
      android: { elevation: 6 },
    }),
  },
  formSection: {},

  inputGroup: { gap: 12 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4,
    borderWidth: 1,
  },

  forgotPassword: { alignSelf: 'flex-end', marginTop: 8, marginBottom: 16 },
  forgotText: { fontSize: 13, fontWeight: '500' },

  loginButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: 12, paddingVertical: 16, gap: 8,
  },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  biometricButton: {
    alignItems: 'center', padding: 32, borderRadius: 16, borderWidth: 1,
  },
  biometricIcon: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  biometricTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  biometricSubtitle: { fontSize: 14 },

  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 12 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 12, fontWeight: '500' },

  socialRow: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  socialButton: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 12, borderWidth: 1,
  },
  socialIcon: { fontSize: 20, fontWeight: '800', color: '#4285F4' },
  socialText: { fontSize: 13, fontWeight: '600' },

  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  registerText: { fontSize: 14 },
  registerLink: { fontSize: 14, fontWeight: '700' },

  securityBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, marginTop: 20,
  },
  securityText: { fontSize: 11 },
});

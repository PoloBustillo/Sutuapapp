/**
 * Biometric authentication service.
 * Handles fingerprint/face ID authentication using expo-local-authentication.
 */

import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const BIOMETRIC_ENABLED_KEY = 'biometric_enabled';
const PATTERN_KEY = 'pattern_lock';

export interface BiometricResult {
  success: boolean;
  error?: string;
}

/**
 * Check if the device supports biometric authentication.
 */
export async function isBiometricAvailable(): Promise<boolean> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

/**
 * Get the type of biometric authentication available.
 */
export async function getBiometricType(): Promise<string | null> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return 'face';
    }
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return 'fingerprint';
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Prompt for biometric authentication.
 */
export async function authenticateWithBiometric(
  promptMessage = 'Autenticar con huella digital'
): Promise<BiometricResult> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancelar',
      disableDeviceFallback: false,
      fallbackLabel: 'Usar contraseña',
    });
    return { success: result.success, error: result.success ? undefined : 'Autenticación cancelada' };
  } catch (error: any) {
    return { success: false, error: error.message || 'Error de autenticación' };
  }
}

/**
 * Check if biometric login is enabled by user.
 */
export async function isBiometricEnabled(): Promise<boolean> {
  const value = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
  return value === 'true';
}

/**
 * Enable or disable biometric login.
 */
export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? 'true' : 'false');
}

/**
 * Save pattern lock.
 */
export async function savePattern(pattern: number[]): Promise<void> {
  await SecureStore.setItemAsync(PATTERN_KEY, JSON.stringify(pattern));
}

/**
 * Get stored pattern.
 */
export async function getPattern(): Promise<number[] | null> {
  const value = await SecureStore.getItemAsync(PATTERN_KEY);
  return value ? JSON.parse(value) : null;
}

/**
 * Verify pattern against stored pattern.
 */
export async function verifyPattern(pattern: number[]): Promise<boolean> {
  const stored = await getPattern();
  if (!stored) return false;
  return JSON.stringify(pattern) === JSON.stringify(stored);
}

/**
 * Check if pattern lock is set.
 */
export async function isPatternSet(): Promise<boolean> {
  const pattern = await getPattern();
  return pattern !== null && pattern.length > 0;
}

/**
 * Clear pattern lock.
 */
export async function clearPattern(): Promise<void> {
  await SecureStore.deleteItemAsync(PATTERN_KEY);
}

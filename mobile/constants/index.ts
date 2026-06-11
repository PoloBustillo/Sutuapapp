/**
 * Configuración de la API y constantes de la app.
 */

import Constants from 'expo-constants';

// URL base de la API
export const API_BASE_URL = Constants.expoConfig?.extra?.apiUrl || 'http://localhost:8000/api';

// Timeouts
export const API_TIMEOUT = 30000; // 30 segundos
export const OCR_TIMEOUT = 10000; // 10 segundos

// Paginación
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Colores del tema
export const COLORS = {
  primary: '#1e40af',
  primaryLight: '#3b82f6',
  primaryDark: '#1e3a8a',
  secondary: '#f59e0b',
  secondaryLight: '#fbbf24',
  secondaryDark: '#d97706',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
  background: '#f8fafc',
  surface: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  border: '#e2e8f0',
};

// Estados de receipt
export const RECEIPT_STATUSES = {
  pending: { label: 'Pendiente', color: '#f59e0b' },
  processing: { label: 'Procesando', color: '#3b82f6' },
  validated: { label: 'Validado', color: '#22c55e' },
  corrected: { label: 'Corregido', color: '#8b5cf6' },
  rejected: { label: 'Rechazado', color: '#ef4444' },
} as const;

// Estados OCR
export const OCR_STATUSES = {
  pending: { label: 'Pendiente', color: '#f59e0b' },
  processing: { label: 'Procesando', color: '#3b82f6' },
  completed: { label: 'Completado', color: '#22c55e' },
  failed: { label: 'Fallido', color: '#ef4444' },
  manual_required: { label: 'Requiere manual', color: '#8b5cf6' },
} as const;

// Tipos de comunicación
export const COMMUNICATION_TYPES = {
  news: { label: 'Noticia', icon: '📰' },
  bulletin: { label: 'Boletín', icon: '📋' },
  assembly_call: { label: 'Convocatoria', icon: '📢' },
  event: { label: 'Evento', icon: '📅' },
  general: { label: 'General', icon: '📌' },
} as const;

// Estados de votación
export const VOTATION_STATUSES = {
  draft: { label: 'Borrador', color: '#94a3b8' },
  active: { label: 'Activa', color: '#22c55e' },
  closed: { label: 'Cerrada', color: '#64748b' },
  cancelled: { label: 'Cancelada', color: '#ef4444' },
} as const;

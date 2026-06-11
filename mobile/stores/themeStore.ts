/**
 * Theme store with Zustand.
 * Manages light/dark mode state.
 */

import { create } from 'zustand';
import { Colors, type ThemeColors } from '@/utils/theme';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  systemIsDark: boolean;
  setMode: (mode: ThemeMode) => void;
  setSystemIsDark: (isDark: boolean) => void;
  toggleTheme: () => void;
}

function resolveIsDark(mode: ThemeMode, systemIsDark: boolean): boolean {
  return mode === 'dark' || (mode === 'system' && systemIsDark);
}

export const useThemeStore = create<ThemeState>()((set, get) => ({
  mode: 'system',
  colors: Colors.light,
  isDark: false,
  systemIsDark: false,

  setMode: (mode: ThemeMode) => {
    const { systemIsDark } = get();
    const isDark = resolveIsDark(mode, systemIsDark);
    set({ mode, isDark, colors: isDark ? Colors.dark : Colors.light });
  },

  setSystemIsDark: (systemIsDark: boolean) => {
    const { mode } = get();
    const isDark = resolveIsDark(mode, systemIsDark);
    set({ systemIsDark, isDark, colors: isDark ? Colors.dark : Colors.light });
  },

  toggleTheme: () => {
    const { isDark } = get();
    const newMode = isDark ? 'light' : 'dark';
    set({
      mode: newMode,
      isDark: !isDark,
      colors: !isDark ? Colors.dark : Colors.light,
    });
  },
}));

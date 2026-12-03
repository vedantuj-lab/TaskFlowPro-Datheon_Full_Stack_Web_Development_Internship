/**
 * Theme management logic for Light and Dark mode persistence
 */

import { loadTheme, saveTheme } from '../storage/localStorage';
import type { ThemeMode } from '../types/task';

export function applyThemeToDocument(theme: ThemeMode): void {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function initializeTheme(): ThemeMode {
  const theme = loadTheme();
  applyThemeToDocument(theme);
  return theme;
}

export function switchTheme(nextTheme: ThemeMode): ThemeMode {
  applyThemeToDocument(nextTheme);
  saveTheme(nextTheme);
  return nextTheme;
}

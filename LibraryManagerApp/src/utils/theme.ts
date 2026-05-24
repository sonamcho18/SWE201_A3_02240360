import { Platform } from 'react-native';
import type { ReadingStatus } from '../types';

/**
 * Warm "library / paper" theme: deep emerald accent on a cream background,
 * with serif headings to evoke books. Intentionally distinct from a typical
 * clean/blue productivity look.
 */
export const theme = {
  colors: {
    primary: '#1b5e4a', // deep emerald
    primaryDark: '#134336',
    primarySoft: '#e3efea',
    accent: '#b08442', // warm brass
    background: '#faf6ef', // cream paper
    surface: '#fffdf8',
    border: '#e7ddca',
    text: '#2c241b', // dark espresso
    textMuted: '#8a7d6a',
    danger: '#a33a2a', // muted brick red
    dangerSoft: '#f6e7e3',
    star: '#c9962f',
    // Reading status colors.
    statusToRead: '#8a7d6a',
    statusReading: '#b08442',
    statusFinished: '#1b5e4a',
  },
  // Serif for headings (built-in fonts; no extra assets needed).
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }) as string,
  spacing: (n: number): number => n * 8,
  radius: 10,
} as const;

export interface StatusMeta {
  label: string;
  color: string;
  icon: string; // Ionicons name
}

/** Map a reading status to label, color, and icon. */
export function statusMeta(status: ReadingStatus): StatusMeta {
  switch (status) {
    case 'reading':
      return { label: 'Reading', color: theme.colors.statusReading, icon: 'book-outline' };
    case 'finished':
      return { label: 'Finished', color: theme.colors.statusFinished, icon: 'checkmark-done' };
    case 'to-read':
    default:
      return { label: 'To Read', color: theme.colors.statusToRead, icon: 'bookmark-outline' };
  }
}

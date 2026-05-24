import { Platform } from 'react-native';
import type { ReadingStatus } from '../types';

/**
 * Central application configuration.
 *
 * HOW TO SET THE BACKEND URL
 * --------------------------
 * There is ONLY ONE place to set this: the USE_PHYSICAL_DEVICE flag plus LAN_IP
 * below. Do not add a second `export const API_BASE_URL` line anywhere — having
 * two declarations causes a "API_BASE_URL has already been declared" error.
 *
 *  - Physical phone (Expo Go):  set USE_PHYSICAL_DEVICE = true and LAN_IP to your
 *                               computer's IP (run `ipconfig getifaddr en0` on Mac,
 *                               `ipconfig` on Windows, `hostname -I` on Linux).
 *  - Android emulator:          leave USE_PHYSICAL_DEVICE = false (uses 10.0.2.2).
 *  - iOS simulator:             leave USE_PHYSICAL_DEVICE = false (uses localhost).
 */

// 1) Flip this to true when running on a real phone.
const USE_PHYSICAL_DEVICE = true;

// 2) Your computer's LAN IP (only used when USE_PHYSICAL_DEVICE is true).
const LAN_IP = '172.20.10.4';

const PORT = 3001;

function resolveBaseUrl(): string {
  if (USE_PHYSICAL_DEVICE) {
    return `http://${LAN_IP}:${PORT}`;
  }
  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${PORT}`; // Android emulator -> host machine
  }
  return `http://localhost:${PORT}`; // iOS simulator / web
}

/** The one and only API base URL used by the app. */
export const API_BASE_URL: string = resolveBaseUrl();

export const REQUEST_TIMEOUT = 10000;

export const STORAGE_KEYS = {
  AUTH: '@library:auth',
  LAST_FILTER: '@library:lastFilter',
} as const;

export const READING_STATUSES: ReadingStatus[] = ['to-read', 'reading', 'finished'];

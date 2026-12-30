import { DEFAULT_SETTINGS, SEED_WISHES } from '../constants';
import { AppSettings, BackupPayload, CapsuleColor, PlaceWish, TicketRecord, UserLocation } from '../types';

const KEYS = {
  wishes: 'gachago_wishes_v1',
  history: 'gachago_history_v1',
  settings: 'gachago_settings_v2',
  serial: 'gachago_serial_v1',
  location: 'gachago_user_location_v1',
};

const VALID_COLORS: CapsuleColor[] = ['blush', 'rose', 'lavender', 'aqua', 'peach', 'pearl'];

function migrateColor(raw: string): CapsuleColor {
  if ((VALID_COLORS as string[]).includes(raw)) return raw as CapsuleColor;
  const map: Record<string, CapsuleColor> = {
    bubblegum: 'blush',
    peach: 'peach',
    mint: 'aqua',
    sky: 'aqua',
    lavender: 'lavender',
    butter: 'pearl',
  };
  return map[raw] || 'blush';
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadWishes(): PlaceWish[] {
  const raw = localStorage.getItem(KEYS.wishes);
  if (raw === null) {
    localStorage.setItem(KEYS.wishes, JSON.stringify(SEED_WISHES));
    localStorage.setItem(KEYS.serial, String(SEED_WISHES.length + 1));
    return SEED_WISHES;
  }
  const parsed = safeParse<PlaceWish[]>(raw, SEED_WISHES);
  return parsed.map((w) => {
    const seed = SEED_WISHES.find((s) => s.id === w.id);
    return {
      ...w,
      capsuleColor: migrateColor(w.capsuleColor),
      lat: typeof w.lat === 'number' ? w.lat : seed?.lat,
      lng: typeof w.lng === 'number' ? w.lng : seed?.lng,
    };
  });
}

export function saveWishes(wishes: PlaceWish[]) {
  localStorage.setItem(KEYS.wishes, JSON.stringify(wishes));
}

export function loadHistory(): TicketRecord[] {
  return safeParse<TicketRecord[]>(localStorage.getItem(KEYS.history), []);
}

export function saveHistory(history: TicketRecord[]) {
  localStorage.setItem(KEYS.history, JSON.stringify(history.slice(0, 100)));
}

export function loadUserLocation(): UserLocation | null {
  return safeParse<UserLocation | null>(localStorage.getItem(KEYS.location), null);
}

export function saveUserLocation(loc: UserLocation | null) {
  if (!loc) {
    localStorage.removeItem(KEYS.location);
  } else {
    localStorage.setItem(KEYS.location, JSON.stringify(loc));
  }
}

export function loadSettings(): AppSettings {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fallback: AppSettings = {
    ...DEFAULT_SETTINGS,
    reducedMotion: prefersReduced || false,
  };
  const parsed = safeParse<Partial<AppSettings>>(localStorage.getItem(KEYS.settings), {});
  return {
    soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : fallback.soundEnabled,
    reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : fallback.reducedMotion,
  };
}

export function saveSettings(settings: AppSettings) {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function loadNextSerial(wishes: PlaceWish[]): number {
  const stored = Number(localStorage.getItem(KEYS.serial) || '0');
  const maxExisting = wishes.reduce((acc, w) => Math.max(acc, w.serialNo || 0), 0);
  return Math.max(stored, maxExisting + 1, 1);
}

export function saveNextSerial(val: number) {
  localStorage.setItem(KEYS.serial, String(val));
}

export function createBackupJson(
  wishes: PlaceWish[],
  history: TicketRecord[],
  settings: AppSettings,
  userLocation: UserLocation | null,
  nextSerial: number
): string {
  const payload: BackupPayload = {
    version: 2,
    exportedAt: new Date().toISOString(),
    wishes,
    history,
    settings,
    userLocation,
    nextSerial,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(raw: string): BackupPayload | null {
  try {
    const parsed = JSON.parse(raw) as Partial<BackupPayload>;
    if (!Array.isArray(parsed.wishes)) return null;
    return {
      version: parsed.version || 2,
      exportedAt: parsed.exportedAt || new Date().toISOString(),
      wishes: parsed.wishes.map((w) => ({ ...w, capsuleColor: migrateColor(w.capsuleColor) })),
      history: Array.isArray(parsed.history) ? parsed.history : [],
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      userLocation: parsed.userLocation ?? null,
      nextSerial: typeof parsed.nextSerial === 'number' ? parsed.nextSerial : parsed.wishes.length + 1,
    };
  } catch {
    return null;
  }
}

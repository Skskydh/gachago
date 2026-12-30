import { AppSettings, BudgetKey, CapsuleColor, CategoryKey, FilterState } from './types';

export { SEED_WISHES } from './data/places';

export const CAPSULE_COLORS: Record<
  CapsuleColor,
  {
    label: string;
    base: string;
    light: string;
    dark: string;
    tintBg: string;
    defaultCategory: CategoryKey;
  }
> = {
  aqua: {
    label: 'Sky Cyan',
    base: '#31bef0',
    light: '#9be7ff',
    dark: '#1685c7',
    tintBg: 'rgba(83, 210, 245, 0.34)',
    defaultCategory: 'nature',
  },
  rose: {
    label: 'Cobalt Blue',
    base: '#1f74e8',
    light: '#74b3ff',
    dark: '#1349a3',
    tintBg: 'rgba(31, 116, 232, 0.28)',
    defaultCategory: 'food',
  },
  blush: {
    label: 'Coral Pop',
    base: '#f26b4a',
    light: '#ffb29d',
    dark: '#b83c20',
    tintBg: 'rgba(242, 107, 74, 0.26)',
    defaultCategory: 'cafe',
  },
  peach: {
    label: 'Sun Gold',
    base: '#f6cf3b',
    light: '#fff0a3',
    dark: '#c99907',
    tintBg: 'rgba(246, 207, 59, 0.30)',
    defaultCategory: 'fun',
  },
  lavender: {
    label: 'Mint Teal',
    base: '#4cc9a0',
    light: '#aaf0d7',
    dark: '#1f8c68',
    tintBg: 'rgba(76, 201, 160, 0.28)',
    defaultCategory: 'shopping',
  },
  pearl: {
    label: 'Ice Clear',
    base: '#cbeaf2',
    light: '#ffffff',
    dark: '#7cb5c7',
    tintBg: 'rgba(203, 234, 242, 0.42)',
    defaultCategory: 'random',
  },
};

export const CAPSULE_COLOR_ORDER: CapsuleColor[] = [
  'aqua',
  'rose',
  'blush',
  'peach',
  'lavender',
  'pearl',
];

export const CATEGORY_META: Record<CategoryKey, { label: string; capsuleColor: CapsuleColor }> = {
  cafe: { label: 'Cafe', capsuleColor: 'blush' },
  food: { label: 'Kuliner', capsuleColor: 'rose' },
  nature: { label: 'Alam', capsuleColor: 'aqua' },
  fun: { label: 'Hiburan', capsuleColor: 'peach' },
  shopping: { label: 'Belanja', capsuleColor: 'lavender' },
  random: { label: 'Spontan', capsuleColor: 'pearl' },
};

export const BUDGET_META: Record<BudgetKey, { label: string; short: string; range: string }> = {
  hemat: { label: 'Hemat', short: 'Rp', range: '< 50k' },
  sedang: { label: 'Sedang', short: 'RpRp', range: '50k–150k' },
  sultan: { label: 'Spesial', short: 'RpRpRp', range: '> 150k' },
};

export const VIBE_PRESETS = [
  'Santai',
  'Estetik',
  'Indoor',
  'Outdoor',
  'Date Night',
  'Rame-rame',
  'Hidden Gem',
  'Sunset',
];

export const DISTANCE_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Semua jarak', value: null },
  { label: '< 3 km', value: 3 },
  { label: '< 5 km', value: 5 },
  { label: '< 10 km', value: 10 },
  { label: '< 25 km', value: 25 },
];

export const DEFAULT_FILTER: FilterState = {
  categories: [],
  budgets: [],
  cityFilter: null,
  maxDistanceKm: null,
  onlyUnvisited: true,
  excludeLastPicked: true,
};

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  reducedMotion: false,
};

export const FILLER_BALL_PALETTE = [
  { base: '#1e74e8', light: '#82bcff', dark: '#10499c' },
  { base: '#31bef0', light: '#a3ebff', dark: '#1581bf' },
  { base: '#9adbf0', light: '#e8fbff', dark: '#5aa7c2' },
  { base: '#1e74e8', light: '#82bcff', dark: '#10499c' },
  { base: '#d9f2f7', light: '#ffffff', dark: '#8ec4d4' },
];

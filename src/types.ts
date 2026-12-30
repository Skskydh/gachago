export type CategoryKey = 'cafe' | 'food' | 'nature' | 'fun' | 'shopping' | 'random';

export type BudgetKey = 'hemat' | 'sedang' | 'sultan';

export type CapsuleColor = 'blush' | 'rose' | 'lavender' | 'aqua' | 'peach' | 'pearl';

export type WishStatus = 'active' | 'visited';

export interface UserLocation {
  label: string;
  area?: string;
  lat: number;
  lng: number;
  source: 'gps' | 'search' | 'preset';
  updatedAt: string;
}

export interface NearbySpot {
  id: string;
  title: string;
  category: CategoryKey;
  budget: BudgetKey;
  locationText: string;
  lat: number;
  lng: number;
  note: string;
  vibeTags: string[];
}

export interface PlaceWish {
  id: string;
  title: string;
  category: CategoryKey;
  budget: BudgetKey;
  vibeTags: string[];
  locationText: string;
  mapsUrl: string;
  lat?: number;
  lng?: number;
  note: string;
  capsuleColor: CapsuleColor;
  serialNo: number;
  status: WishStatus;
  createdAt: string;
  lastPickedAt: string | null;
  visitedAt: string | null;
  rating: number | null;
}

export interface TicketRecord {
  id: string;
  wishId: string;
  title: string;
  category: CategoryKey;
  budget: BudgetKey;
  capsuleColor: CapsuleColor;
  serialNo: number;
  pickedAt: string;
  action: 'picked' | 'gas' | 'visited';
}

export interface FilterState {
  categories: CategoryKey[];
  budgets: BudgetKey[];
  cityFilter: string | null;
  maxDistanceKm: number | null;
  onlyUnvisited: boolean;
  excludeLastPicked: boolean;
}

export interface AppSettings {
  soundEnabled: boolean;
  reducedMotion: boolean;
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  wishes: PlaceWish[];
  history: TicketRecord[];
  settings: AppSettings;
  userLocation?: UserLocation | null;
  nextSerial: number;
}

import {
  AREA_PRESETS,
  AreaPreset,
  CITY_FILTER_OPTIONS,
  CURATED_SPOTS,
  REGION_KEYWORDS,
} from '../data/places';
import { NearbySpot, PlaceWish, UserLocation } from '../types';

export { AREA_PRESETS, CITY_FILTER_OPTIONS, CURATED_SPOTS };
export type { AreaPreset };

export interface PlaceMatch {
  id: string;
  name: string;
  locationText: string;
  city: string;
  lat: number;
  lng: number;
  distanceKm: number | null;
  source: 'curated' | 'osm';
}

export function normalizeCity(text: string): string | null {
  const low = (text || '').toLowerCase();
  for (const entry of REGION_KEYWORDS) {
    if (entry.keywords.some((kw) => low.includes(kw))) {
      return entry.city;
    }
  }
  return null;
}

/**
 * Matches exact city/region; filtering "Bandung" also includes "Lembang".
 */
export function matchesCityFilter(text: string, cityFilter: string): boolean {
  const detected = normalizeCity(text);
  if (!detected) return false;
  if (detected === cityFilter) return true;
  return cityFilter === 'Bandung' && detected === 'Lembang';
}

export function getCityCenter(city: string | null): { lat: number; lng: number; city: string } | null {
  if (!city) return null;
  const exact = AREA_PRESETS.find(
    (p) => p.label.toLowerCase() === city.toLowerCase() || p.city.toLowerCase() === city.toLowerCase()
  );
  if (exact) return { lat: exact.lat, lng: exact.lng, city };
  const fallback = AREA_PRESETS.find((p) => normalizeCity(`${p.label} ${p.city}`) === city);
  return fallback ? { lat: fallback.lat, lng: fallback.lng, city } : null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getWishDistanceKm(wish: PlaceWish, userLoc: UserLocation | null): number | null {
  if (!userLoc || typeof wish.lat !== 'number' || typeof wish.lng !== 'number') return null;
  return haversineKm(userLoc.lat, userLoc.lng, wish.lat, wish.lng);
}

export function formatDistance(km: number | null): string | null {
  if (km === null || Number.isNaN(km)) return null;
  if (km < 1) return `${Math.max(50, Math.round(km * 1000))} m`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

export function getNearbyRecommendations(
  userLoc: UserLocation | null,
  existingTitles: Set<string>,
  cityFilter: string | null = null
): (NearbySpot & { distanceKm: number | null })[] {
  let available = CURATED_SPOTS.filter((s) => !existingTitles.has(s.title.toLowerCase()));

  if (cityFilter) {
    const inCity = available.filter((s) => matchesCityFilter(`${s.title} ${s.locationText}`, cityFilter));
    if (inCity.length > 0) available = inCity;
  }

  const refPoint = (cityFilter && !userLoc ? getCityCenter(cityFilter) : userLoc) || getCityCenter(cityFilter);
  if (!refPoint) {
    return available.slice(0, 6).map((s) => ({ ...s, distanceKm: null }));
  }

  return available
    .map((s) => ({ ...s, distanceKm: haversineKm(refPoint.lat, refPoint.lng, s.lat, s.lng) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 6);
}

export async function findNearestPlaceMatches(
  placeName: string,
  userLoc: UserLocation | null,
  cityFilter: string | null = null
): Promise<PlaceMatch[]> {
  const q = placeName.trim();
  if (q.length < 2) return [];

  const titleCity = normalizeCity(q);
  const activeCity =
    titleCity || cityFilter || (userLoc ? normalizeCity(`${userLoc.label} ${userLoc.area || ''}`) : null);

  const userCity = userLoc ? normalizeCity(`${userLoc.label} ${userLoc.area || ''}`) : null;
  const refPoint =
    (titleCity && userCity && titleCity !== userCity ? getCityCenter(titleCity) : userLoc) ||
    getCityCenter(activeCity);

  const lowQ = q.toLowerCase();

  const localHits: PlaceMatch[] = CURATED_SPOTS.filter(
    (s) =>
      s.title.toLowerCase().includes(lowQ) ||
      s.locationText.toLowerCase().includes(lowQ) ||
      s.category.toLowerCase().includes(lowQ)
  ).map((s) => ({
    id: s.id,
    name: s.title,
    locationText: s.locationText,
    city: normalizeCity(`${s.title} ${s.locationText}`) || '',
    lat: s.lat,
    lng: s.lng,
    distanceKm: refPoint ? haversineKm(refPoint.lat, refPoint.lng, s.lat, s.lng) : null,
    source: 'curated',
  }));

  let remoteHits: PlaceMatch[] = [];
  try {
    const queryWithCity =
      activeCity && !lowQ.includes(activeCity.toLowerCase()) && !titleCity ? `${q} ${activeCity}` : q;

    let url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(queryWithCity)}`;
    if (refPoint) {
      const d = 0.24;
      const viewbox = `${refPoint.lng - d},${refPoint.lat + d},${refPoint.lng + d},${refPoint.lat - d}`;
      url += `&viewbox=${encodeURIComponent(viewbox)}&bounded=0`;
    }

    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = (await res.json()) as Array<{
        place_id: number;
        display_name: string;
        name?: string;
        lat: string;
        lon: string;
      }>;
      remoteHits = data.map((item) => {
        const parts = item.display_name.split(',').map((p) => p.trim());
        const lat = Number(item.lat);
        const lng = Number(item.lon);
        return {
          id: `osm-${item.place_id}`,
          name: item.name || parts[0] || q,
          locationText: parts.slice(1, 3).join(', ') || activeCity || parts[0],
          city: normalizeCity(item.display_name) || activeCity || '',
          lat,
          lng,
          distanceKm: refPoint ? haversineKm(refPoint.lat, refPoint.lng, lat, lng) : null,
          source: 'osm',
        };
      });
    }
  } catch {
    // Offline fallback uses curated matches cleanly
  }

  const merged: PlaceMatch[] = [...localHits];
  for (const r of remoteHits) {
    if (
      !merged.some(
        (m) =>
          m.name.toLowerCase() === r.name.toLowerCase() &&
          m.locationText.toLowerCase() === r.locationText.toLowerCase()
      )
    ) {
      merged.push(r);
    }
  }

  merged.sort((a, b) => {
    if (activeCity) {
      const aIn = matchesCityFilter(`${a.name} ${a.locationText} ${a.city}`, activeCity) ? 0 : 1;
      const bIn = matchesCityFilter(`${b.name} ${b.locationText} ${b.city}`, activeCity) ? 0 : 1;
      if (aIn !== bIn) return aIn - bIn;
    }
    if (a.distanceKm !== null && b.distanceKm !== null) return a.distanceKm - b.distanceKm;
    if (a.distanceKm !== null) return -1;
    if (b.distanceKm !== null) return 1;
    return 0;
  });

  return merged.slice(0, 4);
}

export async function resolveAutoLocation(
  title: string,
  userLoc: UserLocation | null,
  cityFilter: string | null = null
): Promise<PlaceMatch | null> {
  const titleCity = normalizeCity(title);
  const matches = await findNearestPlaceMatches(title, userLoc, cityFilter);
  if (matches.length > 0) return matches[0];

  const activeCity =
    titleCity || cityFilter || (userLoc ? normalizeCity(`${userLoc.label} ${userLoc.area || ''}`) : null);

  if (activeCity) {
    const center = getCityCenter(activeCity);
    return {
      id: 'fallback-area',
      name: title,
      locationText: activeCity,
      city: activeCity,
      lat: center?.lat ?? 0,
      lng: center?.lng ?? 0,
      distanceKm: null,
      source: 'curated',
    };
  }
  return null;
}

export async function searchLocationsOnline(query: string): Promise<AreaPreset[]> {
  const q = query.trim();
  if (q.length < 2) return AREA_PRESETS.slice(0, 10);

  const localMatches = AREA_PRESETS.filter(
    (p) => p.label.toLowerCase().includes(q.toLowerCase()) || p.city.toLowerCase().includes(q.toLowerCase())
  );

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(q)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return localMatches;
    const data = (await res.json()) as Array<{
      place_id: number;
      display_name: string;
      lat: string;
      lon: string;
    }>;
    const remote: AreaPreset[] = data.map((item) => {
      const parts = item.display_name.split(',').map((p) => p.trim());
      return {
        id: `osm-${item.place_id}`,
        label: parts[0] || q,
        city: parts.slice(1, 3).join(', '),
        lat: Number(item.lat),
        lng: Number(item.lon),
      };
    });
    const combined = [...localMatches];
    remote.forEach((r) => {
      if (!combined.some((c) => c.label.toLowerCase() === r.label.toLowerCase())) {
        combined.push(r);
      }
    });
    return combined.slice(0, 10);
  } catch {
    return localMatches;
  }
}

export async function reverseGeocode(lat: number, lng: number): Promise<UserLocation> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) throw new Error('reverse geocode failed');
    const data = (await res.json()) as {
      address?: {
        suburb?: string;
        neighbourhood?: string;
        village?: string;
        city_district?: string;
        city?: string;
        town?: string;
        state?: string;
      };
    };
    const addr = data.address || {};
    const label =
      addr.suburb || addr.neighbourhood || addr.city_district || addr.village || addr.city || addr.town || 'Lokasimu';
    const area = addr.city || addr.town || addr.state || '';
    return {
      label,
      area: area !== label ? area : '',
      lat,
      lng,
      source: 'gps',
      updatedAt: new Date().toISOString(),
    };
  } catch {
    const nearest = AREA_PRESETS.map((p) => ({
      preset: p,
      d: haversineKm(lat, lng, p.lat, p.lng),
    })).sort((a, b) => a.d - b.d)[0];
    return {
      label: nearest && nearest.d < 30 ? `Dekat ${nearest.preset.label}` : 'Lokasimu (GPS)',
      area: nearest && nearest.d < 30 ? nearest.preset.city : `${lat.toFixed(3)}, ${lng.toFixed(3)}`,
      lat,
      lng,
      source: 'gps',
      updatedAt: new Date().toISOString(),
    };
  }
}

export function getActiveSearchArea(
  wish: Pick<PlaceWish, 'title' | 'locationText'>,
  userLoc: UserLocation | null,
  cityFilter: string | null = null
): { label: string; isFromTitle: boolean } {
  const titleCity = normalizeCity(wish.title);
  if (titleCity) return { label: titleCity, isFromTitle: true };

  const cleanedWishLoc = (wish.locationText || '').replace(/^sekitar\s+/i, '').trim();

  if (cityFilter) {
    if (cleanedWishLoc && normalizeCity(cleanedWishLoc)) {
      return { label: cleanedWishLoc, isFromTitle: false };
    }
    return { label: cityFilter, isFromTitle: false };
  }

  if (cleanedWishLoc) return { label: cleanedWishLoc, isFromTitle: false };

  if (userLoc) {
    const userCity = normalizeCity(`${userLoc.label} ${userLoc.area || ''}`);
    return { label: userCity || userLoc.area || userLoc.label, isFromTitle: false };
  }

  return { label: '', isFromTitle: false };
}

/**
 * Official Google Maps Search URL (works on desktop, mobile web, and native app).
 */
export function buildDirectionsUrl(
  wish: Pick<PlaceWish, 'title' | 'locationText' | 'mapsUrl' | 'lat' | 'lng'>,
  userLoc: UserLocation | null,
  cityFilter: string | null = null
): string {
  const area = getActiveSearchArea(wish, userLoc, cityFilter);
  const titleTrimmed = wish.title.trim();
  const areaLabel = area.label.trim();
  const query =
    areaLabel && !area.isFromTitle && !titleTrimmed.toLowerCase().includes(areaLabel.toLowerCase())
      ? `${titleTrimmed} ${areaLabel}`
      : titleTrimmed;

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

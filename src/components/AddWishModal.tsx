import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronUp, Loader2, MapPin, Navigation, X } from 'lucide-react';
import {
  BUDGET_META,
  CAPSULE_COLORS,
  CAPSULE_COLOR_ORDER,
  CATEGORY_META,
  VIBE_PRESETS,
} from '../constants';
import { BudgetKey, CapsuleColor, CategoryKey, PlaceWish, UserLocation } from '../types';
import {
  AREA_PRESETS,
  PlaceMatch,
  findNearestPlaceMatches,
  formatDistance,
  getNearbyRecommendations,
  normalizeCity,
  resolveAutoLocation,
} from '../utils/geo';

export interface WishFormDraft {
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
  autoDetected?: boolean;
  detectedDistanceKm?: number | null;
}

interface AddWishModalProps {
  initialWish?: PlaceWish | null;
  userLocation: UserLocation | null;
  cityFilter: string | null;
  existingTitles: Set<string>;
  onClose: () => void;
  onOpenLocation: () => void;
  onSubmit: (draft: WishFormDraft, editId?: string) => void;
}

export const AddWishModal: React.FC<AddWishModalProps> = ({
  initialWish,
  userLocation,
  cityFilter,
  existingTitles,
  onClose,
  onOpenLocation,
  onSubmit,
}) => {
  const [title, setTitle] = useState(initialWish?.title ?? '');
  const [category, setCategory] = useState<CategoryKey>(initialWish?.category ?? 'cafe');
  const [budget, setBudget] = useState<BudgetKey>(initialWish?.budget ?? 'hemat');
  const [vibeTags, setVibeTags] = useState<string[]>(initialWish?.vibeTags ?? []);
  const [locationText, setLocationText] = useState(initialWish?.locationText ?? '');
  const [mapsUrl, setMapsUrl] = useState(initialWish?.mapsUrl ?? '');
  const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({
    lat: initialWish?.lat,
    lng: initialWish?.lng,
  });
  const [note, setNote] = useState(initialWish?.note ?? '');
  const [capsuleColor, setCapsuleColor] = useState<CapsuleColor>(
    initialWish?.capsuleColor ?? 'blush'
  );
  const [showMore, setShowMore] = useState(
    Boolean(initialWish?.locationText || initialWish?.mapsUrl || initialWish?.vibeTags?.length)
  );
  const [error, setError] = useState('');

  // Smart auto-detection state
  const [matches, setMatches] = useState<PlaceMatch[]>([]);
  const [detecting, setDetecting] = useState(false);
  const [resolvingSubmit, setResolvingSubmit] = useState(false);
  const [pickedMatchLabel, setPickedMatchLabel] = useState<string | null>(null);

  const activeCity = useMemo(
    () =>
      cityFilter ||
      (userLocation ? normalizeCity(`${userLocation.label} ${userLocation.area || ''}`) : null),
    [cityFilter, userLocation]
  );

  const quickRecs = useMemo(
    () => getNearbyRecommendations(userLocation, existingTitles, cityFilter).slice(0, 4),
    [userLocation, existingTitles, cityFilter]
  );

  useEffect(() => {
    if (!initialWish) {
      setCapsuleColor(CATEGORY_META[category].capsuleColor);
    }
  }, [category, initialWish]);

  // Debounced live auto-detection when typing a place name without a manual address
  useEffect(() => {
    if (initialWish || locationText.trim().length > 0 || title.trim().length < 2) {
      setMatches([]);
      setDetecting(false);
      return;
    }

    let cancelled = false;
    setDetecting(true);
    const timer = window.setTimeout(async () => {
      const found = await findNearestPlaceMatches(title, userLocation, cityFilter);
      if (!cancelled) {
        setMatches(found);
        setDetecting(false);
      }
    }, 380);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [title, locationText, userLocation, cityFilter, initialWish]);

  const toggleVibe = (tag: string) => {
    setVibeTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 4)
    );
  };

  const applyAreaPreset = (label: string, city: string, lat: number, lng: number) => {
    setLocationText(`${label}, ${city}`);
    setCoords({ lat, lng });
    setPickedMatchLabel(`${label}, ${city}`);
  };

  const applyMatch = (m: PlaceMatch) => {
    setTitle(m.name);
    setLocationText(m.locationText);
    setCoords({ lat: m.lat, lng: m.lng });
    setPickedMatchLabel(m.locationText);
    setMatches([]);
  };

  const applyQuickRec = (spot: (typeof quickRecs)[number]) => {
    setTitle(spot.title);
    setCategory(spot.category);
    setBudget(spot.budget);
    setNote(spot.note);
    setVibeTags(spot.vibeTags);
    setLocationText(spot.locationText);
    setCoords({ lat: spot.lat, lng: spot.lng });
    setPickedMatchLabel(spot.locationText);
    setMatches([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (cleaned.length < 2) {
      setError('Tulis nama tempatnya minimal 2 huruf.');
      return;
    }
    setError('');

    let finalLoc = locationText.trim();
    let finalLat = coords.lat;
    let finalLng = coords.lng;
    let autoDetected = false;
    let detectedDistanceKm: number | null = null;

    // Auto-detect nearest matching place if user didn't enter an address!
    if (!finalLoc && !initialWish) {
      setResolvingSubmit(true);
      const best =
        matches[0] || (await resolveAutoLocation(cleaned, userLocation, cityFilter));
      setResolvingSubmit(false);
      if (best) {
        finalLoc = best.locationText;
        if (best.id !== 'fallback-area') {
          finalLat = best.lat;
          finalLng = best.lng;
          detectedDistanceKm = best.distanceKm;
        }
        autoDetected = true;
      }
    }

    onSubmit(
      {
        title: cleaned,
        category,
        budget,
        vibeTags,
        locationText: finalLoc,
        mapsUrl: mapsUrl.trim(),
        lat: finalLat,
        lng: finalLng,
        note: note.trim(),
        capsuleColor,
        autoDetected,
        detectedDistanceKm,
      },
      initialWish?.id
    );
  };

  return (
    <motion.div
      className="sheet-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="poster-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={initialWish ? 'Edit tempat impian' : 'Tambah wish baru'}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 24, opacity: 0, transition: { duration: 0.12 } }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">
              {initialWish ? 'PERBARUI CATATAN' : 'WISH BARU'}
            </p>
            <h2 className="sheet-heading">
              {initialWish ? 'Edit tempat impian' : 'Tulis tempat yang ingin dituju'}
            </h2>
          </div>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        {/* Active location bias banner so user knows nearest matches follow their city */}
        <button
          type="button"
          className="location-summary-card"
          onClick={onOpenLocation}
          style={{ marginBottom: 12, padding: '8px 12px' }}
        >
          <Navigation size={13} />
          <div style={{ flex: 1, textAlign: 'left', fontSize: '0.74rem' }}>
            {activeCity || userLocation ? (
              <>
                Auto-deteksi terdekat di{' '}
                <strong>{userLocation ? userLocation.label : activeCity}</strong>
                {userLocation && activeCity && !userLocation.label.includes(activeCity)
                  ? ` · ${activeCity}`
                  : ''}
              </>
            ) : (
              <>Atur lokasi agar tempat otomatis dicocokkan terdekat</>
            )}
          </div>
          <span className="muted-tag">{activeCity || userLocation ? 'UBAH' : 'SET'}</span>
        </button>

        <form onSubmit={handleSubmit} className="wish-form">
          <div className="stationery-card">
            <label className="section-label" htmlFor="wish-title-input" style={{ marginTop: 0 }}>
              Nama tempat
            </label>
            <input
              id="wish-title-input"
              className="minimal-input input-display"
              type="text"
              maxLength={60}
              placeholder={activeCity ? `Mis. Kopi di ${activeCity}...` : 'Mis. Kopi Toko Djawa'}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setPickedMatchLabel(null);
                if (error) setError('');
              }}
              autoFocus
            />
            {error && <p className="error-text">{error}</p>}

            {/* Live auto-detected nearest location suggestions */}
            {!initialWish && !locationText.trim() && (detecting || matches.length > 0) && (
              <div className="autodetect-box">
                <div className="autodetect-head">
                  {detecting ? (
                    <>
                      <Loader2 size={11} className="spin-icon" />
                      MENCARI LOKASI TERDEKAT...
                    </>
                  ) : (
                    <>
                      <MapPin size={11} />
                      {(() => {
                        const matchCity = matches[0] ? normalizeCity(matches[0].locationText) : null;
                        if (matchCity && (!activeCity || matchCity.toLowerCase() === activeCity.toLowerCase())) {
                          return `TERDETEKSI DI ${matchCity.toUpperCase()}`;
                        }
                        if (matchCity) {
                          return `HASIL DITEMUKAN · ${matchCity.toUpperCase()}`;
                        }
                        return `TERDETEKSI TERDEKAT ${activeCity ? `DI ${activeCity.toUpperCase()}` : ''}`;
                      })()}
                    </>
                  )}
                </div>

                {matches.length > 0 && (
                  <div className="autodetect-list">
                    {matches.map((m) => {
                      const d = formatDistance(m.distanceKm);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => applyMatch(m)}
                          className="autodetect-item"
                        >
                          <div style={{ minWidth: 0 }}>
                            <div className="autodetect-name">{m.name}</div>
                            <div className="autodetect-meta">
                              {m.locationText}
                              {d ? ` · ${d}` : ''}
                            </div>
                          </div>
                          <span className="autodetect-pick">PAKAI</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Quick nearby suggestions when title is still blank */}
            {!initialWish && title.trim().length < 2 && quickRecs.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.58rem',
                    fontWeight: 800,
                    color: '#4a545b',
                    marginBottom: 5,
                  }}
                >
                  REKOMENDASI TERDEKAT {activeCity ? `· ${activeCity.toUpperCase()}` : ''}
                </div>
                <div className="chip-grid">
                  {quickRecs.map((spot) => {
                    const d = formatDistance(spot.distanceKm);
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        className="soft-chip"
                        style={{ fontSize: '0.68rem', padding: '4px 9px' }}
                        onClick={() => applyQuickRec(spot)}
                      >
                        {spot.title}
                        {d ? ` · ${d}` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {pickedMatchLabel && (
              <div
                style={{
                  marginTop: 7,
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  color: '#1d6ee3',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <MapPin size={12} />
                Lokasi: {pickedMatchLabel}
              </div>
            )}

            <label className="section-label">Catatan singkat</label>
            <textarea
              className="minimal-textarea"
              maxLength={140}
              placeholder="Menu favorit, spot foto, atau waktu paling pas..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <label className="section-label">Kategori</label>
            <div className="chip-grid">
              {(Object.keys(CATEGORY_META) as CategoryKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`soft-chip ${category === key ? 'is-selected' : ''}`}
                  onClick={() => setCategory(key)}
                >
                  {CATEGORY_META[key].label}
                </button>
              ))}
            </div>

            <label className="section-label">Estimasi budget</label>
            <div className="chip-grid">
              {(Object.keys(BUDGET_META) as BudgetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`soft-chip ${budget === key ? 'is-selected' : ''}`}
                  onClick={() => setBudget(key)}
                >
                  {BUDGET_META[key].label}
                  <span className="chip-sub"> · {BUDGET_META[key].range}</span>
                </button>
              ))}
            </div>

            <label className="section-label">Warna kapsul</label>
            <div className="swatch-grid">
              {CAPSULE_COLOR_ORDER.map((colorKey) => {
                const p = CAPSULE_COLORS[colorKey];
                return (
                  <button
                    key={colorKey}
                    type="button"
                    className={`pearl-swatch ${capsuleColor === colorKey ? 'is-selected' : ''}`}
                    style={{
                      background: `radial-gradient(circle at 32% 28%, ${p.light} 0%, ${p.base} 60%, ${p.dark} 100%)`,
                    }}
                    onClick={() => setCapsuleColor(colorKey)}
                    aria-label={p.label}
                    title={p.label}
                  />
                );
              })}
            </div>

            <button
              type="button"
              className="collapse-toggle"
              onClick={() => setShowMore((v) => !v)}
            >
              <MapPin size={14} />
              <span>Atur alamat manual, link Maps, & suasana</span>
              {showMore ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>

            {showMore && (
              <div style={{ marginTop: 8 }}>
                <label className="section-label">Area / alamat (kosongkan untuk auto-deteksi)</label>
                <input
                  className="minimal-input"
                  type="text"
                  maxLength={60}
                  placeholder="Mis. Braga, Bandung"
                  value={locationText}
                  onChange={(e) => setLocationText(e.target.value)}
                />
                <div className="chip-grid" style={{ marginTop: 8 }}>
                  {AREA_PRESETS.slice(0, 6).map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      className="soft-chip"
                      style={{ fontSize: '0.7rem', padding: '4px 9px' }}
                      onClick={() => applyAreaPreset(area.label, area.city, area.lat, area.lng)}
                    >
                      {area.label}
                    </button>
                  ))}
                </div>

                <label className="section-label">Link Google Maps (opsional)</label>
                <input
                  className="minimal-input"
                  type="url"
                  placeholder="https://maps.google.com/..."
                  value={mapsUrl}
                  onChange={(e) => setMapsUrl(e.target.value)}
                />

                <label className="section-label">Suasana</label>
                <div className="chip-grid">
                  {VIBE_PRESETS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={`soft-chip ${vibeTags.includes(tag) ? 'is-selected' : ''}`}
                      onClick={() => toggleVibe(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="p-btn p-btn-cobalt"
            disabled={resolvingSubmit}
            style={{ width: '100%', height: 48, marginTop: 14 }}
          >
            {resolvingSubmit
              ? 'Mendeteksi lokasi terdekat...'
              : initialWish
                ? 'Simpan perubahan'
                : 'Lipat & masukkan ke mesin'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { LocateFixed, MapPin, Plus, Search, X } from 'lucide-react';
import { CATEGORY_META } from '../constants';
import { NearbySpot, UserLocation } from '../types';
import {
  AREA_PRESETS,
  AreaPreset,
  formatDistance,
  getNearbyRecommendations,
  reverseGeocode,
  searchLocationsOnline,
} from '../utils/geo';

interface LocationModalProps {
  currentLocation: UserLocation | null;
  cityFilter: string | null;
  existingTitles: Set<string>;
  onSelectLocation: (loc: UserLocation) => void;
  onQuickAddSpot: (spot: NearbySpot) => void;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  currentLocation,
  cityFilter,
  existingTitles,
  onSelectLocation,
  onQuickAddSpot,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AreaPreset[]>(AREA_PRESETS.slice(0, 8));
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const nearbySpots = useMemo(
    () => getNearbyRecommendations(currentLocation, existingTitles, cityFilter),
    [currentLocation, existingTitles, cityFilter]
  );

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearching(true);
    setStatusMsg('');
    const found = await searchLocationsOnline(query);
    setResults(found);
    setSearching(false);
    if (found.length === 0) {
      setStatusMsg('Area belum ditemukan. Coba nama kecamatan atau kota lain.');
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setStatusMsg('Browser ini tidak mendukung deteksi GPS. Pilih area di bawah ya.');
      return;
    }
    setLocating(true);
    setStatusMsg('Mendeteksi lokasimu...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const resolved = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        onSelectLocation(resolved);
        setLocating(false);
        setStatusMsg(`Lokasi diset ke ${resolved.label}.`);
      },
      () => {
        setLocating(false);
        setStatusMsg('Izin lokasi ditolak. Pilih atau cari area secara manual.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const applyPreset = (p: AreaPreset) => {
    onSelectLocation({
      label: p.label,
      area: p.city,
      lat: p.lat,
      lng: p.lng,
      source: p.id.startsWith('osm-') ? 'search' : 'preset',
      updatedAt: new Date().toISOString(),
    });
    setStatusMsg(`Lokasi diset ke ${p.label}.`);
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
        aria-label="Atur lokasi dan rekomendasi"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">LOKASI & REKOMENDASI</p>
            <h2 className="sheet-heading">Di mana posisimu sekarang?</h2>
          </div>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          className="p-btn p-btn-cobalt"
          onClick={handleUseGps}
          disabled={locating}
          style={{ width: '100%', height: 46 }}
        >
          <LocateFixed size={16} />
          {locating ? 'Mencari koordinat...' : 'Gunakan GPS saat ini'}
        </button>

        <form onSubmit={handleSearch} className="search-row">
          <div className="input-with-icon">
            <Search size={15} className="input-leading-icon" />
            <input
              type="text"
              className="minimal-input"
              placeholder="Cari area atau kota (mis. Lembang, Dago)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="p-btn p-btn-white" disabled={searching} style={{ height: 44 }}>
            {searching ? '...' : 'Cari'}
          </button>
        </form>

        {statusMsg && <p className="inline-note">{statusMsg}</p>}

        {currentLocation && (
          <div className="active-location-bar">
            <MapPin size={15} />
            <div style={{ flex: 1 }}>
              <strong>{currentLocation.label}</strong>
              {currentLocation.area && <span> · {currentLocation.area}</span>}
            </div>
            <span className="muted-tag">Aktif</span>
          </div>
        )}

        <p className="section-label">Pilih area cepat</p>
        <div className="chip-grid">
          {results.map((p) => {
            const selected = currentLocation?.label === p.label;
            return (
              <button
                key={p.id}
                type="button"
                className={`soft-chip ${selected ? 'is-selected' : ''}`}
                onClick={() => applyPreset(p)}
              >
                {p.label}
                {p.city && !selected && <span className="chip-sub"> · {p.city.split(',')[0]}</span>}
              </button>
            );
          })}
        </div>

        <div className="sheet-divider" />

        <p className="section-label">
          {currentLocation
            ? `Rekomendasi terdekat dari ${currentLocation.label}`
            : 'Inspirasi tempat untuk dimasukkan'}
        </p>

        <div className="nearby-list">
          {nearbySpots.map((spot) => {
            const distLabel = formatDistance(spot.distanceKm);
            return (
              <div key={spot.id} className="nearby-row">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="nearby-title">{spot.title}</div>
                  <div className="nearby-meta">
                    {CATEGORY_META[spot.category].label}
                    {distLabel ? ` · ${distLabel}` : ` · ${spot.locationText}`}
                  </div>
                </div>
                <button
                  type="button"
                  className="mini-add-btn"
                  onClick={() => onQuickAddSpot(spot)}
                >
                  <Plus size={14} />
                  Tambah
                </button>
              </div>
            );
          })}
          {nearbySpots.length === 0 && (
            <p className="inline-note">Semua rekomendasi area ini sudah ada di dalam mesin.</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

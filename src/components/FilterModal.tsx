import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, RotateCcw, X } from 'lucide-react';
import { BUDGET_META, CATEGORY_META, DISTANCE_OPTIONS } from '../constants';
import { BudgetKey, CategoryKey, FilterState, UserLocation } from '../types';
import { CITY_FILTER_OPTIONS } from '../utils/geo';

interface FilterModalProps {
  filter: FilterState;
  userLocation: UserLocation | null;
  eligibleCount: number;
  totalActiveCount: number;
  onChange: (next: FilterState) => void;
  onOpenLocation: () => void;
  onReset: () => void;
  onClose: () => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  filter,
  userLocation,
  eligibleCount,
  totalActiveCount,
  onChange,
  onOpenLocation,
  onReset,
  onClose,
}) => {
  const toggleCategory = (key: CategoryKey) => {
    const categories = filter.categories.includes(key)
      ? filter.categories.filter((c) => c !== key)
      : [...filter.categories, key];
    onChange({ ...filter, categories });
  };

  const toggleBudget = (key: BudgetKey) => {
    const budgets = filter.budgets.includes(key)
      ? filter.budgets.filter((b) => b !== key)
      : [...filter.budgets, key];
    onChange({ ...filter, budgets });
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
        aria-label="Filter pilihan tempat"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">FILTER</p>
            <h2 className="sheet-heading">Sesuaikan pilihan</h2>
          </div>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <p className={`filter-summary ${eligibleCount === 0 ? 'is-empty' : ''}`}>
          {eligibleCount > 0
            ? `${eligibleCount} dari ${totalActiveCount} tempat siap dipilih`
            : 'Tidak ada tempat yang cocok dengan filter ini'}
        </p>

        {/* City Filter (e.g. Bandung!) */}
        <p className="section-label">Filter kota</p>
        <div className="chip-grid">
          <button
            type="button"
            className={`soft-chip ${filter.cityFilter === null ? 'is-selected' : ''}`}
            onClick={() => onChange({ ...filter, cityFilter: null })}
          >
            Semua kota
          </button>
          {CITY_FILTER_OPTIONS.map((city) => (
            <button
              key={city}
              type="button"
              className={`soft-chip ${filter.cityFilter === city ? 'is-selected' : ''}`}
              onClick={() =>
                onChange({
                  ...filter,
                  cityFilter: filter.cityFilter === city ? null : city,
                })
              }
            >
              {city}
            </button>
          ))}
        </div>

        <div className="section-row">
          <p className="section-label" style={{ margin: 0 }}>
            Jarak dari lokasimu
          </p>
          <button type="button" className="text-link-btn" onClick={onOpenLocation}>
            <MapPin size={13} />
            {userLocation ? userLocation.label : 'Atur lokasi'}
          </button>
        </div>

        <div className="chip-grid" style={{ marginTop: 8 }}>
          {DISTANCE_OPTIONS.map((opt) => (
            <button
              key={opt.label}
              type="button"
              className={`soft-chip ${filter.maxDistanceKm === opt.value ? 'is-selected' : ''}`}
              disabled={opt.value !== null && !userLocation}
              onClick={() => onChange({ ...filter, maxDistanceKm: opt.value })}
              style={{ opacity: opt.value !== null && !userLocation ? 0.45 : 1 }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {!userLocation && (
          <p className="inline-note">
            Atur lokasi dulu agar filter radius & deteksi tempat terdekat makin akurat.
          </p>
        )}

        <p className="section-label">Kategori</p>
        <div className="chip-grid">
          {(Object.keys(CATEGORY_META) as CategoryKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`soft-chip ${filter.categories.includes(key) ? 'is-selected' : ''}`}
              onClick={() => toggleCategory(key)}
            >
              {CATEGORY_META[key].label}
            </button>
          ))}
        </div>

        <p className="section-label">Budget</p>
        <div className="chip-grid">
          {(Object.keys(BUDGET_META) as BudgetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`soft-chip ${filter.budgets.includes(key) ? 'is-selected' : ''}`}
              onClick={() => toggleBudget(key)}
            >
              {BUDGET_META[key].label}
              <span className="chip-sub"> · {BUDGET_META[key].range}</span>
            </button>
          ))}
        </div>

        <div className="switch-stack">
          <div className="switch-row">
            <div>
              <div className="switch-title">Hanya yang belum dikunjungi</div>
              <div className="switch-desc">Sembunyikan tempat dari riwayat</div>
            </div>
            <button
              type="button"
              className={`minimal-toggle ${filter.onlyUnvisited ? 'is-on' : ''}`}
              onClick={() => onChange({ ...filter, onlyUnvisited: !filter.onlyUnvisited })}
              aria-label="Hanya belum dikunjungi"
            >
              <span className="minimal-toggle-thumb" />
            </button>
          </div>

          <div className="switch-row">
            <div>
              <div className="switch-title">Hindari hasil terakhir</div>
              <div className="switch-desc">Biar pilihan berikutnya selalu berbeda</div>
            </div>
            <button
              type="button"
              className={`minimal-toggle ${filter.excludeLastPicked ? 'is-on' : ''}`}
              onClick={() => onChange({ ...filter, excludeLastPicked: !filter.excludeLastPicked })}
              aria-label="Hindari hasil terakhir"
            >
              <span className="minimal-toggle-thumb" />
            </button>
          </div>
        </div>

        <div className="sheet-footer-actions">
          <button type="button" className="p-btn p-btn-white" onClick={onReset} style={{ height: 46 }}>
            <RotateCcw size={14} />
            Reset
          </button>
          <button type="button" className="p-btn p-btn-cobalt" onClick={onClose} style={{ height: 46, flex: 1 }}>
            Terapkan
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

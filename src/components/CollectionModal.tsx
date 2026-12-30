import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Edit3, MapPin, RotateCcw, Search, Star, Trash2, X } from 'lucide-react';
import { BUDGET_META, CATEGORY_META } from '../constants';
import { PlaceWish, UserLocation } from '../types';
import { buildDirectionsUrl, formatDistance, getWishDistanceKm } from '../utils/geo';
import { CapsuleOrb } from './CapsuleOrb';

interface CollectionModalProps {
  initialTab: 'active' | 'visited';
  wishes: PlaceWish[];
  userLocation: UserLocation | null;
  cityFilter: string | null;
  onClose: () => void;
  onEdit: (wish: PlaceWish) => void;
  onDelete: (wish: PlaceWish) => void;
  onMarkVisited: (wish: PlaceWish) => void;
  onRestoreToMachine: (wish: PlaceWish) => void;
  onRateVisited: (wishId: string, rating: number) => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  initialTab,
  wishes,
  userLocation,
  cityFilter,
  onClose,
  onEdit,
  onDelete,
  onMarkVisited,
  onRestoreToMachine,
  onRateVisited,
}) => {
  const [tab, setTab] = useState<'active' | 'visited'>(initialTab);
  const [query, setQuery] = useState('');

  const activeList = useMemo(() => wishes.filter((w) => w.status === 'active'), [wishes]);
  const visitedList = useMemo(() => wishes.filter((w) => w.status === 'visited'), [wishes]);

  const displayed = useMemo(() => {
    const base = tab === 'active' ? activeList : visitedList;
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? base
      : base.filter(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.locationText.toLowerCase().includes(q) ||
            w.note.toLowerCase().includes(q)
        );
    // Automatically sort nearest first when user location is configured!
    if (!userLocation) return filtered;
    return [...filtered].sort((a, b) => {
      const da = getWishDistanceKm(a, userLocation);
      const db = getWishDistanceKm(b, userLocation);
      if (da === null && db === null) return 0;
      if (da === null) return 1;
      if (db === null) return -1;
      return da - db;
    });
  }, [tab, activeList, visitedList, query, userLocation]);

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
        aria-label={tab === 'active' ? 'Daftar wishlist' : 'Sudah dikunjungi'}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">KOLEKSI</p>
            <h2 className="sheet-heading">
              {tab === 'active' ? 'Daftar wishlist' : 'Sudah dikunjungi'}
            </h2>
          </div>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <div className="segmented-tabs">
          <button
            type="button"
            className={`segmented-tab ${tab === 'active' ? 'is-active' : ''}`}
            onClick={() => setTab('active')}
          >
            Dalam mesin ({activeList.length})
          </button>
          <button
            type="button"
            className={`segmented-tab ${tab === 'visited' ? 'is-active' : ''}`}
            onClick={() => setTab('visited')}
          >
            Riwayat ({visitedList.length})
          </button>
        </div>

        <div className="input-with-icon" style={{ marginTop: 12, marginBottom: 12 }}>
          <Search size={15} className="input-leading-icon" />
          <input
            type="text"
            className="minimal-input"
            placeholder="Cari tempat atau area"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {displayed.length === 0 ? (
          <p className="empty-copy">
            {tab === 'active'
              ? 'Belum ada tempat yang cocok. Tambahkan wishlist baru.'
              : 'Belum ada tempat yang ditandai sudah dikunjungi.'}
          </p>
        ) : (
          <div className="collection-list">
            {displayed.map((wish) => {
              const dist = formatDistance(getWishDistanceKm(wish, userLocation));
              return (
                <div key={wish.id} className="collection-row">
                  <CapsuleOrb color={wish.capsuleColor} size={36} hasPaper={tab === 'active'} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="collection-title">{wish.title}</div>
                    <div className="collection-meta">
                      {CATEGORY_META[wish.category].label} · {BUDGET_META[wish.budget].label}
                      {dist ? ` · ${dist}` : wish.locationText ? ` · ${wish.locationText}` : ''}
                    </div>
                    {tab === 'visited' && (
                      <div className="rating-row">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            className="star-btn"
                            onClick={() => onRateVisited(wish.id, star)}
                            aria-label={`Nilai ${star} bintang`}
                          >
                            <Star
                              size={14}
                              fill={(wish.rating ?? 0) >= star ? '#f16c49' : 'none'}
                              color={(wish.rating ?? 0) >= star ? '#f16c49' : '#9ca5ad'}
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="row-actions">
                    <a
                      href={buildDirectionsUrl(wish, userLocation, cityFilter)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="row-icon-btn"
                      aria-label="Cari di Google Maps"
                    >
                      <MapPin size={14} />
                    </a>
                    {tab === 'active' ? (
                      <>
                        <button
                          type="button"
                          className="row-icon-btn"
                          onClick={() => onMarkVisited(wish)}
                          aria-label="Tandai sudah dikunjungi"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          className="row-icon-btn"
                          onClick={() => onEdit(wish)}
                          aria-label="Edit"
                        >
                          <Edit3 size={14} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="row-icon-btn"
                        onClick={() => onRestoreToMachine(wish)}
                        aria-label="Masukkan lagi"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="row-icon-btn is-danger"
                      onClick={() => onDelete(wish)}
                      aria-label="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

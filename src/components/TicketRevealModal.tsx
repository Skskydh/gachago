import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toPng } from 'html-to-image';
import { Check, Download, MapPin, Navigation, RefreshCw, X } from 'lucide-react';
import { BUDGET_META, CATEGORY_META } from '../constants';
import { PlaceWish, UserLocation } from '../types';
import {
  buildDirectionsUrl,
  formatDistance,
  getWishDistanceKm,
  normalizeCity,
} from '../utils/geo';
import { playTicketReveal, triggerHaptic } from '../utils/sound';
import { CapsuleOrb } from './CapsuleOrb';

interface TicketRevealModalProps {
  wish: PlaceWish;
  userLocation: UserLocation | null;
  cityFilter: string | null;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onClose: () => void;
  onSpinAgain: () => void;
  onMarkVisited: (wish: PlaceWish) => void;
  onGas: (wish: PlaceWish) => void;
  onToast: (msg: string) => void;
}

export const TicketRevealModal: React.FC<TicketRevealModalProps> = ({
  wish,
  userLocation,
  cityFilter,
  soundEnabled,
  reducedMotion,
  onClose,
  onSpinAgain,
  onMarkVisited,
  onGas,
  onToast,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [saving, setSaving] = useState(false);

  const cat = CATEGORY_META[wish.category];
  const budget = BUDGET_META[wish.budget];
  const distanceLabel = formatDistance(getWishDistanceKm(wish, userLocation));
  const mapsHref = buildDirectionsUrl(wish, userLocation, cityFilter);
  const shortCity =
    cityFilter ||
    normalizeCity(`${wish.title} ${wish.locationText}`) ||
    (userLocation ? normalizeCity(`${userLocation.label} ${userLocation.area || ''}`) : null);

  const mapsButtonLabel = shortCity ? `CARI DI ${shortCity.toUpperCase()}` : 'BUKA MAPS';

  useEffect(() => {
    playTicketReveal(soundEnabled);
    triggerHaptic([14, 32, 18]);
  }, [soundEnabled]);

  const handleOpenMaps = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const opened = window.open(mapsHref, '_blank');
    if (opened) {
      opened.opener = null;
    } else {
      window.location.assign(mapsHref);
    }
    window.setTimeout(() => onGas(wish), 80);
  };

  const handleDownloadPng = async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#f4f6f5',
      });
      const link = document.createElement('a');
      link.download = `gachago-${String(wish.serialNo).padStart(2, '0')}.png`;
      link.href = dataUrl;
      link.click();
      onToast('Tiket tersimpan PNG.');
    } catch {
      onToast('Gagal menyimpan gambar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="sheet-backdrop is-centered"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ zIndex: 70, flexDirection: 'column', gap: 12, overflowY: 'auto' }}
    >
      <button
        type="button"
        className="icon-square-btn reveal-close-btn"
        onClick={onClose}
        aria-label="Tutup"
      >
        <X size={18} />
      </button>

      <motion.div
        className="reveal-card-shell"
        role="dialog"
        aria-modal="true"
        aria-label={`Destinasi terpilih: ${wish.title}`}
        onClick={(e) => e.stopPropagation()}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.55, y: 50, rotateZ: -6 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateZ: -0.8 }}
        exit={{ opacity: 0, scale: 0.88, y: 24 }}
        transition={{ type: 'spring', stiffness: 270, damping: 20 }}
      >
        <div ref={cardRef} className="poster-claim-ticket">
          <div className="claim-top-bar">
            <span className="claim-stamp">DESTINASI · SELECTED</span>
            <span className="claim-serial">NO.{String(wish.serialNo).padStart(3, '0')}</span>
          </div>

          <div className="claim-body">
            <div style={{ display: 'inline-flex', justifyContent: 'center' }}>
              <CapsuleOrb color={wish.capsuleColor} size={56} hasPaper />
            </div>

            <h2 className="claim-title">{wish.title}</h2>

            {(wish.locationText || distanceLabel) && (
              <div className="claim-loc">
                <MapPin size={13} />
                <span>
                  {wish.locationText || 'Lokasi terpilih'}
                  {distanceLabel ? ` · ${distanceLabel}` : ''}
                </span>
              </div>
            )}

            {wish.note && <p className="claim-note">{wish.note}</p>}

            {wish.vibeTags.length > 0 && (
              <div className="claim-tags">
                {wish.vibeTags.map((tag) => (
                  <span key={tag} className="claim-tag">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="claim-meta-grid">
            <div>
              <span className="claim-meta-label">KATEGORI</span>
              <span className="claim-meta-val">{cat.label}</span>
            </div>
            <div>
              <span className="claim-meta-label">BUDGET</span>
              <span className="claim-meta-val">
                {budget.label} · {budget.range}
              </span>
            </div>
          </div>

          <div className="claim-barcode-row">
            <div className="footer-barcode" style={{ height: 18, maxWidth: 165 }} />
            <span className="claim-wm">GACHAGO · mooonveil_</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="reveal-actions"
      >
        <button
          type="button"
          onClick={handleOpenMaps}
          className="p-btn p-btn-cobalt"
          style={{ gridColumn: '1 / -1', height: 46 }}
          aria-label={`Buka Google Maps untuk mencari ${wish.title}`}
        >
          <Navigation size={15} />
          {mapsButtonLabel}
        </button>

        <button type="button" className="p-btn p-btn-cyan" onClick={() => onMarkVisited(wish)}>
          <Check size={15} />
          VISITED
        </button>

        <button
          type="button"
          className="p-btn p-btn-white"
          onClick={handleDownloadPng}
          disabled={saving}
        >
          <Download size={15} />
          {saving ? 'SAVING' : 'SAVE PNG'}
        </button>

        <button
          type="button"
          className="p-btn p-btn-coral"
          onClick={onSpinAgain}
          style={{ gridColumn: '1 / -1', height: 42 }}
        >
          <RefreshCw size={14} />
          SPIN AGAIN
        </button>
      </motion.div>
    </motion.div>
  );
};

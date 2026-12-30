import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Download, MapPin, RefreshCw, Upload, X } from 'lucide-react';
import { AppSettings, UserLocation } from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  userLocation: UserLocation | null;
  onChange: (next: AppSettings) => void;
  onOpenLocation: () => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => void;
  onResetSeeds: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  userLocation,
  onChange,
  onOpenLocation,
  onExportBackup,
  onImportBackup,
  onResetSeeds,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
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
        aria-label="Preferensi aplikasi"
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 32, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <div>
            <p className="sheet-eyebrow">PENGATURAN</p>
            <h2 className="sheet-heading">Preferensi aplikasi</h2>
          </div>
          <button type="button" className="icon-square-btn" onClick={onClose} aria-label="Tutup">
            <X size={18} />
          </button>
        </div>

        <button type="button" className="location-summary-card" onClick={onOpenLocation}>
          <MapPin size={16} />
          <div style={{ flex: 1, textAlign: 'left' }}>
            <div className="switch-title">
              {userLocation ? userLocation.label : 'Lokasi belum diatur'}
            </div>
            <div className="switch-desc">
              {userLocation?.area || 'Ketuk untuk memilih area atau GPS'}
            </div>
          </div>
          <span className="muted-tag">Ubah</span>
        </button>

        <div className="switch-stack">
          <div className="switch-row">
            <div>
              <div className="switch-title">Efek suara</div>
              <div className="switch-desc">Suara lembut saat melipat surat dan mengambil kapsul</div>
            </div>
            <button
              type="button"
              className={`minimal-toggle ${settings.soundEnabled ? 'is-on' : ''}`}
              onClick={() => onChange({ ...settings, soundEnabled: !settings.soundEnabled })}
              aria-label="Efek suara"
            >
              <span className="minimal-toggle-thumb" />
            </button>
          </div>

          <div className="switch-row">
            <div>
              <div className="switch-title">Kurangi animasi</div>
              <div className="switch-desc">Gerakan lebih ringkas dan cepat</div>
            </div>
            <button
              type="button"
              className={`minimal-toggle ${settings.reducedMotion ? 'is-on' : ''}`}
              onClick={() => onChange({ ...settings, reducedMotion: !settings.reducedMotion })}
              aria-label="Kurangi animasi"
            >
              <span className="minimal-toggle-thumb" />
            </button>
          </div>
        </div>

        <p className="section-label" style={{ marginTop: 20 }}>
          Cadangan data
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button type="button" className="p-btn p-btn-white" onClick={onExportBackup} style={{ height: 42 }}>
            <Download size={14} />
            Ekspor JSON
          </button>
          <button type="button" className="p-btn p-btn-white" onClick={() => fileRef.current?.click()} style={{ height: 42 }}>
            <Upload size={14} />
            Impor JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFile}
            style={{ display: 'none' }}
          />
        </div>

        <button
          type="button"
          className="p-btn p-btn-cyan"
          onClick={onResetSeeds}
          style={{ width: '100%', height: 42, marginTop: 10 }}
        >
          <RefreshCw size={14} />
          Muat ulang 6 contoh tempat
        </button>
      </motion.div>
    </motion.div>
  );
};

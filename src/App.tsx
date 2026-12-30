import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  List,
  MapPin,
  Plus,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CATEGORY_META,
  DEFAULT_FILTER,
  SEED_WISHES,
} from './constants';
import {
  AppSettings,
  FilterState,
  NearbySpot,
  PlaceWish,
  TicketRecord,
  UserLocation,
} from './types';
import {
  createBackupJson,
  loadHistory,
  loadNextSerial,
  loadSettings,
  loadUserLocation,
  loadWishes,
  parseBackupJson,
  saveHistory,
  saveNextSerial,
  saveSettings,
  saveUserLocation,
  saveWishes,
} from './utils/storage';
import { formatDistance, getWishDistanceKm, matchesCityFilter } from './utils/geo';
import { playChuteDrop, playTap, triggerHaptic } from './utils/sound';
import { PosterBackground } from './components/PosterBackground';
import { CyanGachaMachine, MachinePhase } from './components/CyanGachaMachine';
import { PaperWrapOverlay } from './components/PaperWrapOverlay';
import { AddWishModal, WishFormDraft } from './components/AddWishModal';
import { TicketRevealModal } from './components/TicketRevealModal';
import { FilterModal } from './components/FilterModal';
import { CollectionModal } from './components/CollectionModal';
import { LocationModal } from './components/LocationModal';
import { SettingsModal } from './components/SettingsModal';

type ModalType = null | 'add' | 'edit' | 'filter' | 'collection' | 'visited' | 'location' | 'settings';

export default function App() {
  const [wishes, setWishes] = useState<PlaceWish[]>(() => loadWishes());
  const [history, setHistory] = useState<TicketRecord[]>(() => loadHistory());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [userLocation, setUserLocation] = useState<UserLocation | null>(() => loadUserLocation());
  const [nextSerial, setNextSerial] = useState<number>(() => loadNextSerial(loadWishes()));
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER);
  const [lastPickedId, setLastPickedId] = useState<string | null>(null);

  const [modal, setModal] = useState<ModalType>(null);
  const [editingWish, setEditingWish] = useState<PlaceWish | null>(null);

  const [phase, setPhase] = useState<MachinePhase>('idle');
  const [winningWish, setWinningWish] = useState<PlaceWish | null>(null);
  const [showTicket, setShowTicket] = useState(false);
  const [wrappingWish, setWrappingWish] = useState<PlaceWish | null>(null);
  const [newlyDroppedId, setNewlyDroppedId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ text: string; undoWish?: PlaceWish } | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => saveWishes(wishes), [wishes]);
  useEffect(() => saveHistory(history), [history]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveUserLocation(userLocation), [userLocation]);
  useEffect(() => saveNextSerial(nextSerial), [nextSerial]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showTicket) {
          setShowTicket(false);
          setPhase('idle');
        } else if (modal) {
          setModal(null);
          setEditingWish(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, showTicket]);

  const showToast = useCallback((text: string, undoWish?: PlaceWish) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ text, undoWish });
    toastTimerRef.current = window.setTimeout(() => setToast(null), undoWish ? 4800 : 2500);
  }, []);

  const activeWishes = useMemo(() => wishes.filter((w) => w.status === 'active'), [wishes]);
  const existingTitles = useMemo(
    () => new Set(wishes.map((w) => w.title.toLowerCase())),
    [wishes]
  );

  const eligibleWishes = useMemo(() => {
    const pool = filter.onlyUnvisited ? activeWishes : wishes;
    const matched = pool.filter((w) => {
      if (filter.categories.length > 0 && !filter.categories.includes(w.category)) return false;
      if (filter.budgets.length > 0 && !filter.budgets.includes(w.budget)) return false;
      if (filter.cityFilter) {
        if (!matchesCityFilter(`${w.title} ${w.locationText}`, filter.cityFilter)) return false;
      }
      if (filter.maxDistanceKm !== null && userLocation) {
        const d = getWishDistanceKm(w, userLocation);
        if (d === null || d > filter.maxDistanceKm) return false;
      }
      return true;
    });
    if (filter.excludeLastPicked && lastPickedId && matched.length > 1) {
      return matched.filter((w) => w.id !== lastPickedId);
    }
    return matched;
  }, [wishes, activeWishes, filter, lastPickedId, userLocation]);

  const eligibleIds = useMemo(
    () => new Set(eligibleWishes.map((w) => w.id)),
    [eligibleWishes]
  );

  const activeFilterCount =
    filter.categories.length +
    filter.budgets.length +
    (filter.cityFilter ? 1 : 0) +
    (filter.maxDistanceKm !== null ? 1 : 0) +
    (!filter.onlyUnvisited ? 1 : 0);

  const handleSubmitWish = (draft: WishFormDraft, editId?: string) => {
    const { autoDetected, detectedDistanceKm, ...cleanDraft } = draft;
    if (editId) {
      setWishes((prev) => prev.map((w) => (w.id === editId ? { ...w, ...cleanDraft } : w)));
      setModal(null);
      setEditingWish(null);
      showToast('Catatan diperbarui.');
      return;
    }

    const newWish: PlaceWish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...cleanDraft,
      serialNo: nextSerial,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastPickedAt: null,
      visitedAt: null,
      rating: null,
    };

    setNextSerial((n) => n + 1);
    setModal(null);
    if (autoDetected && cleanDraft.locationText) {
      const dist = formatDistance(detectedDistanceKm ?? null);
      showToast(`Auto: ${cleanDraft.locationText}${dist ? ` (${dist})` : ''}`);
    }
    window.setTimeout(() => setWrappingWish(newWish), 150);
  };

  const handleQuickAddSpot = (spot: NearbySpot) => {
    const newWish: PlaceWish = {
      id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: spot.title,
      category: spot.category,
      budget: spot.budget,
      vibeTags: spot.vibeTags,
      locationText: spot.locationText,
      mapsUrl: '',
      lat: spot.lat,
      lng: spot.lng,
      note: spot.note,
      capsuleColor: CATEGORY_META[spot.category].capsuleColor,
      serialNo: nextSerial,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastPickedAt: null,
      visitedAt: null,
      rating: null,
    };
    setNextSerial((n) => n + 1);
    setModal(null);
    window.setTimeout(() => setWrappingWish(newWish), 150);
  };

  const handleWrapComplete = useCallback(() => {
    if (!wrappingWish) return;
    const finished = wrappingWish;
    setWrappingWish(null);
    setNewlyDroppedId(finished.id);
    setWishes((prev) => [...prev, finished]);
    window.setTimeout(() => setNewlyDroppedId(null), 1500);
    showToast(`${finished.title} DROPPED!`);
  }, [wrappingWish, showToast]);

  const triggerSpin = useCallback(() => {
    if (phase !== 'idle') return;
    if (eligibleWishes.length === 0) {
      showToast('No matching balls. Adjust filter.');
      setModal('filter');
      return;
    }

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    const winner = eligibleWishes[Math.floor(Math.random() * eligibleWishes.length)];
    setWinningWish(winner);
    setShowTicket(false);
    triggerHaptic(12);

    if (settings.reducedMotion) {
      setLastPickedId(winner.id);
      setWishes((prev) =>
        prev.map((w) =>
          w.id === winner.id ? { ...w, lastPickedAt: new Date().toISOString() } : w
        )
      );
      setPhase('dropped');
      setShowTicket(true);
      return;
    }

    setPhase('coin');
    timersRef.current.push(window.setTimeout(() => setPhase('spinning'), 380));
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('dropped');
        playChuteDrop(settings.soundEnabled);
        triggerHaptic([12, 28, 12]);
      }, 1580)
    );
    timersRef.current.push(
      window.setTimeout(() => {
        setLastPickedId(winner.id);
        setWishes((prev) =>
          prev.map((w) =>
            w.id === winner.id ? { ...w, lastPickedAt: new Date().toISOString() } : w
          )
        );
        setHistory((prev) => [
          {
            id: `tkt-${Date.now()}`,
            wishId: winner.id,
            title: winner.title,
            category: winner.category,
            budget: winner.budget,
            capsuleColor: winner.capsuleColor,
            serialNo: winner.serialNo,
            pickedAt: new Date().toISOString(),
            action: 'picked',
          },
          ...prev,
        ]);
        setShowTicket(true);
      }, 2280)
    );
  }, [phase, eligibleWishes, settings, showToast]);

  const handleOpenDropped = () => {
    if (winningWish) {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      setShowTicket(true);
    }
  };

  const handleSpinAgain = () => {
    setShowTicket(false);
    setPhase('idle');
    window.setTimeout(() => triggerSpin(), 120);
  };

  const handleMarkVisited = (wish: PlaceWish) => {
    setWishes((prev) =>
      prev.map((w) =>
        w.id === wish.id ? { ...w, status: 'visited', visitedAt: new Date().toISOString() } : w
      )
    );
    if (winningWish?.id === wish.id && showTicket) {
      setShowTicket(false);
      setPhase('idle');
    }
    showToast(`${wish.title} SAVED TO HISTORY`);
  };

  const handleGas = (wish: PlaceWish) => {
    setHistory((prev) => [
      {
        id: `tkt-${Date.now()}`,
        wishId: wish.id,
        title: wish.title,
        category: wish.category,
        budget: wish.budget,
        capsuleColor: wish.capsuleColor,
        serialNo: wish.serialNo,
        pickedAt: new Date().toISOString(),
        action: 'gas',
      },
      ...prev,
    ]);
  };

  const handleRestoreToMachine = (wish: PlaceWish) => {
    setWishes((prev) =>
      prev.map((w) => (w.id === wish.id ? { ...w, status: 'active', visitedAt: null } : w))
    );
    setNewlyDroppedId(wish.id);
    window.setTimeout(() => setNewlyDroppedId(null), 1400);
    showToast(`${wish.title} RETURNED!`);
  };

  const handleDeleteWish = (wish: PlaceWish) => {
    setWishes((prev) => prev.filter((w) => w.id !== wish.id));
    showToast(`${wish.title} REMOVED`, wish);
  };

  const handleUndoDelete = () => {
    if (!toast?.undoWish) return;
    setWishes((prev) => [...prev, toast.undoWish!]);
    setToast(null);
  };

  const handleRateVisited = (wishId: string, rating: number) => {
    setWishes((prev) => prev.map((w) => (w.id === wishId ? { ...w, rating } : w)));
  };

  const handleExportBackup = () => {
    const json = createBackupJson(wishes, history, settings, userLocation, nextSerial);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gachago-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('BACKUP EXPORTED');
  };

  const handleImportBackup = (rawJson: string) => {
    const parsed = parseBackupJson(rawJson);
    if (!parsed) {
      showToast('INVALID JSON FILE');
      return;
    }
    setWishes(parsed.wishes);
    setHistory(parsed.history);
    setSettings(parsed.settings);
    if (parsed.userLocation) setUserLocation(parsed.userLocation);
    setNextSerial(parsed.nextSerial);
    setModal(null);
    showToast(`IMPORTED ${parsed.wishes.length} SPOTS`);
  };

  const handleResetSeeds = () => {
    setWishes(SEED_WISHES);
    setNextSerial(SEED_WISHES.length + 1);
    setFilter(DEFAULT_FILTER);
    setLastPickedId(null);
    setModal(null);
    showToast('6 STARTER SPOTS LOADED');
  };

  return (
    <MotionConfig reducedMotion={settings.reducedMotion ? 'always' : 'user'}>
      <div className="poster-stage">
        <PosterBackground />

        {/* Graphic Poster Masthead Header */}
        <header className="poster-header">
          <div className="poster-title-row">
            <h1 className="poster-masthead">GACHAGO</h1>
            <div className="poster-header-icons">
              <button
                type="button"
                className="poster-loc-trigger"
                onClick={() => {
                  playTap(settings.soundEnabled);
                  setModal('location');
                }}
              >
                <MapPin size={12} />
                <span>{userLocation ? userLocation.label : 'SET LOKASI'}</span>
              </button>
              <button
                type="button"
                className="poster-icon-btn"
                onClick={() => {
                  setSettings((s) => ({ ...s, soundEnabled: !s.soundEnabled }));
                  playTap(!settings.soundEnabled);
                }}
                aria-label="Toggle sound"
              >
                {settings.soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>
              <button
                type="button"
                className="poster-icon-btn"
                onClick={() => {
                  playTap(settings.soundEnabled);
                  setModal('settings');
                }}
                aria-label="Pengaturan"
              >
                <Settings size={15} />
              </button>
            </div>
          </div>

          <div className="poster-sub-strip">
            <span>WISHLIST SUPPLY STATION</span>
            <span>BY mooonveil_ · {eligibleWishes.length}/{activeWishes.length}</span>
          </div>
        </header>

        {/* Centerpiece Sky-Cyan Vector Gachapon Machine */}
        <main className="machine-hero-zone">
          <CyanGachaMachine
            wishes={wishes}
            eligibleIds={eligibleIds}
            phase={phase}
            winningWish={winningWish}
            soundEnabled={settings.soundEnabled}
            reducedMotion={settings.reducedMotion}
            newlyDroppedId={newlyDroppedId}
            onTriggerSpin={triggerSpin}
            onOpenDropped={handleOpenDropped}
          />
        </main>

        {/* Poster Controls + Graphic Footer Rail */}
        <footer className="poster-bottom-wrap">
          <div className="poster-action-bar">
            <button
              type="button"
              className="p-btn p-btn-white p-btn-icon"
              onClick={() => {
                playTap(settings.soundEnabled);
                setModal('collection');
              }}
              aria-label="Daftar wishlist"
            >
              <List size={18} />
            </button>

            <button
              type="button"
              className="p-btn p-btn-white p-btn-icon"
              onClick={() => {
                playTap(settings.soundEnabled);
                setModal('filter');
              }}
              aria-label="Filter"
            >
              <SlidersHorizontal size={17} />
              {activeFilterCount > 0 && <span className="p-filter-dot" />}
            </button>

            <button
              type="button"
              className="p-btn p-btn-cyan"
              onClick={() => {
                playTap(settings.soundEnabled);
                setEditingWish(null);
                setModal('add');
              }}
              disabled={phase !== 'idle' || Boolean(wrappingWish)}
              style={{ flex: 1 }}
            >
              <Plus size={16} />
              ADD WISH
            </button>

            <button
              type="button"
              className="p-btn p-btn-cobalt"
              onClick={triggerSpin}
              disabled={phase !== 'idle' || Boolean(wrappingWish)}
              style={{ flex: 1.12 }}
            >
              <Sparkles size={15} />
              {phase === 'idle' ? 'SPIN!' : phase === 'dropped' ? 'OPEN!' : 'MIXING'}
            </button>
          </div>

          <div className="poster-footer-rail" aria-hidden="true">
            <div className="footer-black-stamp">
              <span>GACHA</span>
              <span>GO!</span>
              <small>@mooonveil_</small>
            </div>
            <div className="footer-center-meta">
              <div className="footer-barcode" />
              <div className="footer-mini-badges">
                <span>MAP</span>
                <span>WISH</span>
                <span>DROP</span>
                <span>mooonveil_</span>
              </div>
            </div>
            <div className="footer-serial-box">
              <span className="footer-serial-num">
                {String(activeWishes.length).padStart(3, '0')}
              </span>
              <span className="footer-serial-lbl">BALLS</span>
            </div>
          </div>
        </footer>

        {/* Modals & Overlays */}
        <AnimatePresence>
          {wrappingWish && (
            <PaperWrapOverlay
              wish={wrappingWish}
              soundEnabled={settings.soundEnabled}
              reducedMotion={settings.reducedMotion}
              onComplete={handleWrapComplete}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showTicket && winningWish && (
            <TicketRevealModal
              wish={winningWish}
              userLocation={userLocation}
              cityFilter={filter.cityFilter}
              soundEnabled={settings.soundEnabled}
              reducedMotion={settings.reducedMotion}
              onClose={() => {
                setShowTicket(false);
                setPhase('idle');
              }}
              onSpinAgain={handleSpinAgain}
              onMarkVisited={handleMarkVisited}
              onGas={handleGas}
              onToast={(msg) => showToast(msg)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {(modal === 'add' || modal === 'edit') && (
            <AddWishModal
              initialWish={modal === 'edit' ? editingWish : null}
              userLocation={userLocation}
              cityFilter={filter.cityFilter}
              existingTitles={existingTitles}
              onClose={() => {
                setModal(null);
                setEditingWish(null);
              }}
              onOpenLocation={() => setModal('location')}
              onSubmit={handleSubmitWish}
            />
          )}

          {modal === 'location' && (
            <LocationModal
              currentLocation={userLocation}
              cityFilter={filter.cityFilter}
              existingTitles={existingTitles}
              onSelectLocation={(loc) => setUserLocation(loc)}
              onQuickAddSpot={handleQuickAddSpot}
              onClose={() => setModal(null)}
            />
          )}

          {modal === 'filter' && (
            <FilterModal
              filter={filter}
              userLocation={userLocation}
              eligibleCount={eligibleWishes.length}
              totalActiveCount={activeWishes.length}
              onChange={setFilter}
              onOpenLocation={() => setModal('location')}
              onReset={() => setFilter(DEFAULT_FILTER)}
              onClose={() => setModal(null)}
            />
          )}

          {(modal === 'collection' || modal === 'visited') && (
            <CollectionModal
              initialTab={modal === 'visited' ? 'visited' : 'active'}
              wishes={wishes}
              userLocation={userLocation}
              cityFilter={filter.cityFilter}
              onClose={() => setModal(null)}
              onEdit={(wish) => {
                setEditingWish(wish);
                setModal('edit');
              }}
              onDelete={handleDeleteWish}
              onMarkVisited={handleMarkVisited}
              onRestoreToMachine={handleRestoreToMachine}
              onRateVisited={handleRateVisited}
            />
          )}

          {modal === 'settings' && (
            <SettingsModal
              settings={settings}
              userLocation={userLocation}
              onChange={setSettings}
              onOpenLocation={() => setModal('location')}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onResetSeeds={handleResetSeeds}
              onClose={() => setModal(null)}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {toast && (
            <motion.div
              className="minimal-toast"
              initial={{ opacity: 0, y: -12, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: -10, x: '-50%' }}
            >
              <span>{toast.text}</span>
              {toast.undoWish && (
                <button type="button" className="toast-undo" onClick={handleUndoDelete}>
                  UNDO
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

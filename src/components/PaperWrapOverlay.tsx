import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CAPSULE_COLORS, CATEGORY_META } from '../constants';
import { PlaceWish } from '../types';
import { playCapsuleSnap, playPaperFold, triggerHaptic } from '../utils/sound';

interface PaperWrapOverlayProps {
  wish: PlaceWish | null;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onComplete: () => void;
}

type WrapStep = 'note' | 'fold' | 'dock' | 'snap' | 'fly';

export const PaperWrapOverlay: React.FC<PaperWrapOverlayProps> = ({
  wish,
  soundEnabled,
  reducedMotion,
  onComplete,
}) => {
  const [step, setStep] = useState<WrapStep>('note');

  useEffect(() => {
    if (!wish) return;
    if (reducedMotion) {
      playCapsuleSnap(soundEnabled);
      const t = window.setTimeout(onComplete, 360);
      return () => window.clearTimeout(t);
    }

    setStep('note');
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        setStep('fold');
        playPaperFold(soundEnabled);
      }, 240)
    );
    timers.push(window.setTimeout(() => setStep('dock'), 900));
    timers.push(
      window.setTimeout(() => {
        setStep('snap');
        playCapsuleSnap(soundEnabled);
        triggerHaptic(16);
      }, 1440)
    );
    timers.push(window.setTimeout(() => setStep('fly'), 1880));
    timers.push(window.setTimeout(() => onComplete(), 2400));

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [wish, soundEnabled, reducedMotion, onComplete]);

  if (!wish) return null;

  const palette = CAPSULE_COLORS[wish.capsuleColor];

  return (
    <motion.div
      className="sheet-backdrop is-centered"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ zIndex: 60, flexDirection: 'column', gap: 18 }}
    >
      <div
        style={{
          position: 'relative',
          width: 240,
          height: 240,
          display: 'grid',
          placeItems: 'center',
          perspective: 900,
        }}
      >
        {/* 3D Origami Folding Supply-Station Wish Slip */}
        <AnimatePresence>
          {(step === 'note' || step === 'fold' || step === 'dock') && (
            <motion.div
              key="folding-slip"
              initial={{ scale: 0.9, y: 24, opacity: 0 }}
              animate={
                step === 'note'
                  ? { scale: 1, y: 0, opacity: 1 }
                  : step === 'fold'
                    ? { scale: 0.56, y: 0, opacity: 1, rotateZ: -6 }
                    : { scale: 0.28, y: 22, opacity: 0, rotateZ: -16 }
              }
              transition={{ duration: 0.48, ease: [0.34, 1.18, 0.64, 1] }}
              style={{
                position: 'absolute',
                width: 204,
                transformStyle: 'preserve-3d',
                zIndex: 24,
                filter: 'drop-shadow(4px 4px 0 #14171a)',
              }}
            >
              <motion.div
                animate={step === 'fold' || step === 'dock' ? { rotateX: -158 } : { rotateX: 0 }}
                transition={{ duration: 0.44 }}
                style={{
                  height: 36,
                  transformOrigin: 'bottom center',
                  background: '#53d2f5',
                  border: '2px solid #14171a',
                  borderBottom: 'none',
                  borderRadius: '10px 10px 0 0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 800,
                  color: '#14171a',
                }}
              >
                {CATEGORY_META[wish.category].label.toUpperCase()} · #{String(wish.serialNo).padStart(2, '0')}
              </motion.div>
              <div
                style={{
                  background: '#f5f2e4',
                  borderLeft: '2px solid #14171a',
                  borderRight: '2px solid #14171a',
                  padding: '12px 14px',
                  textAlign: 'center',
                  fontFamily: 'var(--font-display)',
                  fontSize: '0.96rem',
                  fontWeight: 800,
                  color: '#14171a',
                }}
              >
                {wish.title}
              </div>
              <motion.div
                animate={step === 'fold' || step === 'dock' ? { rotateX: 162 } : { rotateX: 0 }}
                transition={{ duration: 0.44, delay: 0.06 }}
                style={{
                  height: 34,
                  transformOrigin: 'top center',
                  background: '#1d6ee3',
                  border: '2px solid #14171a',
                  borderTop: 'none',
                  borderRadius: '0 0 10px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#ffffff',
                }}
              >
                {wish.locationText || 'SUPPLY DROP'}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Two-Tone Clear + Colored Capsule Closing & Flying Into Machine */}
        <AnimatePresence>
          {(step === 'dock' || step === 'snap' || step === 'fly') && (
            <motion.div
              key="capsule-wrap"
              initial={{ scale: 0.5, y: 70, opacity: 0 }}
              animate={
                step === 'dock'
                  ? { scale: 1, y: 18, opacity: 1 }
                  : step === 'snap'
                    ? { scale: [1, 1.12, 0.96, 1], y: 12, opacity: 1 }
                    : { scale: 0.34, y: -170, opacity: 0.2, rotate: 22 }
              }
              transition={
                step === 'fly'
                  ? { duration: 0.52, ease: [0.55, 0, 0.9, 0.4] }
                  : { type: 'spring', stiffness: 320, damping: 18 }
              }
              style={{ position: 'relative', width: 112, height: 112, zIndex: 20 }}
            >
              <motion.div
                initial={{ y: -44, rotate: -14 }}
                animate={step === 'dock' ? { y: -40, rotate: -10 } : { y: 0, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: 112,
                  height: 58,
                  borderRadius: '58px 58px 8px 8px',
                  background: `linear-gradient(180deg, rgba(220,245,255,0.78) 0%, ${palette.tintBg} 100%)`,
                  border: '2.5px solid #14171a',
                  zIndex: 26,
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 16,
                    width: 32,
                    height: 14,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.85)',
                    transform: 'rotate(-26deg)',
                  }}
                />
              </motion.div>

              {(step === 'snap' || step === 'fly') && (
                <div
                  style={{
                    position: 'absolute',
                    top: 28,
                    left: 34,
                    width: 44,
                    height: 32,
                    borderRadius: 4,
                    background: '#f5f2e4',
                    border: '1.8px solid #14171a',
                    transform: 'rotate(-10deg)',
                    zIndex: 22,
                  }}
                />
              )}

              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  width: 112,
                  height: 58,
                  borderRadius: '8px 8px 58px 58px',
                  background: `linear-gradient(180deg, ${palette.base} 0%, ${palette.dark} 100%)`,
                  border: '2.5px solid #14171a',
                  boxShadow: '4px 4px 0 rgba(20,23,26,0.35)',
                  zIndex: 21,
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="wrap-caption">
        {step === 'note' && 'MENYIAPKAN SURAT...'}
        {step === 'fold' && 'MELIPAT WISH...'}
        {step === 'dock' && 'MASUK KE KAPSUL...'}
        {step === 'snap' && 'CLICK! READY TO DROP'}
        {step === 'fly' && 'MASUK KE MESIN!'}
      </motion.div>
    </motion.div>
  );
};

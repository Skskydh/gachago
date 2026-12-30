import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Matter from 'matter-js';
import { ChuteFlapArt, GachaMachineArt } from '../assets/GachaMachineArt';
import { FILLER_BALL_PALETTE } from '../constants';
import { CapsuleColor, PlaceWish } from '../types';
import { playBallClack, playCoinInsert, playDialTurn } from '../utils/sound';
import { CapsuleOrb } from './CapsuleOrb';

export type MachinePhase = 'idle' | 'coin' | 'spinning' | 'dropped';

interface CyanGachaMachineProps {
  wishes: PlaceWish[];
  eligibleIds: Set<string>;
  phase: MachinePhase;
  winningWish: PlaceWish | null;
  soundEnabled: boolean;
  reducedMotion: boolean;
  newlyDroppedId: string | null;
  onTriggerSpin: () => void;
  onOpenDropped: () => void;
}

interface BallDescriptor {
  id: string;
  radius: number;
  isWish: boolean;
  capsuleColor?: CapsuleColor;
  fillerIdx?: number;
  wishId?: string;
}

const TANK_W = 174;
const TANK_H = 122;
const MAX_VISUAL_WISHES = 24;

/**
 * High-performance Matter.js gachapon chamber.
 * Physics positions update DOM nodes directly via transform3d refs in rAF
 * so there are ZERO React state re-renders per frame!
 */
export const CyanGachaMachine: React.FC<CyanGachaMachineProps> = ({
  wishes,
  eligibleIds,
  phase,
  winningWish,
  soundEnabled,
  reducedMotion,
  newlyDroppedId,
  onTriggerSpin,
  onOpenDropped,
}) => {
  const activeWishes = useMemo(
    () => wishes.filter((w) => w.status === 'active').slice(-MAX_VISUAL_WISHES),
    [wishes]
  );

  const fillerCount = Math.max(0, 11 - activeWishes.length);

  // Structural list of capsules (only changes when wishes are added/removed/resized)
  const descriptors = useMemo<BallDescriptor[]>(() => {
    const wishRadius = activeWishes.length > 14 ? 14.5 : 17.5;
    const wishBalls: BallDescriptor[] = activeWishes.map((w) => ({
      id: `wish-${w.id}`,
      radius: wishRadius,
      isWish: true,
      capsuleColor: w.capsuleColor,
      wishId: w.id,
    }));
    const fillerBalls: BallDescriptor[] = Array.from({ length: fillerCount }, (_, i) => ({
      id: `filler-${i}`,
      radius: 14.5,
      isWish: false,
      fillerIdx: i % FILLER_BALL_PALETTE.length,
    }));
    return [...wishBalls, ...fillerBalls];
  }, [activeWishes, fillerCount]);

  const engineRef = useRef<Matter.Engine | null>(null);
  const bodyMapRef = useRef<Map<string, Matter.Body>>(new Map());
  const domMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const radiusMapRef = useRef<Map<string, number>>(new Map());
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const lastClackRef = useRef(0);
  const swirlRef = useRef<number | null>(null);

  const [engineReady, setEngineReady] = useState(0);
  const [dialRotation, setDialRotation] = useState(0);

  // Mount Matter.js world once; update transforms directly on GPU layer
  useEffect(() => {
    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 1.05, scale: 0.001 },
    });
    engineRef.current = engine;
    bodyMapRef.current.clear();

    const wallThick = 28;
    Matter.Composite.add(engine.world, [
      Matter.Bodies.rectangle(TANK_W / 2, TANK_H + wallThick / 2 - 2, TANK_W + 40, wallThick, {
        isStatic: true,
        restitution: 0.36,
        friction: 0.14,
      }),
      Matter.Bodies.rectangle(TANK_W / 2, -wallThick / 2, TANK_W + 40, wallThick, {
        isStatic: true,
        restitution: 0.32,
      }),
      Matter.Bodies.rectangle(-wallThick / 2 + 2, TANK_H / 2, wallThick, TANK_H + 40, {
        isStatic: true,
        restitution: 0.42,
      }),
      Matter.Bodies.rectangle(TANK_W + wallThick / 2 - 2, TANK_H / 2, wallThick, TANK_H + 40, {
        isStatic: true,
        restitution: 0.42,
      }),
    ]);

    setEngineReady((v) => v + 1);

    const handleCollision = (event: Matter.IEventCollision<Matter.Engine>) => {
      const now = performance.now();
      if (now - lastClackRef.current < 100) return;
      for (const pair of event.pairs) {
        const speed = Math.hypot(
          pair.bodyA.velocity.x - pair.bodyB.velocity.x,
          pair.bodyA.velocity.y - pair.bodyB.velocity.y
        );
        if (speed > 2.6) {
          lastClackRef.current = now;
          playBallClack(soundEnabledRef.current, Math.min(0.05, speed * 0.006));
          break;
        }
      }
    };
    Matter.Events.on(engine, 'collisionStart', handleCollision);

    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - lastTime, 33.3);
      lastTime = now;
      Matter.Engine.update(engine, dt);

      bodyMapRef.current.forEach((body, id) => {
        const el = domMapRef.current.get(id);
        if (!el) return;
        const r = radiusMapRef.current.get(id) ?? 15;
        const deg = (body.angle * 180) / Math.PI;
        el.style.transform = `translate3d(${(body.position.x - r).toFixed(1)}px, ${(body.position.y - r).toFixed(1)}px, 0) rotate(${deg.toFixed(1)}deg)`;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      Matter.Events.off(engine, 'collisionStart', handleCollision);
      if (swirlRef.current) window.clearInterval(swirlRef.current);
      Matter.Engine.clear(engine);
      bodyMapRef.current.clear();
    };
  }, []);

  // Sync physics bodies with descriptor changes
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const desiredIds = new Set<string>();
    descriptors.forEach((d, idx) => {
      desiredIds.add(d.id);
      radiusMapRef.current.set(d.id, d.radius);
      if (bodyMapRef.current.has(d.id)) return;

      const spawnTop = d.wishId === newlyDroppedId;
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const startX = spawnTop
        ? TANK_W / 2 + (Math.random() - 0.5) * 36
        : 26 + col * 30 + (Math.random() - 0.5) * 6;
      const startY = spawnTop ? 18 : TANK_H - 22 - row * 28 + (Math.random() - 0.5) * 6;

      const body = Matter.Bodies.circle(startX, startY, d.radius, {
        restitution: spawnTop ? 0.54 : 0.34,
        friction: 0.08,
        frictionAir: 0.012,
        density: 0.0022,
        label: d.id,
      });
      if (spawnTop) {
        Matter.Body.setVelocity(body, { x: (Math.random() - 0.5) * 2.1, y: 2.9 });
      }
      bodyMapRef.current.set(d.id, body);
      Matter.Composite.add(engine.world, body);
    });

    bodyMapRef.current.forEach((body, id) => {
      if (!desiredIds.has(id)) {
        Matter.Composite.remove(engine.world, body);
        bodyMapRef.current.delete(id);
        radiusMapRef.current.delete(id);
      }
    });
  }, [descriptors, newlyDroppedId, engineReady]);

  // Handle dial rotation & swirl physics impulses
  useEffect(() => {
    const engine = engineRef.current;
    if (phase === 'coin') {
      playCoinInsert(soundEnabled);
    }
    if (phase === 'spinning') {
      playDialTurn(soundEnabled);
      setDialRotation((prev) => prev + 180);

      if (engine && !reducedMotion) {
        const applySwirl = () => {
          bodyMapRef.current.forEach((body) => {
            Matter.Body.applyForce(body, body.position, {
              x: (Math.random() - 0.5) * 0.015,
              y: -0.0082 - Math.random() * 0.0055,
            });
          });
        };
        applySwirl();
        swirlRef.current = window.setInterval(applySwirl, 120);
        return () => {
          if (swirlRef.current) {
            window.clearInterval(swirlRef.current);
            swirlRef.current = null;
          }
        };
      }
    }
  }, [phase, soundEnabled, reducedMotion]);

  const canSpin = phase === 'idle' && eligibleIds.size > 0;

  return (
    <motion.div
      className="cyan-gacha-wrap"
      animate={
        phase === 'spinning' && !reducedMotion
          ? { x: [0, -2.5, 2.5, -1.5, 1.5, 0], rotate: [0, -0.6, 0.6, 0] }
          : phase === 'coin' && !reducedMotion
            ? { y: [0, 2, 0] }
            : { x: 0, y: 0, rotate: 0 }
      }
      transition={{ duration: phase === 'spinning' ? 0.5 : 0.25, repeat: phase === 'spinning' ? 2 : 0 }}
    >
      <GachaMachineArt />

      <div className="cyan-chamber-window">
        {descriptors.map((ball) => {
          const isWinner = ball.isWish && winningWish?.id === ball.wishId && (phase === 'spinning' || phase === 'dropped');
          const isEligible = !ball.isWish || (ball.wishId ? eligibleIds.has(ball.wishId) : true);

          return (
            <div
              key={ball.id}
              ref={(el) => {
                if (el) domMapRef.current.set(ball.id, el);
                else domMapRef.current.delete(ball.id);
              }}
              className="physics-ball-node"
              style={{ zIndex: isWinner ? 14 : ball.isWish ? 7 : 4 }}
            >
              {ball.isWish && ball.capsuleColor ? (
                <CapsuleOrb
                  color={ball.capsuleColor}
                  size={ball.radius * 2}
                  hasPaper
                  dimmed={!isEligible}
                  highlighted={isWinner}
                />
              ) : (
                <div
                  className="physics-filler-orb"
                  style={{
                    width: ball.radius * 2,
                    height: ball.radius * 2,
                    opacity: eligibleIds.size === 0 ? 0.38 : 0.96,
                    background: `linear-gradient(180deg, rgba(220,245,255,0.62) 0%, rgba(220,245,255,0.22) 45%, ${FILLER_BALL_PALETTE[ball.fillerIdx ?? 0].base} 48%, ${FILLER_BALL_PALETTE[ball.fillerIdx ?? 0].dark} 100%)`,
                  }}
                >
                  <div className="physics-filler-glint" />
                </div>
              )}
            </div>
          );
        })}

        <div className="cyan-chamber-glare" />
      </div>

      <button
        type="button"
        className="cyan-dial-hotspot"
        onClick={onTriggerSpin}
        disabled={!canSpin}
        aria-label="Putar dial mesin gachapon"
        title={canSpin ? 'Putar untuk memilih tempat!' : ''}
      >
        <motion.div
          className="cyan-dial-bar"
          animate={{ rotate: dialRotation }}
          transition={{ duration: reducedMotion ? 0.14 : 0.72, ease: [0.34, 1.32, 0.64, 1] }}
        />
      </button>

      <div className="cyan-coin-slot">
        <AnimatePresence>
          {phase === 'coin' && (
            <motion.div
              className="cyan-gold-coin"
              initial={{ y: -34, opacity: 1, rotateY: 0 }}
              animate={{ y: 12, opacity: [1, 1, 0], rotateY: 180 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42 }}
            >
              ★
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ChuteFlapArt />

      <div className="cyan-chute-drop-zone">
        <AnimatePresence>
          {phase === 'dropped' && winningWish && (
            <motion.button
              type="button"
              key={winningWish.id}
              onClick={onOpenDropped}
              initial={{ y: -48, scale: 0.72, rotate: -32, opacity: 0 }}
              animate={{ y: 4, scale: 1, rotate: 6, opacity: 1 }}
              exit={{ scale: 1.35, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 310, damping: 16 }}
              aria-label={`Buka kapsul ${winningWish.title}`}
            >
              <CapsuleOrb
                color={winningWish.capsuleColor}
                size={46}
                hasPaper
                highlighted
                rotation={-6}
              />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {phase === 'dropped' && winningWish && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="poster-open-pill"
          >
            TAP KAPSUL · OPEN!
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

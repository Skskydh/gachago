import React from 'react';
import { CAPSULE_COLORS } from '../constants';
import { CapsuleColor } from '../types';

interface CapsuleOrbProps {
  color: CapsuleColor;
  size?: number;
  hasPaper?: boolean;
  dimmed?: boolean;
  highlighted?: boolean;
  rotation?: number;
  className?: string;
  style?: React.CSSProperties;
}

export const CapsuleOrb: React.FC<CapsuleOrbProps> = React.memo(
  ({
    color,
    size = 40,
    hasPaper = true,
    dimmed = false,
    highlighted = false,
    rotation = 0,
    className = '',
    style,
  }) => {
    const palette = CAPSULE_COLORS[color];

    return (
      <div
        className={`poster-capsule ${className}`}
        style={{
          width: size,
          height: size,
          transform: rotation ? `rotate(${rotation}deg)` : undefined,
          opacity: dimmed ? 0.28 : 1,
          filter: dimmed
            ? 'saturate(0.25)'
            : highlighted
              ? 'drop-shadow(0 0 8px rgba(49, 190, 240, 0.85)) brightness(1.06)'
              : undefined,
          background: `linear-gradient(180deg, rgba(220, 245, 255, 0.65) 0%, ${palette.tintBg} 46%, ${palette.base} 48%, ${palette.dark} 100%)`,
          transition: 'opacity 0.22s ease, filter 0.22s ease',
          ...style,
        }}
      >
        <div className="poster-cap-arc" />
        {hasPaper && <div className="poster-cap-note" />}
        <div className="poster-cap-seam" />
        <div className="poster-cap-lower-glint" />
      </div>
    );
  }
);

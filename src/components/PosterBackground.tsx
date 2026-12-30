import React from 'react';
import { CapsuleOrb } from './CapsuleOrb';

const CONFETTI: ReadonlyArray<React.CSSProperties> = [
  { top: '13%', left: '46%', width: 12, height: 14, background: '#a4e852', transform: 'rotate(22deg)' },
  { top: '21%', left: '14%', width: 8, height: 16, background: '#f6cf3b', transform: 'rotate(-28deg)' },
  { top: '22%', right: '14%', width: 10, height: 14, background: '#ff5f8d', transform: 'rotate(18deg)' },
  { top: '36%', left: '8%', width: 10, height: 18, background: '#8a6cff', transform: 'rotate(-16deg)' },
  { top: '52%', right: '8%', width: 12, height: 8, background: '#53d2f5', transform: 'rotate(24deg)' },
  { bottom: '24%', left: '20%', width: 14, height: 7, background: '#f6cf3b', transform: 'rotate(-18deg)' },
  { bottom: '28%', right: '16%', width: 10, height: 14, background: '#f26b4a', transform: 'rotate(32deg)' },
];

export const PosterBackground: React.FC = React.memo(() => (
  <div className="poster-bg-layer" aria-hidden="true">
    <div className="poster-bg-word-row" style={{ marginTop: '-12%' }}>
      <span className="poster-bg-giant">GO</span>
      <span className="poster-bg-giant">!</span>
    </div>
    <div className="poster-bg-word-row" style={{ margin: '6px 0' }}>
      <span className="poster-bg-mid-label">WISHLIST</span>
      <span className="poster-bg-mid-label">SUPPLY</span>
    </div>
    <div className="poster-bg-word-row">
      <span className="poster-bg-giant">SP</span>
      <span className="poster-bg-giant">IN</span>
    </div>

    {CONFETTI.map((style, i) => (
      <div key={i} className="confetti-piece" style={style} />
    ))}

    <div className="floating-side-cap" style={{ left: '5%', top: '66%' }}>
      <CapsuleOrb color="rose" size={52} hasPaper />
    </div>
    <div className="floating-side-cap is-right" style={{ right: '4%', top: '64%' }}>
      <CapsuleOrb color="aqua" size={48} hasPaper />
    </div>

    <div className="poster-corner-badge">
      <svg viewBox="0 0 32 32" width="28" height="28" fill="none">
        <path
          d="M8 19 C6 15 10 11 13 12 C14 9 19 9 20 12 C24 11 26 16 24 19 L22 22 L10 22 Z"
          fill="#f5f2e4"
          stroke="#14171a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="13.5" cy="17" r="1.4" fill="#14171a" />
        <circle cx="18.5" cy="17" r="1.4" fill="#14171a" />
        <path d="M14.5 20 Q16 21.5 17.5 20" stroke="#14171a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  </div>
));

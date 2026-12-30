import React from 'react';

/**
 * Separated vector illustration of the 3/4 sky-cyan gachapon machine chassis.
 * Kept pure and memoized so physics updates never touch this SVG tree.
 */
export const GachaMachineArt: React.FC = React.memo(() => (
  <svg className="cyan-gacha-svg" viewBox="0 0 300 416" fill="none" aria-hidden="true">
    {/* Soft ground contact shadow */}
    <ellipse cx="148" cy="401" rx="96" ry="11" fill="#14171a" opacity="0.14" />

    {/* Cream angled bottom stand */}
    <path
      d="M68 370 L216 370 L226 392 C227 396 224 400 218 400 L64 400 C59 400 56 396 57 392 Z"
      fill="#e8e8df"
      stroke="#14171a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M72 373 L212 373 L216 382 L68 382 Z" fill="#f7f7f0" />

    {/* Right shaded cyan flank */}
    <path
      d="M210 214 L244 206 C249 205 253 209 253 215 L253 356 C253 363 249 369 242 371 L210 378 Z"
      fill="#2bb2e3"
      stroke="#14171a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />

    {/* Original decals on right flank */}
    <g transform="translate(216, 266) rotate(-14)">
      <rect x="0" y="0" width="28" height="14" rx="4" fill="#14171a" />
      <text x="14" y="10.5" textAnchor="middle" fill="#53d2f5" fontSize="8.5" fontWeight="900" fontFamily="Unbounded, sans-serif">
        GO!
      </text>
    </g>
    <g transform="translate(219, 306) rotate(-26)">
      <rect x="0" y="0" width="28" height="10" rx="5" fill="#e5b887" stroke="#14171a" strokeWidth="1.4" />
      <circle cx="11" cy="5" r="0.9" fill="#9a6b3e" />
      <circle cx="14" cy="3.5" r="0.9" fill="#9a6b3e" />
      <circle cx="17" cy="5" r="0.9" fill="#9a6b3e" />
    </g>
    <polygon points="228,336 244,348 224,356" fill="#f26b4a" stroke="#14171a" strokeWidth="1.5" strokeLinejoin="round" />

    {/* Lower front sky-cyan chassis */}
    <path
      d="M54 206 L210 206 L210 378 C210 382 206 384 200 384 L64 384 C58 384 54 380 54 374 Z"
      fill="#53d2f5"
      stroke="#14171a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M54 202 L248 202 L244 210 L54 210 Z" fill="#f26b4a" stroke="#14171a" strokeWidth="2" />

    {/* Mid strip badge */}
    <rect x="86" y="218" width="94" height="18" rx="6" fill="#f5f2e4" stroke="#14171a" strokeWidth="1.8" />
    <circle cx="133" cy="227" r="4" fill="#f6cf3b" stroke="#14171a" strokeWidth="1.3" />
    <text x="108" y="230.2" textAnchor="middle" fill="#1d6ee3" fontSize="6.8" fontWeight="800" fontFamily="JetBrains Mono, monospace">
      WISH
    </text>
    <text x="158" y="230.2" textAnchor="middle" fill="#1d6ee3" fontSize="6.8" fontWeight="800" fontFamily="JetBrains Mono, monospace">
      DROP
    </text>

    {/* Left & right mini cream arms */}
    <g>
      <rect x="30" y="220" width="30" height="24" rx="9" fill="#f5f2e4" stroke="#14171a" strokeWidth="2" />
      <circle cx="42" cy="232" r="1.4" fill="#14171a" />
      <circle cx="48" cy="232" r="1.4" fill="#14171a" />
      <circle cx="45" cy="236" r="1.4" fill="#14171a" />
      <rect x="42" y="206" width="6" height="14" rx="2" fill="#53d2f5" stroke="#14171a" strokeWidth="1.4" />
      <path d="M45 196 Q49 202 45 206 Q41 202 45 196 Z" fill="#f6cf3b" stroke="#14171a" strokeWidth="1.2" />
    </g>
    <g>
      <rect x="192" y="224" width="32" height="24" rx="9" fill="#f5f2e4" stroke="#14171a" strokeWidth="2" />
      <circle cx="205" cy="236" r="1.4" fill="#14171a" />
      <circle cx="211" cy="236" r="1.4" fill="#14171a" />
      <circle cx="208" cy="240" r="1.4" fill="#14171a" />
    </g>

    {/* Circular cream dial housing */}
    <circle cx="132" cy="288" r="50" fill="#f5f2e4" stroke="#14171a" strokeWidth="2.2" />
    <circle cx="132" cy="288" r="44" fill="#fffdf6" stroke="#ddd8c4" strokeWidth="2" />

    {/* Dark recessed dispenser cavity */}
    <path
      d="M110 306 L160 306 L160 342 C160 352 152 358 142 358 L128 358 C118 358 110 352 110 342 Z"
      fill="#101a24"
      stroke="#14171a"
      strokeWidth="2"
    />

    {/* Upper 3/4 showcase right side flank */}
    <path
      d="M234 52 L262 66 C268 69 270 74 270 82 L270 184 C270 192 266 198 258 200 L236 205 L236 52 Z"
      fill="#26a9dc"
      stroke="#14171a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M238 72 L262 82 L262 180 L238 188 Z"
      fill="#8adbf2"
      opacity="0.72"
      stroke="#14171a"
      strokeWidth="1.6"
    />

    {/* Upper hood frame */}
    <path
      d="M52 58 C52 46 62 38 76 38 L218 38 C230 38 240 46 240 58 L240 192 C240 200 232 206 222 206 L68 206 C58 206 52 200 52 192 Z"
      fill="#53d2f5"
      stroke="#14171a"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path
      d="M66 44 L216 44 C224 44 230 48 232 54 L58 54 C60 48 62 44 66 44 Z"
      fill="#9eeaff"
    />

    {/* Peeking expressive eyes */}
    <g transform="translate(114, 34)">
      <ellipse cx="14" cy="14" rx="13" ry="15" fill="#ffffff" stroke="#14171a" strokeWidth="2.2" />
      <ellipse cx="38" cy="14" rx="13" ry="15" fill="#ffffff" stroke="#14171a" strokeWidth="2.2" />
      <ellipse cx="17" cy="16" rx="4.5" ry="6" fill="#14171a" />
      <ellipse cx="35" cy="16" rx="4.5" ry="6" fill="#14171a" />
      <circle cx="15.5" cy="13.5" r="1.8" fill="#ffffff" />
      <circle cx="33.5" cy="13.5" r="1.8" fill="#ffffff" />
    </g>

    {/* Tiny cloud buddy with party hat */}
    <g transform="translate(56, 12)">
      <path
        d="M12 28 C4 28 2 20 8 16 C8 9 18 6 24 10 C30 6 38 11 36 18 C43 20 42 29 34 29 Z"
        fill="#f7f5eb"
        stroke="#14171a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon points="20,9 24,0 28,9" fill="#f6cf3b" stroke="#14171a" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="18" cy="20" r="1.6" fill="#14171a" />
      <circle cx="28" cy="20" r="1.6" fill="#14171a" />
      <circle cx="14" cy="22" r="2.2" fill="#f29eb0" opacity="0.7" />
      <circle cx="32" cy="22" r="2.2" fill="#f29eb0" opacity="0.7" />
    </g>
  </svg>
));

/**
 * Separated open translucent blue dispenser flap SVG.
 */
export const ChuteFlapArt: React.FC = React.memo(() => (
  <svg
    viewBox="0 0 116 56"
    className="cyan-chute-flap-svg"
    aria-hidden="true"
  >
    <path
      d="M26 8 L88 8 L108 38 C110 42 106 46 100 46 L14 46 C8 46 4 42 6 38 Z"
      fill="#1d6ee3"
      fillOpacity="0.62"
      stroke="#14171a"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M28 12 L84 12 L94 30 L18 30 Z" fill="#82d8ff" fillOpacity="0.38" />
  </svg>
));

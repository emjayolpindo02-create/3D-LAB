import React from 'react';

interface LabBackgroundProps {
  backgroundUrl: string;
}

export function LobbyLaboratoryScene({ backgroundUrl }: LabBackgroundProps) {
  const customUrl = backgroundUrl.trim();

  if (customUrl) {
    return (
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#e8f6ff]">
        <img
          src={customUrl}
          alt="Bright laboratory background"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover blur-[2px] scale-105 opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(217,247,234,0.28) 65%, rgba(255,246,223,0.42) 100%)',
          }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#e9f7ff]">
      {/* Slightly blurred bright cartoon laboratory backdrop */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full blur-[1.6px] scale-[1.02]"
      >
        <defs>
          <linearGradient id="labWallGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#eff9ff" />
            <stop offset="52%" stopColor="#d9f7ea" />
            <stop offset="100%" stopColor="#fff6df" />
          </linearGradient>
          <linearGradient id="skyWindowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8fd3ff" />
            <stop offset="70%" stopColor="#d7f0ff" />
            <stop offset="100%" stopColor="#fff6df" />
          </linearGradient>
          <linearGradient id="sunRayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fff6df" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="floorTileGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#d9f7ea" />
          </linearGradient>
        </defs>

        {/* Bright Lab Wall */}
        <rect width="1440" height="620" fill="url(#labWallGrad)" />

        {/* Subtle Ceiling Trim */}
        <rect x="0" y="0" width="1440" height="32" fill="#ffffff" fillOpacity="0.85" />
        <line x1="0" y1="32" x2="1440" y2="32" stroke="#8fd3ff" strokeWidth="3" />

        {/* Big Sunny Sky Window on Left/Center */}
        <g transform="translate(86, 86)">
          <rect
            x="0"
            y="0"
            width="430"
            height="310"
            rx="18"
            fill="url(#skyWindowGrad)"
            stroke="#ffffff"
            strokeWidth="12"
          />
          <rect
            x="0"
            y="0"
            width="430"
            height="310"
            rx="18"
            fill="none"
            stroke="#8fd3ff"
            strokeWidth="3"
          />
          {/* Fluffy clouds */}
          <ellipse cx="115" cy="96" rx="54" ry="22" fill="#ffffff" fillOpacity="0.88" />
          <ellipse cx="145" cy="84" rx="34" ry="20" fill="#ffffff" fillOpacity="0.92" />
          <ellipse cx="325" cy="142" rx="48" ry="18" fill="#ffffff" fillOpacity="0.85" />
          <ellipse cx="298" cy="132" rx="28" ry="16" fill="#ffffff" fillOpacity="0.9" />
          {/* Warm Sun */}
          <circle cx="355" cy="64" r="32" fill="#ffd45e" fillOpacity="0.9" />
          {/* Window mullions */}
          <line x1="215" y1="0" x2="215" y2="310" stroke="#ffffff" strokeWidth="8" />
          <line x1="0" y1="155" x2="430" y2="155" stroke="#ffffff" strokeWidth="8" />
        </g>

        {/* Warm Light Rays streaming from Window */}
        <polygon points="105,96 500,96 860,720 220,720" fill="url(#sunRayGrad)" />

        {/* Wall Shelves with Colorful Flasks & Beakers */}
        <g transform="translate(555, 118)">
          {/* Shelf 1 */}
          <rect x="0" y="78" width="230" height="12" rx="6" fill="#ffffff" stroke="#8fd3ff" strokeWidth="2" />
          {/* Round flask */}
          <circle cx="42" cy="54" r="20" fill="#8fd3ff" fillOpacity="0.7" stroke="#2f80ed" strokeWidth="2.5" />
          <rect x="36" y="24" width="12" height="14" rx="3" fill="#ffffff" stroke="#2f80ed" strokeWidth="2" />
          {/* Beaker */}
          <rect x="88" y="34" width="32" height="44" rx="4" fill="#d9f7ea" stroke="#3c9d78" strokeWidth="2.5" />
          <rect x="91" y="50" width="26" height="25" rx="2" fill="#63d2a4" fillOpacity="0.65" />
          {/* Yellow Erlenmeyer */}
          <polygon points="154,32 166,32 182,76 138,76" fill="#fff6df" stroke="#d49b1a" strokeWidth="2.5" />
          <polygon points="145,57 175,57 180,74 140,74" fill="#ffd45e" fillOpacity="0.85" />
          {/* Small Coral Bottle */}
          <rect x="196" y="42" width="22" height="36" rx="5" fill="#ffe1e1" stroke="#ff6b6b" strokeWidth="2" />
          <rect x="199" y="56" width="16" height="19" rx="2" fill="#ff6b6b" fillOpacity="0.55" />

          {/* Shelf 2 */}
          <rect x="0" y="186" width="230" height="12" rx="6" fill="#ffffff" stroke="#e6dcff" strokeWidth="2" />
          <rect x="26" y="140" width="26" height="46" rx="5" fill="#e6dcff" stroke="#7c5cc4" strokeWidth="2.5" />
          <circle cx="96" cy="162" r="22" fill="#ffd45e" fillOpacity="0.55" stroke="#d49b1a" strokeWidth="2.5" />
          <rect x="148" y="148" width="54" height="38" rx="6" fill="#ffffff" stroke="#8fd3ff" strokeWidth="2.5" />
          <line x1="164" y1="158" x2="188" y2="158" stroke="#2f80ed" strokeWidth="2.5" />
          <line x1="164" y1="168" x2="180" y2="168" stroke="#8fd3ff" strokeWidth="2.5" />
        </g>

        {/* Whiteboard with Formulas (H2O, NaCl, Fe2O3) */}
        <g transform="translate(825, 92)">
          <rect x="0" y="0" width="335" height="205" rx="14" fill="#ffffff" stroke="#8fd3ff" strokeWidth="6" />
          <rect x="12" y="12" width="311" height="181" rx="8" fill="#f9fcff" />
          <text x="28" y="42" fill="#2f80ed" fontSize="15" fontWeight="800" fontFamily="sans-serif">
            CHEMICAL FORMULAS
          </text>
          <text x="32" y="88" fill="#27364d" fontSize="28" fontWeight="800" fontFamily="monospace">
            H₂O
          </text>
          <text x="114" y="88" fill="#526580" fontSize="16" fontWeight="600" fontFamily="sans-serif">
            water
          </text>
          <text x="32" y="130" fill="#2f80ed" fontSize="28" fontWeight="800" fontFamily="monospace">
            NaCl
          </text>
          <text x="114" y="130" fill="#526580" fontSize="16" fontWeight="600" fontFamily="sans-serif">
            sodium chloride
          </text>
          <text x="32" y="172" fill="#c95b3c" fontSize="28" fontWeight="800" fontFamily="monospace">
            Fe₂O₃
          </text>
          <text x="130" y="172" fill="#526580" fontSize="16" fontWeight="600" fontFamily="sans-serif">
            iron (III) oxide
          </text>
        </g>

        {/* Periodic Table Poster on Right Wall */}
        <g transform="translate(1192, 98)">
          <rect x="0" y="0" width="195" height="150" rx="12" fill="#fff6df" stroke="#ffd45e" strokeWidth="4" />
          <text x="97" y="24" textAnchor="middle" fill="#27364d" fontSize="11" fontWeight="800" fontFamily="sans-serif">
            PERIODIC TABLE
          </text>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((col) =>
            [0, 1, 2, 3].map((row) => {
              if (row === 0 && col > 0 && col < 7) return null;
              const palette = ['#8fd3ff', '#ffd45e', '#d9f7ea', '#e6dcff'];
              return (
                <rect
                  key={`${col}-${row}`}
                  x={16 + col * 21}
                  y={36 + row * 24}
                  width="17"
                  height="19"
                  rx="3"
                  fill={palette[(col + row) % palette.length]}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              );
            }),
          )}
        </g>

        {/* Lab Bench Countertop along back wall */}
        <rect x="0" y="455" width="1440" height="24" fill="#ffffff" stroke="#8fd3ff" strokeWidth="3" />
        <rect x="0" y="479" width="1440" height="146" fill="#e6dcff" fillOpacity="0.45" />
        {/* Cabinet doors under bench */}
        {[80, 260, 440, 620, 800, 980, 1160].map((cx) => (
          <rect
            key={cx}
            x={cx}
            y="495"
            width="150"
            height="112"
            rx="10"
            fill="#ffffff"
            fillOpacity="0.78"
            stroke="#8fd3ff"
            strokeWidth="2"
          />
        ))}

        {/* Benchtop Beaker Set */}
        <g transform="translate(600, 396)">
          <rect x="0" y="8" width="42" height="50" rx="6" fill="#ffffff" fillOpacity="0.88" stroke="#2f80ed" strokeWidth="2.5" />
          <rect x="4" y="26" width="34" height="28" rx="3" fill="#8fd3ff" fillOpacity="0.7" />
          <polygon points="78,0 92,0 112,58 58,58" fill="#ffffff" fillOpacity="0.88" stroke="#3c9d78" strokeWidth="2.5" />
          <polygon points="66,34 104,34 109,54 61,54" fill="#d9f7ea" />
        </g>

        {/* Tiled Floor */}
        <rect x="0" y="625" width="1440" height="275" fill="url(#floorTileGrad)" />
        <line x1="0" y1="625" x2="1440" y2="625" stroke="#8fd3ff" strokeWidth="4" />
        {/* Horizontal tile lines */}
        {[668, 720, 784, 855].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y} stroke="#bfe6ff" strokeWidth="2" />
        ))}
        {/* Perspective tile columns */}
        {[-320, -100, 120, 340, 560, 780, 1000, 1220, 1440, 1660].map((bx, i) => (
          <line
            key={i}
            x1={720 + (bx - 720) * 0.48}
            y1="625"
            x2={bx}
            y2="900"
            stroke="#bfe6ff"
            strokeWidth="2"
          />
        ))}
      </svg>
    </div>
  );
}

export function LobbyFloatingAmbient() {
  const bubbles = [
    { left: '14%', top: '62%', size: 'w-4 h-4', delay: '0s', dur: '6.2s' },
    { left: '28%', top: '44%', size: 'w-3 h-3', delay: '-2.1s', dur: '5.5s' },
    { left: '48%', top: '68%', size: 'w-5 h-5', delay: '-1.3s', dur: '6.8s' },
    { left: '61%', top: '34%', size: 'w-3.5 h-3.5', delay: '-3.4s', dur: '5.9s' },
    { left: '78%', top: '76%', size: 'w-4 h-4', delay: '-4.2s', dur: '6.4s' },
  ];

  const sparkles = [
    { left: '19%', top: '24%', delay: '0s' },
    { left: '43%', top: '22%', delay: '-1.1s' },
    { left: '56%', top: '49%', delay: '-2.2s' },
    { left: '67%', top: '18%', delay: '-0.7s' },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
      {bubbles.map((b, idx) => (
        <span
          key={`bubble-${idx}`}
          className={`lobby-bubble absolute rounded-full border-2 border-[#ffffff] bg-[#8fd3ff]/35 shadow-xs ${b.size}`}
          style={{ left: b.left, top: b.top, animationDelay: b.delay, animationDuration: b.dur }}
        />
      ))}

      {sparkles.map((s, idx) => (
        <svg
          key={`sparkle-${idx}`}
          viewBox="0 0 24 24"
          className="lobby-sparkle absolute w-5 h-5"
          style={{ left: s.left, top: s.top, animationDelay: s.delay }}
        >
          <path
            d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
            fill="#ffd45e"
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </div>
  );
}

interface ProfessorProps {
  professorUrl: string;
  isSpeaking?: boolean;
}

export function LobbyProfessorCharacter({ professorUrl, isSpeaking = false }: ProfessorProps) {
  const customUrl = professorUrl.trim();

  if (customUrl) {
    return (
      <div className="prof-breath relative h-full w-auto flex items-end justify-center">
        <img
          src={customUrl}
          alt="Chemistry Professor"
          referrerPolicy="no-referrer"
          className="h-full w-auto max-w-none object-contain drop-shadow-[0_14px_24px_rgba(39,54,77,0.22)]"
        />
      </div>
    );
  }

  return (
    <svg
      viewBox="0 0 320 460"
      className="prof-breath h-full w-auto drop-shadow-[0_14px_24px_rgba(39,54,77,0.22)] overflow-visible"
      aria-hidden="true"
    >
      {/* Ground Contact Shadow */}
      <ellipse cx="156" cy="442" rx="88" ry="13" fill="#8fd3ff" fillOpacity="0.55" />

      {/* Shoes */}
      <g>
        <ellipse cx="122" cy="432" rx="28" ry="13" fill="#4f6482" stroke="#27364d" strokeWidth="3.5" />
        <ellipse cx="192" cy="432" rx="28" ry="13" fill="#4f6482" stroke="#27364d" strokeWidth="3.5" />
        <ellipse cx="116" cy="427" rx="12" ry="4" fill="#8fd3ff" fillOpacity="0.45" />
        <ellipse cx="186" cy="427" rx="12" ry="4" fill="#8fd3ff" fillOpacity="0.45" />
      </g>

      {/* Slacks */}
      <rect x="106" y="346" width="38" height="84" rx="10" fill="#7c8ec4" stroke="#27364d" strokeWidth="3.5" />
      <rect x="170" y="346" width="38" height="84" rx="10" fill="#7c8ec4" stroke="#27364d" strokeWidth="3.5" />

      {/* Lab Coat Skirt & Torso */}
      <path
        d="M84 196 Q84 176 112 174 L204 174 Q232 176 232 196 L242 362 Q204 374 162 368 L156 266 L150 368 Q108 374 74 362 Z"
        fill="#ffffff"
        stroke="#27364d"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Light Mint Coat Shadow */}
      <path d="M90 225 L82 355 Q110 362 142 360 L146 250 Z" fill="#e9f6ff" fillOpacity="0.65" />

      {/* Shirt & Tie */}
      <polygon points="130,174 186,174 158,248" fill="#8fd3ff" stroke="#27364d" strokeWidth="3.5" strokeLinejoin="round" />
      <polygon points="152,182 164,182 167,232 158,248 149,232" fill="#2f80ed" stroke="#27364d" strokeWidth="3" strokeLinejoin="round" />
      {/* Lapels */}
      <polygon points="118,174 134,174 150,242 126,228" fill="#ffffff" stroke="#27364d" strokeWidth="3.2" strokeLinejoin="round" />
      <polygon points="198,174 182,174 166,242 190,228" fill="#ffffff" stroke="#27364d" strokeWidth="3.2" strokeLinejoin="round" />

      {/* Coat Pocket with Pen */}
      <rect x="180" y="246" width="30" height="32" rx="4" fill="#fff6df" stroke="#27364d" strokeWidth="2.8" />
      <line x1="190" y1="236" x2="190" y2="246" stroke="#2f80ed" strokeWidth="4" strokeLinecap="round" />
      <line x1="200" y1="234" x2="200" y2="246" stroke="#ff6b6b" strokeWidth="4" strokeLinecap="round" />

      {/* Coat Buttons */}
      <circle cx="158" cy="272" r="5" fill="#ffd45e" stroke="#27364d" strokeWidth="2.5" />
      <circle cx="158" cy="304" r="5" fill="#ffd45e" stroke="#27364d" strokeWidth="2.5" />
      <circle cx="158" cy="336" r="5" fill="#ffd45e" stroke="#27364d" strokeWidth="2.5" />

      {/* Right Arm Holding Glowing Flask (Viewer's Left) */}
      <g className="prof-flask-float">
        <path
          d="M88 192 Q42 222 46 274 Q50 296 76 286 L92 252"
          fill="#ffffff"
          stroke="#27364d"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Hand */}
        <circle cx="62" cy="276" r="17" fill="#ffd7ba" stroke="#27364d" strokeWidth="3.5" />
        {/* Glowing Erlenmeyer Flask */}
        <g transform="translate(18, 178)">
          <circle cx="38" cy="68" r="34" fill="#d9f7ea" fillOpacity="0.6" />
          <path
            d="M30 22 L46 22 L46 42 L68 84 Q72 94 58 96 L18 96 Q4 94 8 84 L30 42 Z"
            fill="#ffffff"
            fillOpacity="0.92"
            stroke="#27364d"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <path
            d="M21 62 Q38 56 55 62 L64 84 Q66 91 56 92 L20 92 Q10 91 12 84 Z"
            fill="#5be3b2"
          />
          <circle cx="30" cy="78" r="3.5" fill="#ffffff" />
          <circle cx="44" cy="72" r="2.8" fill="#ffffff" />
          <circle cx="37" cy="48" r="3" fill="#ffd45e" />
          <ellipse cx="38" cy="22" rx="11" ry="4" fill="#8fd3ff" stroke="#27364d" strokeWidth="2.8" />
        </g>
      </g>

      {/* Left Arm Waving Cheerfully (Viewer's Right) */}
      <g className="prof-wave" style={{ transformOrigin: '226px 194px' }}>
        <path
          d="M226 194 Q276 184 282 128"
          fill="none"
          stroke="#ffffff"
          strokeWidth="32"
          strokeLinecap="round"
        />
        <path
          d="M226 194 Q276 184 282 128"
          fill="none"
          stroke="#27364d"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Coat Sleeve Cuff */}
        <path
          d="M216 180 Q242 178 262 150 Q272 136 270 124 L294 128 Q296 168 272 192 Q248 212 222 212 Z"
          fill="#ffffff"
          stroke="#27364d"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        {/* Waving Hand */}
        <g transform="translate(262, 92)">
          <path
            d="M12 40 C6 34 2 22 7 16 C11 12 15 17 16 24 C17 12 19 4 24 4 C29 4 29 14 28 24 C32 10 35 6 40 8 C44 10 41 20 37 28 C43 18 48 16 51 20 C54 24 46 36 39 43 C32 50 18 50 12 40 Z"
            fill="#ffd7ba"
            stroke="#27364d"
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
        </g>
      </g>

      {/* Head & Fluffy Cartoon Gray Hair */}
      <g>
        {/* Back Hair Tuft */}
        <path
          d="M84 96 C62 84 68 56 88 52 C84 30 112 18 128 32 C142 12 176 12 190 32 C208 18 234 30 228 54 C248 60 250 86 230 98 Z"
          fill="#dce6f2"
          stroke="#27364d"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Ears */}
        <circle cx="94" cy="112" r="14" fill="#ffd7ba" stroke="#27364d" strokeWidth="3.5" />
        <circle cx="222" cy="112" r="14" fill="#ffd7ba" stroke="#27364d" strokeWidth="3.5" />

        {/* Face */}
        <ellipse cx="158" cy="114" rx="60" ry="62" fill="#ffe1cb" stroke="#27364d" strokeWidth="4" />

        {/* Rosy Cheeks */}
        <ellipse cx="116" cy="128" rx="10" ry="6" fill="#ff9f9f" fillOpacity="0.55" />
        <ellipse cx="200" cy="128" rx="10" ry="6" fill="#ff9f9f" fillOpacity="0.55" />

        {/* Bushy Gray Eyebrows */}
        <path d="M110 82 Q128 72 146 80" fill="none" stroke="#b9c8db" strokeWidth="8" strokeLinecap="round" />
        <path d="M170 80 Q188 72 206 82" fill="none" stroke="#b9c8db" strokeWidth="8" strokeLinecap="round" />

        {/* Expressive Blinking Eyes behind Glasses */}
        <g className="prof-blink" style={{ transformOrigin: '158px 104px' }}>
          <ellipse cx="132" cy="104" rx="10" ry="12" fill="#ffffff" stroke="#27364d" strokeWidth="2.5" />
          <circle cx="134" cy="105" r="5.5" fill="#27364d" />
          <circle cx="136" cy="102" r="2" fill="#ffffff" />

          <ellipse cx="184" cy="104" rx="10" ry="12" fill="#ffffff" stroke="#27364d" strokeWidth="2.5" />
          <circle cx="182" cy="105" r="5.5" fill="#27364d" />
          <circle cx="184" cy="102" r="2" fill="#ffffff" />
        </g>

        {/* Thick Bright-Blue Cartoon Glasses */}
        <g>
          <rect
            x="108"
            y="88"
            width="44"
            height="32"
            rx="12"
            fill="#8fd3ff"
            fillOpacity="0.22"
            stroke="#2f80ed"
            strokeWidth="5"
          />
          <rect
            x="164"
            y="88"
            width="44"
            height="32"
            rx="12"
            fill="#8fd3ff"
            fillOpacity="0.22"
            stroke="#2f80ed"
            strokeWidth="5"
          />
          <path d="M152 102 Q158 96 164 102" fill="none" stroke="#2f80ed" strokeWidth="4.5" />
          <line x1="96" y1="100" x2="108" y2="100" stroke="#2f80ed" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="208" y1="100" x2="220" y2="100" stroke="#2f80ed" strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* Friendly Nose */}
        <ellipse cx="158" cy="118" rx="12" ry="9" fill="#f7c09e" stroke="#27364d" strokeWidth="3" />

        {/* Cheerful Smile (animates when Dr. Nomen is speaking) */}
        <path
          d="M138 144 Q158 164 178 144 Z"
          fill="#ff8585"
          stroke="#27364d"
          strokeWidth="3.2"
          strokeLinejoin="round"
          className={isSpeaking ? 'nomen-mouth-talk' : ''}
        />

        {/* Fluffy Gray Mustache */}
        <path
          d="M158 130 C142 124 124 132 114 146 C128 148 146 144 158 139 C170 144 188 148 202 146 C192 132 174 124 158 130 Z"
          fill="#e2eaf4"
          stroke="#27364d"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />

        {/* Front Hair Waves */}
        <path
          d="M98 76 C114 52 142 48 158 60 C174 48 202 52 218 76 C200 62 178 64 158 72 C138 64 116 62 98 76 Z"
          fill="#eef4fb"
          stroke="#27364d"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function NomenclatureBannerPicture() {
  return (
    <svg viewBox="0 0 260 110" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="nomBannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d9f7ea" />
          <stop offset="55%" stopColor="#e8f6ff" />
          <stop offset="100%" stopColor="#fff6df" />
        </linearGradient>
      </defs>
      <rect width="260" height="110" fill="url(#nomBannerBg)" />
      {/* Soft radial highlight */}
      <circle cx="72" cy="54" r="46" fill="#ffffff" fillOpacity="0.65" />

      {/* Tall Sky Flask */}
      <g transform="translate(26, 8)">
        <path
          d="M22 6 L34 6 L34 26 L50 66 Q53 74 42 76 L14 76 Q3 74 6 66 L22 26 Z"
          fill="#ffffff"
          stroke="#2f80ed"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M13 48 Q28 43 43 48 L48 67 Q49 72 41 73 L15 73 Q7 72 8 67 Z" fill="#8fd3ff" />
        <circle cx="24" cy="59" r="3" fill="#ffffff" />
        <circle cx="34" cy="65" r="2.2" fill="#ffffff" />
      </g>

      {/* Round Mint Flask */}
      <g transform="translate(80, 16)">
        <rect x="17" y="4" width="12" height="16" rx="3" fill="#ffffff" stroke="#3c9d78" strokeWidth="2.6" />
        <circle cx="23" cy="44" r="24" fill="#ffffff" stroke="#3c9d78" strokeWidth="2.8" />
        <path d="M4 46 Q23 39 42 46 A21 21 0 0 1 4 46 Z" fill="#63d2a4" fillOpacity="0.85" />
        <circle cx="19" cy="52" r="2.6" fill="#ffffff" />
      </g>

      {/* Formula Tag Card */}
      <g transform="translate(138, 10) rotate(2.5)">
        <rect x="0" y="0" width="102" height="62" rx="10" fill="#ffffff" stroke="#ffd45e" strokeWidth="3" />
        <rect x="10" y="9" width="38" height="14" rx="4" fill="#ffd45e" />
        <text x="29" y="19" textAnchor="middle" fill="#27364d" fontSize="8" fontWeight="800" fontFamily="sans-serif">
          FORMULA
        </text>
        <text x="51" y="42" textAnchor="middle" fill="#27364d" fontSize="18" fontWeight="800" fontFamily="monospace">
          Fe₂O₃
        </text>
        <text x="51" y="55" textAnchor="middle" fill="#2f80ed" fontSize="8.5" fontWeight="700" fontFamily="sans-serif">
          iron (III) oxide
        </text>
      </g>

      {/* Glossy diagonal sheen */}
      <polygon points="0,0 130,0 70,110 0,110" fill="#ffffff" fillOpacity="0.22" />
    </svg>
  );
}

export function RealLifeBannerPicture() {
  return (
    <svg viewBox="0 0 260 110" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="realBannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff6df" />
          <stop offset="50%" stopColor="#d9f7ea" />
          <stop offset="100%" stopColor="#e6dcff" />
        </linearGradient>
      </defs>
      <rect width="260" height="110" fill="url(#realBannerBg)" />
      <circle cx="188" cy="56" r="44" fill="#ffffff" fillOpacity="0.6" />

      {/* Sparkling Water Drop */}
      <g transform="translate(36, 16)">
        <path
          d="M34 6 C34 6 62 40 62 58 C62 74 49 86 34 86 C19 86 6 74 6 58 C6 40 34 6 34 6 Z"
          fill="#8fd3ff"
          stroke="#2f80ed"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M22 46 Q18 60 25 71" fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
        <circle cx="25" cy="36" r="3" fill="#ffffff" />
      </g>

      {/* Healthy Mint Green Plant Sprout */}
      <g transform="translate(124, 16)">
        {/* Pot / Soil Badge */}
        <path
          d="M24 68 L64 68 L58 88 L30 88 Z"
          fill="#ffd45e"
          stroke="#27364d"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path d="M44 68 L44 34" stroke="#2f855a" strokeWidth="4.5" strokeLinecap="round" />
        <path
          d="M44 48 C22 48 14 32 18 20 C32 20 44 32 44 48 Z"
          fill="#68d391"
          stroke="#2f855a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M44 40 C66 40 74 24 70 12 C56 12 44 24 44 40 Z"
          fill="#9ae6b4"
          stroke="#2f855a"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      </g>

      {/* Small Formula Pill Labels inside illustration */}
      <g transform="translate(194, 24)">
        <rect x="0" y="0" width="54" height="22" rx="6" fill="#ffffff" stroke="#8fd3ff" strokeWidth="2" />
        <text x="27" y="15" textAnchor="middle" fill="#27364d" fontSize="10" fontWeight="800" fontFamily="monospace">
          KCl
        </text>
        <rect x="-8" y="34" width="66" height="22" rx="6" fill="#ffffff" stroke="#ffd45e" strokeWidth="2" />
        <text x="25" y="49" textAnchor="middle" fill="#27364d" fontSize="9.5" fontWeight="800" fontFamily="monospace">
          Al₂(SO₄)₃
        </text>
      </g>

      {/* Glossy diagonal sheen */}
      <polygon points="0,0 135,0 75,110 0,110" fill="#ffffff" fillOpacity="0.22" />
    </svg>
  );
}

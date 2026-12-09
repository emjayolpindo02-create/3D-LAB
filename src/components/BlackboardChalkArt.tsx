export function BlackboardChalkArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 860"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none select-none absolute inset-0 w-full h-full z-0 hidden sm:block"
    >
      <defs>
        <filter id="chalkRough" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.2" />
        </filter>
      </defs>

      <g filter="url(#chalkRough)" strokeLinecap="round" strokeLinejoin="round">
        {/* TOP-LEFT: Bohr Atom Model + Label */}
        <g transform="translate(155, 165)" opacity="0.58">
          <ellipse
            cx="0"
            cy="0"
            rx="78"
            ry="28"
            transform="rotate(-28)"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="78"
            ry="28"
            transform="rotate(32)"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="2"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="78"
            ry="28"
            transform="rotate(90)"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />
          {/* Nucleus */}
          <circle cx="-5" cy="-4" r="7" fill="#fde68a" fillOpacity="0.45" stroke="#fde68a" strokeWidth="1.6" />
          <circle cx="6" cy="-2" r="7" fill="#bae6fd" fillOpacity="0.4" stroke="#bae6fd" strokeWidth="1.6" />
          <circle cx="0" cy="6" r="7" fill="#f8fafc" fillOpacity="0.35" stroke="#f8fafc" strokeWidth="1.6" />
          {/* Electrons */}
          <circle cx="66" cy="-35" r="4.5" fill="#bae6fd" />
          <circle cx="-58" cy="40" r="4.5" fill="#fde68a" />
          <circle cx="0" cy="-78" r="4.5" fill="#a7f3d0" />
          <text
            x="0"
            y="102"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="15"
            fontFamily="Georgia, serif"
            fontStyle="italic"
          >
            Atom: Z = p⁺ = e⁻
          </text>
        </g>

        {/* MID-LEFT: Criss-Cross Chemical Writing + Erlenmeyer Flask */}
        <g transform="translate(65, 340)" opacity="0.55">
          <text
            x="0"
            y="0"
            fill="#fde68a"
            fontSize="17"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            Rule 1 · Criss-Cross
          </text>
          <text x="12" y="34" fill="#bae6fd" fontSize="22" fontWeight="700" fontFamily="monospace">
            Mg²⁺
          </text>
          <text x="86" y="34" fill="#f8fafc" fontSize="20" fontFamily="monospace">
            +
          </text>
          <text x="112" y="34" fill="#a7f3d0" fontSize="22" fontWeight="700" fontFamily="monospace">
            PO₄³⁻
          </text>
          {/* Crossed Chalk Arrows */}
          <line x1="48" y1="42" x2="128" y2="78" stroke="#bae6fd" strokeWidth="2" strokeDasharray="4 3" />
          <line x1="128" y1="42" x2="48" y2="78" stroke="#a7f3d0" strokeWidth="2" strokeDasharray="4 3" />
          <text x="26" y="106" fill="#f8fafc" fontSize="22" fontWeight="700" fontFamily="monospace">
            → Mg₃(PO₄)₂
          </text>

          {/* Erlenmeyer Flask Sketch */}
          <g transform="translate(36, 150)">
            <path
              d="M28 0 L52 0 M33 0 L33 34 L8 92 Q4 102 15 104 L65 104 Q76 102 72 92 L47 34 L47 0"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2.4"
            />
            <path
              d="M17 72 Q40 66 63 72 L70 92 Q72 98 63 99 L17 99 Q8 98 10 92 Z"
              fill="#a7f3d0"
              fillOpacity="0.18"
              stroke="#a7f3d0"
              strokeWidth="1.8"
            />
            <circle cx="32" cy="84" r="3" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
            <circle cx="46" cy="79" r="2.2" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
            <circle cx="40" cy="54" r="2.5" fill="none" stroke="#bae6fd" strokeWidth="1.4" />
            <circle cx="43" cy="22" r="2" fill="none" stroke="#bae6fd" strokeWidth="1.4" />
          </g>
        </g>

        {/* BOTTOM-LEFT: Iron Periodic Tile + Dual Nomenclature Chalk Notes */}
        <g transform="translate(80, 645)" opacity="0.52">
          <rect
            x="0"
            y="0"
            width="106"
            height="108"
            rx="6"
            fill="none"
            stroke="#fde68a"
            strokeWidth="2.2"
          />
          <text x="10" y="22" fill="#fde68a" fontSize="14" fontFamily="monospace">
            26
          </text>
          <text x="96" y="22" textAnchor="end" fill="#bae6fd" fontSize="13" fontFamily="monospace">
            +2, +3
          </text>
          <text
            x="53"
            y="62"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="34"
            fontWeight="700"
            fontFamily="Georgia, serif"
          >
            Fe
          </text>
          <text x="53" y="83" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="sans-serif">
            Iron · 55.85
          </text>
          <text x="53" y="99" textAnchor="middle" fill="#a7f3d0" fontSize="11" fontFamily="Georgia, serif" fontStyle="italic">
            ferrum
          </text>

          <text x="128" y="34" fill="#e2e8f0" fontSize="15" fontFamily="monospace">
            FeS · iron (II) sulfide
          </text>
          <text x="128" y="60" fill="#bae6fd" fontSize="15" fontFamily="monospace">
            Fe₂S₃ · iron (III) sulfide
          </text>
          <text x="128" y="88" fill="#fde68a" fontSize="14" fontFamily="Georgia, serif" fontStyle="italic">
            Stock first, then -ous / -ic
          </text>
        </g>

        {/* TOP-RIGHT: Benzene Ring + Water Geometry + Balanced Equation */}
        <g transform="translate(1155, 118)" opacity="0.56">
          {/* Benzene Hexagon */}
          <polygon
            points="52,0 95,25 95,75 52,100 9,75 9,25"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2.2"
          />
          <circle
            cx="52"
            cy="50"
            r="26"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.8"
            strokeDasharray="6 4"
          />
          <text x="52" y="122" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontFamily="monospace">
            C₆H₆ (Benzene)
          </text>

          {/* H2O Bent Structure */}
          <g transform="translate(132, 34)">
            <text x="42" y="18" textAnchor="middle" fill="#fde68a" fontSize="22" fontWeight="700" fontFamily="monospace">
              O
            </text>
            <line x1="30" y1="24" x2="10" y2="52" stroke="#e2e8f0" strokeWidth="2.2" />
            <line x1="54" y1="24" x2="74" y2="52" stroke="#e2e8f0" strokeWidth="2.2" />
            <text x="4" y="70" textAnchor="middle" fill="#e2e8f0" fontSize="18" fontFamily="monospace">
              H
            </text>
            <text x="80" y="70" textAnchor="middle" fill="#e2e8f0" fontSize="18" fontFamily="monospace">
              H
            </text>
            <text x="42" y="92" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontFamily="Georgia, serif">
              104.5° · H₂O (neutral)
            </text>
          </g>
        </g>

        {/* MID-RIGHT: Acids, Covalent Formula Writing & Beaker / Test Tubes */}
        <g transform="translate(1110, 325)" opacity="0.55">
          <text x="0" y="0" fill="#a7f3d0" fontSize="16" fontWeight="700" fontFamily="Georgia, serif">
            Chemical Reactions &amp; Acids
          </text>
          <text x="0" y="30" fill="#f8fafc" fontSize="17" fontFamily="monospace">
            2H₂ + O₂ → 2H₂O + ΔH
          </text>
          <text x="0" y="58" fill="#fde68a" fontSize="16" fontFamily="monospace">
            HCl(aq) : hydrochloric acid
          </text>
          <text x="0" y="84" fill="#bae6fd" fontSize="16" fontFamily="monospace">
            H₂SO₄  : sulfuric acid (-ate→-ic)
          </text>
          <text x="0" y="110" fill="#e2e8f0" fontSize="16" fontFamily="monospace">
            N₂O₅   : dinitrogen pentoxide
          </text>

          {/* Lab Beaker + Test Tubes */}
          <g transform="translate(135, 140)">
            {/* Beaker */}
            <path
              d="M0 10 L8 10 L8 95 Q8 102 16 102 L72 102 Q80 102 80 95 L80 10 L88 10"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="2.3"
            />
            <line x1="16" y1="36" x2="32" y2="36" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="16" y1="56" x2="28" y2="56" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="16" y1="76" x2="32" y2="76" stroke="#e2e8f0" strokeWidth="1.5" />
            <path
              d="M10 64 Q44 58 78 64 L78 96 Q78 100 72 100 L16 100 Q10 100 10 96 Z"
              fill="#bae6fd"
              fillOpacity="0.18"
              stroke="#bae6fd"
              strokeWidth="1.6"
            />

            {/* Two Test Tubes Next to Beaker */}
            <g transform="translate(105, 8)">
              <rect x="0" y="0" width="18" height="86" rx="9" fill="none" stroke="#e2e8f0" strokeWidth="2" />
              <line x1="-3" y1="0" x2="21" y2="0" stroke="#e2e8f0" strokeWidth="2.2" />
              <rect x="2" y="48" width="14" height="36" rx="7" fill="#fde68a" fillOpacity="0.22" />

              <rect x="30" y="10" width="18" height="76" rx="9" fill="none" stroke="#e2e8f0" strokeWidth="2" />
              <line x1="27" y1="10" x2="51" y2="10" stroke="#e2e8f0" strokeWidth="2.2" />
              <rect x="32" y="42" width="14" height="42" rx="7" fill="#a7f3d0" fillOpacity="0.22" />
            </g>
          </g>
        </g>

        {/* BOTTOM-RIGHT: Mole Constant & Oxidation Balance */}
        <g transform="translate(1110, 650)" opacity="0.52">
          <text x="0" y="0" fill="#fde68a" fontSize="16" fontFamily="Georgia, serif" fontStyle="italic">
            Nₐ = 6.022 × 10²³ mol⁻¹
          </text>
          <text x="0" y="28" fill="#e2e8f0" fontSize="15" fontFamily="monospace">
            Σ(oxidation no.) = 0
          </text>
          <text x="0" y="54" fill="#bae6fd" fontSize="15" fontFamily="monospace">
            Pb(NO₃)₂ → lead (II) nitrate
          </text>
          <text x="0" y="80" fill="#a7f3d0" fontSize="15" fontFamily="monospace">
            pH = -log₁₀[H⁺]
          </text>
        </g>
      </g>
    </svg>
  );
}

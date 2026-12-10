import { useState } from 'react';
import { FlaskConical } from 'lucide-react';
import { GeneralTopicCard, SubtopicArtKind } from '../lab/homeTopicsData';

export function HeroProfessorFlaskStage() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[420px] flex items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-white via-sky-50/85 to-amber-50/75 border border-slate-200/90 shadow-sm px-4 pt-6">
      {/* Crisp Architectural Grid Backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 480 420"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55"
      >
        <defs>
          <pattern id="lightLabGrid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#cbd5e1" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="480" height="420" fill="url(#lightLabGrid)" />
        {/* Faint hexagonal benzene & orbital accents */}
        <polygon
          points="385,68 422,89 422,131 385,152 348,131 348,89"
          fill="none"
          stroke="#93c5fd"
          strokeWidth="1.5"
        />
        <circle cx="385" cy="110" r="20" fill="none" stroke="#93c5fd" strokeWidth="1.2" strokeDasharray="4 4" />
        <ellipse
          cx="92"
          cy="104"
          rx="48"
          ry="18"
          transform="rotate(-24 92 104)"
          fill="none"
          stroke="#fcd34d"
          strokeWidth="1.4"
        />
        <ellipse
          cx="92"
          cy="104"
          rx="48"
          ry="18"
          transform="rotate(32 92 104)"
          fill="none"
          stroke="#7dd3fc"
          strokeWidth="1.4"
        />
        <circle cx="92" cy="104" r="5" fill="#f59e0b" fillOpacity="0.65" />
      </svg>

      {/* Friendly Older Chemistry Professor Illustration (Attached Asset) */}
      <div className="relative z-10 flex items-end justify-center w-full max-w-[350px]">
        {!imgFailed ? (
          <img
            src={
              (
                window as unknown as {
                  __OFFLINE_ASSETS__?: { professorBanner?: string };
                }
              ).__OFFLINE_ASSETS__?.professorBanner || '/assets/aistudio/images__3__c4764c1a.jpg'
            }
            alt="Friendly older chemistry professor in a white lab coat and glasses waving beside a bubbling laboratory flask"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-[245px] sm:w-[278px] h-auto object-contain mix-blend-multiply select-none drop-shadow-[0_10px_18px_rgba(15,23,42,0.08)]"
          />
        ) : (
          <div className="w-[245px] h-[340px] flex flex-col items-center justify-center rounded-xl bg-sky-50 border border-sky-200 text-sky-800 p-6 text-center gap-3">
            <FlaskConical className="w-12 h-12 text-sky-600" />
            <span className="font-display font-bold uppercase text-sm tracking-wide">
              Professor Nomen
            </span>
          </div>
        )}

        {/* Bubbling Erlenmeyer Flask Held / Positioned at Professor's Hand */}
        <svg
          aria-hidden="true"
          viewBox="0 0 124 148"
          className="w-[96px] sm:w-[114px] h-auto -ml-14 sm:-ml-16 mb-8 sm:mb-10 shrink-0 drop-shadow-[0_8px_14px_rgba(2,132,199,0.2)]"
        >
          {/* Floating reagent bubbles */}
          <circle cx="62" cy="24" r="5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.8" className="bb-float" />
          <circle cx="77" cy="14" r="3.5" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="49" cy="36" r="3" fill="#a7f3d0" stroke="#059669" strokeWidth="1.5" />

          {/* Glass Erlenmeyer Flask Outline */}
          <path
            d="M46 44 L78 44 M51 44 L51 74 L21 124 Q17 134 28 136 L96 136 Q107 134 103 124 L73 74 L73 44"
            fill="#ffffff"
            fillOpacity="0.88"
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Luminous Cyan-Emerald Solution */}
          <path
            d="M32 104 Q62 96 92 104 L100 123 Q102 130 93 131 L31 131 Q22 130 24 123 Z"
            fill="#0ea5e9"
            fillOpacity="0.28"
            stroke="#0284c7"
            strokeWidth="2.2"
          />
          {/* Graduations & Internal Bubbles */}
          <line x1="42" y1="92" x2="54" y2="92" stroke="#334155" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="36" y1="108" x2="48" y2="108" stroke="#0369a1" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="54" cy="117" r="4" fill="#ffffff" fillOpacity="0.85" stroke="#0284c7" strokeWidth="1.6" />
          <circle cx="71" cy="112" r="2.8" fill="#ffffff" fillOpacity="0.85" stroke="#0284c7" strokeWidth="1.5" />
          <circle cx="63" cy="86" r="2.5" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.4" />
        </svg>
      </div>
    </div>
  );
}

export function GeneralTopicBannerVisual({ id }: { id: GeneralTopicCard['id'] }) {
  if (id === 'nomenclature-overview') {
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36 bg-gradient-to-br from-sky-50 via-white to-indigo-50">
        <rect x="20" y="24" width="118" height="92" rx="10" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.8" />
        <text x="79" y="54" textAnchor="middle" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="Archivo, sans-serif">
          FORMULA
        </text>
        <text x="79" y="84" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          Fe₂O₃
        </text>
        <text x="79" y="103" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          Fe³⁺ + O²⁻
        </text>

        <path d="M148 70 L204 70" stroke="#d97706" strokeWidth="2.8" strokeLinecap="round" />
        <polygon points="204,63 218,70 204,77" fill="#d97706" />

        <rect x="224" y="24" width="118" height="92" rx="10" fill="#ffffff" stroke="#fde68a" strokeWidth="1.8" />
        <text x="283" y="54" textAnchor="middle" fill="#b45309" fontSize="12" fontWeight="700" fontFamily="Archivo, sans-serif">
          SYSTEMATIC NAME
        </text>
        <text x="283" y="82" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
          iron (III) oxide
        </text>
        <text x="283" y="102" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          Stock · ferric oxide
        </text>
      </svg>
    );
  }

  if (id === 'iupac-standards') {
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36 bg-gradient-to-br from-amber-50/70 via-white to-sky-50">
        <circle cx="96" cy="70" r="44" fill="#ffffff" stroke="#38bdf8" strokeWidth="1.8" />
        <ellipse cx="96" cy="70" rx="44" ry="18" fill="none" stroke="#0284c7" strokeWidth="1.4" />
        <ellipse cx="96" cy="70" rx="18" ry="44" fill="none" stroke="#0284c7" strokeWidth="1.4" />
        <circle cx="96" cy="70" r="6" fill="#f59e0b" />

        <rect x="166" y="24" width="170" height="40" rx="8" fill="#fef2f2" stroke="#fca5a5" strokeWidth="1.6" />
        <text x="180" y="42" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="Archivo, sans-serif">
          IUPAC RED BOOK
        </text>
        <text x="180" y="57" fill="#475569" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          Inorganic Salts, Acids &amp; Ions
        </text>

        <rect x="166" y="76" width="170" height="40" rx="8" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.6" />
        <text x="180" y="94" fill="#1e40af" fontSize="11" fontWeight="700" fontFamily="Archivo, sans-serif">
          IUPAC BLUE BOOK
        </text>
        <text x="180" y="109" fill="#475569" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          Organic Chains &amp; Functional Groups
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 140" className="w-full h-36 bg-gradient-to-br from-emerald-50/75 via-white to-amber-50/70">
      <rect x="22" y="26" width="144" height="88" rx="10" fill="#ffffff" stroke="#6ee7b7" strokeWidth="1.8" />
      <text x="94" y="48" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
        EXHALED · NON-TOXIC
      </text>
      <text x="94" y="78" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        CO₂
      </text>
      <text x="94" y="100" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
        carbon dioxide
      </text>

      <rect x="194" y="26" width="144" height="88" rx="10" fill="#ffffff" stroke="#fda4af" strokeWidth="1.8" />
      <text x="266" y="48" textAnchor="middle" fill="#be123c" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
        TOXIC · MONITORED
      </text>
      <text x="266" y="78" textAnchor="middle" fill="#0f172a" fontSize="22" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
        CO
      </text>
      <text x="266" y="100" textAnchor="middle" fill="#334155" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
        carbon monoxide
      </text>
    </svg>
  );
}

export function SubtopicCardVisual({ kind }: { kind: SubtopicArtKind }) {
  switch (kind) {
    case 'binary-ionic':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-sky-50 via-white to-blue-50">
          {/* Alternating Na+ / Cl- crystal lattice */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const x = 44 + c * 32;
              const y = 30 + r * 32;
              const isCation = (r + c) % 2 === 0;
              return (
                <g key={`${r}-${c}`}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isCation ? 10 : 12.5}
                    fill={isCation ? '#0284c7' : '#fbbf24'}
                    fillOpacity={isCation ? 0.2 : 0.35}
                    stroke={isCation ? '#0284c7' : '#d97706'}
                    strokeWidth="1.8"
                  />
                  <text
                    x={x}
                    y={y + 3.5}
                    textAnchor="middle"
                    fill="#0f172a"
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {isCation ? 'Na⁺' : 'Cl⁻'}
                  </text>
                </g>
              );
            }),
          )}
          <rect x="156" y="24" width="142" height="80" rx="8" fill="#ffffff" stroke="#bae6fd" strokeWidth="1.5" />
          <text x="227" y="50" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="700" fontFamily="Archivo, sans-serif">
            IONIC LATTICE
          </text>
          <text x="227" y="74" textAnchor="middle" fill="#0f172a" fontSize="18" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            Fe₂O₃ · NaCl
          </text>
          <text x="227" y="92" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
            iron (III) oxide
          </text>
        </svg>
      );

    case 'covalent':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
          {/* O=C=O linear molecule */}
          <line x1="62" y1="58" x2="114" y2="58" stroke="#4f46e5" strokeWidth="3" />
          <line x1="62" y1="68" x2="114" y2="68" stroke="#4f46e5" strokeWidth="3" />
          <line x1="146" y1="58" x2="198" y2="58" stroke="#4f46e5" strokeWidth="3" />
          <line x1="146" y1="68" x2="198" y2="68" stroke="#4f46e5" strokeWidth="3" />
          <circle cx="52" cy="63" r="19" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
          <text x="52" y="68" textAnchor="middle" fill="#1e1b4b" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            O
          </text>
          <circle cx="130" cy="63" r="21" fill="#cffafe" stroke="#0891b2" strokeWidth="2" />
          <text x="130" y="68" textAnchor="middle" fill="#083344" fontSize="15" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            C
          </text>
          <circle cx="208" cy="63" r="19" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2" />
          <text x="208" y="68" textAnchor="middle" fill="#1e1b4b" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            O
          </text>
          <rect x="236" y="28" width="72" height="72" rx="8" fill="#ffffff" stroke="#c7d2fe" strokeWidth="1.4" />
          <text x="272" y="52" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
            PREFIX
          </text>
          <text x="272" y="72" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            di- / tri-
          </text>
          <text x="272" y="88" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
            CO₂ · N₂O₅
          </text>
        </svg>
      );

    case 'polyatomic':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-violet-50 via-white to-sky-50">
          {/* Nitrate / Sulfate cluster inside brackets */}
          <path d="M38 26 L26 26 L26 102 L38 102" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
          <path d="M138 26 L150 26 L150 102 L138 102" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
          <line x1="88" y1="64" x2="88" y2="34" stroke="#64748b" strokeWidth="2.2" />
          <line x1="88" y1="64" x2="56" y2="84" stroke="#64748b" strokeWidth="2.2" />
          <line x1="88" y1="64" x2="120" y2="84" stroke="#64748b" strokeWidth="2.2" />
          <circle cx="88" cy="64" r="14" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
          <text x="88" y="69" textAnchor="middle" fill="#4c1d95" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            N
          </text>
          <circle cx="88" cy="34" r="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
          <circle cx="56" cy="84" r="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
          <circle cx="120" cy="84" r="10" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
          <text x="158" y="34" fill="#7c3aed" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            ⁻
          </text>
          <rect x="174" y="26" width="126" height="76" rx="8" fill="#ffffff" stroke="#ddd6fe" strokeWidth="1.5" />
          <text x="237" y="50" textAnchor="middle" fill="#6d28d9" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
            OXIDATION MATCH
          </text>
          <text x="237" y="72" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            Pb(NO₃)₂
          </text>
          <text x="237" y="89" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
            lead (II) nitrate
          </text>
        </svg>
      );

    case 'acids-bases':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-rose-50/75 via-white to-emerald-50/75">
          {/* Acid Flask H+ */}
          <path d="M52 24 L68 24 M55 24 L55 44 L36 88 Q34 94 42 96 L78 96 Q86 94 84 88 L65 44 L65 24" fill="#ffffff" stroke="#dc2626" strokeWidth="2.2" />
          <path d="M41 75 Q60 71 79 75 L82 89 Q83 93 77 94 L43 94 Q37 93 38 89 Z" fill="#fecaca" />
          <text x="60" y="114" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            H⁺ · H₂SO₄
          </text>

          {/* Base Beaker OH- */}
          <path d="M132 32 L136 32 L136 92 Q136 96 142 96 L178 96 Q184 96 184 92 L184 32 L188 32" fill="#ffffff" stroke="#059669" strokeWidth="2.2" />
          <rect x="138" y="64" width="44" height="30" rx="3" fill="#a7f3d0" />
          <text x="160" y="114" textAnchor="middle" fill="#065f46" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            OH⁻ · NaOH
          </text>

          {/* pH scale card */}
          <rect x="206" y="26" width="96" height="76" rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.5" />
          <text x="254" y="48" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
            ACID / BASE
          </text>
          <rect x="220" y="58" width="68" height="10" rx="5" fill="url(#phGradLight)" />
          <defs>
            <linearGradient id="phGradLight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="50%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <text x="254" y="88" textAnchor="middle" fill="#475569" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            pH 1 ← 7 → 14
          </text>
        </svg>
      );

    case 'organic-alkanes':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-emerald-50 via-white to-teal-50">
          {/* Butane/Pentane zig-zag carbon chain */}
          <polyline
            points="36,78 76,48 116,78 156,48 196,78"
            fill="none"
            stroke="#059669"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {[
            { x: 36, y: 78, n: 'C1' },
            { x: 76, y: 48, n: 'C2' },
            { x: 116, y: 78, n: 'C3' },
            { x: 156, y: 48, n: 'C4' },
            { x: 196, y: 78, n: 'C5' },
          ].map((pt) => (
            <g key={pt.n}>
              <circle cx={pt.x} cy={pt.y} r="11" fill="#ffffff" stroke="#059669" strokeWidth="2" />
              <text x={pt.x} y={pt.y + 3.5} textAnchor="middle" fill="#064e3b" fontSize="9.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                {pt.n}
              </text>
            </g>
          ))}
          <rect x="218" y="28" width="84" height="72" rx="8" fill="#ffffff" stroke="#a7f3d0" strokeWidth="1.5" />
          <text x="260" y="52" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
            ALKANE CHAIN
          </text>
          <text x="260" y="72" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            C₅H₁₂
          </text>
          <text x="260" y="88" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
            pentane
          </text>
        </svg>
      );

    case 'functional-groups':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-amber-50 via-white to-orange-50">
          {/* Carboxylic acid -COOH highlight */}
          <line x1="36" y1="74" x2="84" y2="74" stroke="#334155" strokeWidth="2.6" />
          <line x1="82" y1="68" x2="82" y2="38" stroke="#d97706" strokeWidth="2.6" />
          <line x1="88" y1="68" x2="88" y2="38" stroke="#d97706" strokeWidth="2.6" />
          <line x1="94" y1="78" x2="132" y2="96" stroke="#d97706" strokeWidth="2.6" />

          <circle cx="32" cy="74" r="14" fill="#f1f5f9" stroke="#475569" strokeWidth="1.8" />
          <text x="32" y="78" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            R
          </text>
          <circle cx="85" cy="74" r="14" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <text x="85" y="78" textAnchor="middle" fill="#92400e" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            C
          </text>
          <circle cx="85" cy="30" r="12" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.8" />
          <text x="85" y="34" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            O
          </text>
          <rect x="128" y="82" width="44" height="24" rx="12" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
          <text x="150" y="98" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            OH
          </text>

          <rect x="190" y="26" width="112" height="76" rx="8" fill="#ffffff" stroke="#fde68a" strokeWidth="1.5" />
          <text x="246" y="48" textAnchor="middle" fill="#b45309" fontSize="10" fontWeight="700" fontFamily="Archivo, sans-serif">
            PRIORITY SUFFIX
          </text>
          <text x="246" y="70" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
            -ol · -al · -oic
          </text>
          <text x="246" y="88" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
            OH · CHO · COOH
          </text>
        </svg>
      );

    case 'common-vs-systematic':
      return (
        <svg viewBox="0 0 320 128" className="w-full h-32 bg-gradient-to-br from-slate-100 via-white to-amber-50/70">
          <rect x="20" y="24" width="124" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <text x="82" y="46" textAnchor="middle" fill="#64748b" fontSize="9.5" fontWeight="700" fontFamily="Archivo, sans-serif">
            COMMON / TRADITIONAL
          </text>
          <text x="82" y="68" textAnchor="middle" fill="#334155" fontSize="12.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            ferrous sulfide
          </text>
          <text x="82" y="88" textAnchor="middle" fill="#64748b" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            water / ammonia
          </text>

          <path d="M148 64 L172 64" stroke="#0284c7" strokeWidth="2.4" />
          <polygon points="168,58 178,64 168,70" fill="#0284c7" />

          <rect x="180" y="24" width="120" height="80" rx="8" fill="#eff6ff" stroke="#93c5fd" strokeWidth="1.6" />
          <text x="240" y="46" textAnchor="middle" fill="#1d4ed8" fontSize="9.5" fontWeight="700" fontFamily="Archivo, sans-serif">
            IUPAC SYSTEMATIC
          </text>
          <text x="240" y="68" textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            iron (II) sulfide
          </text>
          <text x="240" y="88" textAnchor="middle" fill="#1e40af" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            oxidane / azane
          </text>
        </svg>
      );
  }
}

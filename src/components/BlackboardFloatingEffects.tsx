import { ChemFormula } from './ChemFormula';

interface FloatingFormulaItem {
  formula: string;
  positionClass: string;
  colorClass: string;
  sizeClass: string;
  duration: string;
  delay: string;
  mobileVisible?: boolean;
}

const FLOATING_FORMULAS: FloatingFormulaItem[] = [
  {
    formula: 'H2O',
    positionClass: 'top-[14%] left-[4%] sm:top-[17%] sm:left-[21%]',
    colorClass: 'text-sky-200/75',
    sizeClass: 'text-base sm:text-xl',
    duration: '6.8s',
    delay: '0s',
    mobileVisible: true,
  },
  {
    formula: 'NaCl',
    positionClass: 'top-[14%] right-[4%] sm:top-[22%] sm:right-[23%]',
    colorClass: 'text-amber-200/75',
    sizeClass: 'text-base sm:text-xl',
    duration: '7.4s',
    delay: '-1.6s',
    mobileVisible: true,
  },
  {
    formula: 'CO2',
    positionClass: 'bottom-[10%] left-[4%] sm:top-[51%] sm:bottom-auto sm:left-[20%]',
    colorClass: 'text-emerald-200/75',
    sizeClass: 'text-base sm:text-xl',
    duration: '6.4s',
    delay: '-2.8s',
    mobileVisible: true,
  },
  {
    formula: 'Fe2O3',
    positionClass: 'bottom-[10%] right-[4%] sm:top-[56%] sm:bottom-auto sm:right-[20%]',
    colorClass: 'text-sky-100/70',
    sizeClass: 'text-base sm:text-xl',
    duration: '7.8s',
    delay: '-0.9s',
    mobileVisible: true,
  },
  {
    formula: 'Ca(OH)2',
    positionClass: 'sm:top-[64%] sm:left-[21%]',
    colorClass: 'text-amber-100/70',
    sizeClass: 'text-lg',
    duration: '8.2s',
    delay: '-3.4s',
  },
  {
    formula: 'Al2(SO4)3',
    positionClass: 'sm:top-[69%] sm:right-[25%]',
    colorClass: 'text-emerald-100/70',
    sizeClass: 'text-lg',
    duration: '8.6s',
    delay: '-2.1s',
  },
  {
    formula: 'KCl',
    positionClass: 'md:top-[36%] md:left-[23%]',
    colorClass: 'text-slate-100/65',
    sizeClass: 'text-lg',
    duration: '6.6s',
    delay: '-4.2s',
  },
  {
    formula: 'NH4NO3',
    positionClass: 'md:top-[49%] md:right-[26.5%]',
    colorClass: 'text-sky-200/70',
    sizeClass: 'text-lg',
    duration: '7.6s',
    delay: '-1.2s',
  },
];

interface DriftingAtomProps {
  className: string;
  size: number;
  duration: string;
  delay: string;
}

function DriftingAtom({ className, size, duration, delay }: DriftingAtomProps) {
  return (
    <div
      className={`bb-atom-drift absolute ${className}`}
      style={{ animationDuration: duration, animationDelay: delay }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 96 96"
        fill="none"
        className="overflow-visible opacity-65"
      >
        {/* Nucleus */}
        <circle cx="48" cy="48" r="5" fill="#fde68a" fillOpacity="0.85" />
        <circle cx="44" cy="46" r="3" fill="#bae6fd" fillOpacity="0.8" />
        <circle cx="52" cy="50" r="3" fill="#a7f3d0" fillOpacity="0.8" />

        {/* Orbit 1 + Electron */}
        <g className="bb-orbit" style={{ transformOrigin: '48px 48px' }}>
          <ellipse
            cx="48"
            cy="48"
            rx="38"
            ry="14"
            transform="rotate(-26 48 48)"
            stroke="#bae6fd"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
          <circle cx="82" cy="31" r="3.2" fill="#bae6fd" />
        </g>

        {/* Orbit 2 + Electron */}
        <g className="bb-orbit-reverse" style={{ transformOrigin: '48px 48px' }}>
          <ellipse
            cx="48"
            cy="48"
            rx="38"
            ry="14"
            transform="rotate(34 48 48)"
            stroke="#fde68a"
            strokeWidth="1.5"
          />
          <circle cx="17" cy="27" r="3" fill="#fde68a" />
        </g>

        {/* Orbit 3 + Electron */}
        <g
          className="bb-orbit"
          style={{ transformOrigin: '48px 48px', animationDuration: '11s' }}
        >
          <ellipse
            cx="48"
            cy="48"
            rx="38"
            ry="14"
            transform="rotate(90 48 48)"
            stroke="#a7f3d0"
            strokeWidth="1.4"
            strokeDasharray="3 4"
          />
          <circle cx="48" cy="10" r="2.8" fill="#a7f3d0" />
        </g>
      </svg>
    </div>
  );
}

interface BubbleSpec {
  positionClass: string;
  sizeClass: string;
  duration: string;
  delay: string;
  mobileVisible?: boolean;
}

const RISING_BUBBLES: BubbleSpec[] = [
  // Left beaker / flask bubbles
  {
    positionClass: 'bottom-[10%] left-[8%] sm:bottom-[30%] sm:left-[7%]',
    sizeClass: 'w-2 h-2',
    duration: '4.4s',
    delay: '0s',
    mobileVisible: true,
  },
  {
    positionClass: 'bottom-[8%] left-[14%] sm:bottom-[31%] sm:left-[8.5%]',
    sizeClass: 'w-2.5 h-2.5',
    duration: '5.2s',
    delay: '-1.5s',
    mobileVisible: true,
  },
  {
    positionClass: 'sm:bottom-[29%] sm:left-[10%]',
    sizeClass: 'w-1.5 h-1.5',
    duration: '3.9s',
    delay: '-2.7s',
  },
  {
    positionClass: 'sm:bottom-[30%] sm:left-[6.2%]',
    sizeClass: 'w-3 h-3',
    duration: '5.8s',
    delay: '-3.6s',
  },
  // Right beaker / test-tube bubbles
  {
    positionClass: 'bottom-[10%] right-[8%] sm:bottom-[34%] sm:right-[13%]',
    sizeClass: 'w-2 h-2',
    duration: '4.6s',
    delay: '-0.8s',
    mobileVisible: true,
  },
  {
    positionClass: 'bottom-[8%] right-[14%] sm:bottom-[33%] sm:right-[15%]',
    sizeClass: 'w-2.5 h-2.5',
    duration: '5.4s',
    delay: '-2.4s',
    mobileVisible: true,
  },
  {
    positionClass: 'sm:bottom-[35%] sm:right-[7.5%]',
    sizeClass: 'w-2 h-2',
    duration: '4.2s',
    delay: '-1.9s',
  },
  {
    positionClass: 'sm:bottom-[34%] sm:right-[5.8%]',
    sizeClass: 'w-3 h-3',
    duration: '6.1s',
    delay: '-3.9s',
  },
];

export function BlackboardFloatingEffects() {
  return (
    <div
      aria-hidden="true"
      data-testid="blackboard-floating-layer"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Softly Floating Chemical Formulas (8 total on desktop, 4 on mobile) */}
      {FLOATING_FORMULAS.map((item) => (
        <span
          key={item.formula}
          data-testid="floating-formula"
          className={`bb-float absolute font-mono font-semibold tracking-tight ${item.colorClass} ${item.sizeClass} ${item.positionClass} ${
            item.mobileVisible ? 'block' : 'hidden sm:block'
          }`}
          style={{
            animationDuration: item.duration,
            animationDelay: item.delay,
          }}
        >
          <ChemFormula formula={item.formula} />
        </span>
      ))}

      {/* Slowly Drifting Atoms with Orbiting Electrons (3 on desktop, 1 on mobile) */}
      <DriftingAtom
        className="top-[9%] right-[16%] sm:top-[11%] sm:right-[27%]"
        size={58}
        duration="12s"
        delay="0s"
      />
      <DriftingAtom
        className="hidden sm:block top-[11%] left-[27%]"
        size={64}
        duration="14s"
        delay="-3.5s"
      />
      <DriftingAtom
        className="hidden md:block bottom-[10%] right-[28%]"
        size={56}
        duration="13s"
        delay="-6.2s"
      />

      {/* Rising Beaker Bubbles (8 on desktop, 4 on mobile) */}
      {RISING_BUBBLES.map((b, idx) => (
        <span
          key={idx}
          className={`bb-bubble-rise absolute rounded-full border border-emerald-200/55 bg-emerald-100/15 ${b.sizeClass} ${b.positionClass} ${
            b.mobileVisible ? 'block' : 'hidden sm:block'
          }`}
          style={{
            animationDuration: b.duration,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
}

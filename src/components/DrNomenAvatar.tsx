import type { DrNomenGesture } from '../lab/videoLessonsData';

interface DrNomenAvatarProps {
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  gesture?: DrNomenGesture;
  showNameTag?: boolean;
}

export function DrNomenSoundWave({ active }: { active: boolean }) {
  return (
    <svg
      width="24"
      height="18"
      viewBox="0 0 24 18"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="4"
        width="3.5"
        height="11"
        rx="1.75"
        fill={active ? '#2f80ed' : '#94b8e6'}
        className={active ? 'nomen-wave-bar' : ''}
        style={{ animationDelay: '0ms' }}
      />
      <rect
        x="8"
        y="2"
        width="3.5"
        height="14"
        rx="1.75"
        fill={active ? '#2f80ed' : '#94b8e6'}
        className={active ? 'nomen-wave-bar' : ''}
        style={{ animationDelay: '140ms' }}
      />
      <rect
        x="14"
        y="5"
        width="3.5"
        height="10"
        rx="1.75"
        fill={active ? '#2f80ed' : '#94b8e6'}
        className={active ? 'nomen-wave-bar' : ''}
        style={{ animationDelay: '260ms' }}
      />
      <rect
        x="20"
        y="6"
        width="3"
        height="8"
        rx="1.5"
        fill={active ? '#ffd45e' : '#b7d4f6'}
        className={active ? 'nomen-wave-bar' : ''}
        style={{ animationDelay: '90ms' }}
      />
    </svg>
  );
}

export function DrNomenAvatar({
  isSpeaking = false,
  size = 'md',
  gesture = 'idle',
  showNameTag = true,
}: DrNomenAvatarProps) {
  const dimClass =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
        ? 'w-28 h-28 sm:w-36 sm:h-36'
        : 'w-16 h-16 sm:w-20 sm:h-20';

  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <div
        className={`${dimClass} relative rounded-2xl bg-[#e8f6ff] border-2 ${
          isSpeaking ? 'border-[#2f80ed] ring-2 ring-[#ffd45e]' : 'border-[#8fd3ff]'
        } shadow-xs overflow-hidden flex items-end justify-center`}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          {/* Coat Shoulders */}
          <path
            d="M16 120 Q20 92 40 90 L80 90 Q100 92 104 120 Z"
            fill="#ffffff"
            stroke="#27364d"
            strokeWidth="3"
          />
          <polygon points="48,90 72,90 60,115" fill="#8fd3ff" stroke="#27364d" strokeWidth="2.5" />
          <polygon points="57,94 63,94 64,112 60,118 56,112" fill="#2f80ed" />

          {/* Hair Back */}
          <path
            d="M24 52 C14 44 18 28 30 26 C30 14 46 10 54 18 C62 8 78 12 82 24 C94 24 102 38 92 52 Z"
            fill="#dce6f2"
            stroke="#27364d"
            strokeWidth="2.8"
          />

          {/* Face */}
          <ellipse cx="60" cy="54" rx="28" ry="30" fill="#ffe1cb" stroke="#27364d" strokeWidth="2.8" />

          {/* Rosy Cheeks */}
          <ellipse cx="40" cy="61" rx="4.5" ry="2.8" fill="#ff9f9f" fillOpacity="0.6" />
          <ellipse cx="80" cy="61" rx="4.5" ry="2.8" fill="#ff9f9f" fillOpacity="0.6" />

          {/* Eyes + Glasses */}
          <circle cx="48" cy="49" r="3.4" fill="#27364d" />
          <circle cx="72" cy="49" r="3.4" fill="#27364d" />
          <rect
            x="37"
            y="41"
            width="20"
            height="15"
            rx="5"
            fill="#8fd3ff"
            fillOpacity="0.22"
            stroke="#2f80ed"
            strokeWidth="3"
          />
          <rect
            x="63"
            y="41"
            width="20"
            height="15"
            rx="5"
            fill="#8fd3ff"
            fillOpacity="0.22"
            stroke="#2f80ed"
            strokeWidth="3"
          />
          <line x1="57" y1="48" x2="63" y2="48" stroke="#2f80ed" strokeWidth="2.5" />

          {/* Nose */}
          <ellipse cx="60" cy="56" rx="5" ry="3.8" fill="#f7c09e" stroke="#27364d" strokeWidth="2" />

          {/* Animated Mouth */}
          <path
            d="M50 69 Q60 79 70 69 Z"
            fill="#ff7b7b"
            stroke="#27364d"
            strokeWidth="2.2"
            className={isSpeaking ? 'nomen-mouth-talk' : ''}
          />

          {/* Mustache */}
          <path
            d="M60 62 C52 59 42 63 38 70 C45 71 53 69 60 66 C67 69 75 71 82 70 C78 63 68 59 60 62 Z"
            fill="#e2eaf4"
            stroke="#27364d"
            strokeWidth="2.2"
          />

          {/* Front Hair */}
          <path
            d="M32 36 C40 24 52 22 60 28 C68 22 80 24 88 36 C78 30 68 30 60 34 C52 30 42 30 32 36 Z"
            fill="#eef4fb"
            stroke="#27364d"
            strokeWidth="2.2"
          />

          {/* Scene Gesture Props */}
          {gesture === 'wave' && (
            <g className="prof-wave" style={{ transformOrigin: '20px 96px' }}>
              <path
                d="M15 98 L16 74"
                stroke="#ffffff"
                strokeWidth="9"
                strokeLinecap="round"
              />
              <circle cx="16" cy="70" r="8.5" fill="#ffe1cb" stroke="#27364d" strokeWidth="2.4" />
              <path
                d="M7 61 Q12 53 20 55"
                fill="none"
                stroke="#2f80ed"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          )}
          {gesture === 'point' && (
            <g>
              <rect
                x="89"
                y="72"
                width="20"
                height="12"
                rx="6"
                fill="#ffe1cb"
                stroke="#27364d"
                strokeWidth="2.3"
              />
              <path
                d="M106 77 L116 77"
                stroke="#ffe1cb"
                strokeWidth="6"
                strokeLinecap="round"
              />
              <path
                d="M106 77 L116 77"
                stroke="#27364d"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </g>
          )}
          {gesture === 'thumbsUp' && (
            <g>
              <rect
                x="90"
                y="76"
                width="16"
                height="14"
                rx="5"
                fill="#ffe1cb"
                stroke="#27364d"
                strokeWidth="2.3"
              />
              <path
                d="M97 76 L97 64"
                stroke="#ffe1cb"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path
                d="M97 76 L97 64"
                stroke="#27364d"
                strokeWidth="2.3"
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>
      </div>

      {showNameTag && (
        <div className="flex flex-col items-start gap-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#2f80ed] text-[#ffffff] border border-[#8fd3ff] shadow-xs">
            <span className="font-display text-sm sm:text-base tracking-wide whitespace-nowrap">
              Dr. Nomen
            </span>
            <DrNomenSoundWave active={isSpeaking} />
          </div>
          <span className="text-xs sm:text-sm font-semibold text-[#4c5f7a]">
            {isSpeaking ? 'Speaking aloud...' : 'Voice Chemistry Guide'}
          </span>
        </div>
      )}
    </div>
  );
}

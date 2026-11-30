// Arayüz ikonları — çizgi stili, currentColor ile renklenir.

export function ChevronDownIcon({ size = 20 }) {
  return (
    <Svg size={size}>
      <path d="M6 9l6 6 6-6" />
    </Svg>
  );
}

export function CheckIcon({ size = 20 }) {
  return (
    <Svg size={size}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}

function Svg({ size = 20, children, fill = 'none' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill={fill}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const PlayIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M7 4.5v15l12.5-7.5z" />
  </Svg>
);

export const PlaySolidIcon = ({ size }) => (
  <Svg size={size} fill="currentColor">
    <path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l10.6-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" stroke="none" />
  </Svg>
);

export const PauseIcon = ({ size }) => (
  <Svg size={size} fill="currentColor">
    <rect x="6" y="5" width="4" height="14" rx="1.2" stroke="none" />
    <rect x="14" y="5" width="4" height="14" rx="1.2" stroke="none" />
  </Svg>
);

export const TimerIcon = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="13.5" r="7.5" />
    <path d="M12 10v3.5l2 1.5M9.5 2.5h5M19 6l-1.5 1.5" />
  </Svg>
);

export const TrophyIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
    <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M10 17h4l.5 3.5h-5z" />
  </Svg>
);

export const ChartIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M4 20h16M6.5 20v-6M11 20V9M15.5 20v-8M20 20V4" />
  </Svg>
);

export const GearIcon = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
  </Svg>
);

export const HelpIcon = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.4 9.2a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.4-2.6 4" />
    <circle cx="12" cy="17.2" r=".6" fill="currentColor" />
  </Svg>
);

export const PencilIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />
    <path d="m14.5 5.5 3 3" />
  </Svg>
);

export const EraserIcon = ({ size }) => (
  <Svg size={size}>
    <path d="m7 21-3.6-3.6a2 2 0 0 1 0-2.8L13.8 4.2a2 2 0 0 1 2.8 0l3.9 3.9a2 2 0 0 1 0 2.8L10.7 21z" />
    <path d="M7 21h13M8.5 10l6 6" />
  </Svg>
);

export const UndoIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </Svg>
);

export const RedoIcon = ({ size }) => (
  <Svg size={size}>
    <path d="m15 14 5-5-5-5" />
    <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
  </Svg>
);

export const BulbIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z" />
  </Svg>
);

export const SunIcon = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Svg>
);

export const MoonIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
  </Svg>
);

export const CloseIcon = ({ size }) => (
  <Svg size={size}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
);

export const LockIcon = ({ size }) => (
  <Svg size={size}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </Svg>
);

/** Logo: 2×2 kare, biri vurgu renginde */
export function LogoMark({ className = 'logo-mark' }) {
  return (
    <span className={className} aria-hidden="true">
      <span />
      <span className="accent" />
      <span />
      <span />
    </span>
  );
}

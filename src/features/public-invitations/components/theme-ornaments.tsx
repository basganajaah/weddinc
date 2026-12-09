type ThemeOrnamentProps = {
  className?: string;
};

export function ClassicCrest({
  groomInitial,
  brideInitial,
  className,
}: {
  groomInitial: string;
  brideInitial: string;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="72"
        viewBox="0 0 120 72"
        width="120"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse
          cx="60"
          cy="36"
          rx="42"
          ry="30"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <ellipse
          cx="60"
          cy="36"
          rx="37"
          ry="25"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="0.75"
        />
        <path
          d="M10 36H22M98 36H110"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeWidth="0.75"
        />
        <text
          fill="currentColor"
          fontFamily="var(--invitation-heading-font), serif"
          fontSize="17"
          fontStyle="italic"
          letterSpacing="0.08em"
          textAnchor="middle"
          x="60"
          y="42"
        >
          {groomInitial} &amp; {brideInitial}
        </text>
      </svg>
    </div>
  );
}

export function ClassicFiligreeDivider({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="16"
        viewBox="0 0 160 16"
        width="160"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 8H64M96 8H156"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="0.75"
        />
        <path
          d="M80 2L85 8L80 14L75 8L80 2Z"
          stroke="currentColor"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <circle cx="68" cy="8" fill="currentColor" fillOpacity="0.45" r="1.25" />
        <circle cx="92" cy="8" fill="currentColor" fillOpacity="0.45" r="1.25" />
      </svg>
    </div>
  );
}

export function BotanicalSprig({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="48"
        viewBox="0 0 140 48"
        width="140"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 38C40 24 72 16 126 14"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.55"
          strokeWidth="1.1"
        />
        <path
          d="M38 27C34 18 39 10 49 12C48 21 44 25 38 27Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <path
          d="M64 20C62 11 69 5 77 9C75 17 70 20 64 20Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <path
          d="M92 16C94 8 102 5 108 10C104 16 98 18 92 16Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeOpacity="0.55"
          strokeWidth="0.9"
        />
        <path
          d="M52 24C58 31 66 34 72 28C66 23 59 22 52 24Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
        <path
          d="M84 18C90 25 99 26 105 20C99 16 91 16 84 18Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="0.9"
        />
      </svg>
    </div>
  );
}

export function MinimalGeometricFrame({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 400 600"
        width="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          height="540"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1"
          width="340"
          x="30"
          y="30"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1"
          x1="30"
          x2="370"
          y1="110"
          y2="110"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1"
          x1="30"
          x2="370"
          y1="490"
          y2="490"
        />
      </svg>
    </div>
  );
}

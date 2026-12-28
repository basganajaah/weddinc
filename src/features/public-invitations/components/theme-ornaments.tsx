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
        height="76"
        viewBox="0 0 132 76"
        width="132"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse
          cx="66"
          cy="38"
          rx="42"
          ry="29"
          stroke="currentColor"
          strokeOpacity="0.62"
          strokeWidth="1.1"
        />
        <ellipse
          cx="66"
          cy="38"
          rx="36.5"
          ry="23.5"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeWidth="0.75"
        />
        {/* Top & bottom engraved finials */}
        <path
          d="M66 3L69.5 7.5L66 12L62.5 7.5L66 3Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeOpacity="0.68"
          strokeWidth="0.85"
        />
        <path
          d="M66 64L69.5 68.5L66 73L62.5 68.5L66 64Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeOpacity="0.68"
          strokeWidth="0.85"
        />
        {/* Symmetrical heritage side flourishes */}
        <path
          d="M6 38H20M112 38H126"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.52"
          strokeWidth="0.85"
        />
        <path
          d="M15 32.5C19 32.5 21 35 21 38C21 41 19 43.5 15 43.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        <path
          d="M117 32.5C113 32.5 111 35 111 38C111 41 113 43.5 117 43.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.8"
        />
        <circle cx="10" cy="38" fill="currentColor" fillOpacity="0.5" r="1.2" />
        <circle cx="122" cy="38" fill="currentColor" fillOpacity="0.5" r="1.2" />
        <text
          fill="currentColor"
          fontFamily="var(--invitation-heading-font), serif"
          fontSize="17.5"
          fontStyle="italic"
          letterSpacing="0.08em"
          textAnchor="middle"
          x="66"
          y="44"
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
        height="18"
        viewBox="0 0 180 18"
        width="180"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 9H64M116 9H176"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.48"
          strokeWidth="0.85"
        />
        {/* Scroll brackets */}
        <path
          d="M64 9C68 5 72 5 75 9C72 13 68 13 64 9Z"
          stroke="currentColor"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        <path
          d="M116 9C112 5 108 5 105 9C108 13 112 13 116 9Z"
          stroke="currentColor"
          strokeOpacity="0.58"
          strokeWidth="0.85"
        />
        {/* Central engraved double-diamond medallion */}
        <path
          d="M90 1.5L97 9L90 16.5L83 9L90 1.5Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1"
        />
        <path
          d="M90 5L93.5 9L90 13L86.5 9L90 5Z"
          fill="currentColor"
          fillOpacity="0.45"
        />
        <circle cx="56" cy="9" fill="currentColor" fillOpacity="0.55" r="1.25" />
        <circle cx="124" cy="9" fill="currentColor" fillOpacity="0.55" r="1.25" />
      </svg>
    </div>
  );
}

export function BotanicalSprig({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="52"
        viewBox="0 0 152 52"
        width="152"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Main organic vine stem */}
        <path
          d="M12 40C42 25 80 17 138 15"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.72"
          strokeWidth="1.2"
        />
        {/* Upper pressed leaves with central veins */}
        <path
          d="M36 29C31 18 37 9 48 11C47 21 43 26 36 29Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="0.95"
        />
        <path
          d="M37.5 27.5C40 21.5 43 16.5 46 13"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
        <path
          d="M65 21C62 10 70 4 80 8C77 17 72 21 65 21Z"
          fill="currentColor"
          fillOpacity="0.24"
          stroke="currentColor"
          strokeOpacity="0.74"
          strokeWidth="0.95"
        />
        <path
          d="M66.5 19.5C70 14.5 73.5 11.5 77.5 9.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
        <path
          d="M96 17C98 8 107 4 115 9C110 16 103 19 96 17Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeOpacity="0.72"
          strokeWidth="0.95"
        />
        <path
          d="M98 16C102.5 12.5 107 10.5 112 9.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
        {/* Lower counter-leaves */}
        <path
          d="M52 25C58 34 68 37 75 30C68 24 60 23 52 25Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeOpacity="0.64"
          strokeWidth="0.9"
        />
        <path
          d="M86 19C92 27 102 29 109 22C102 17 94 17 86 19Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeOpacity="0.64"
          strokeWidth="0.9"
        />
        {/* Delicate blossom buds & berries */}
        <circle cx="126" cy="12" fill="currentColor" fillOpacity="0.58" r="2.2" />
        <circle cx="133" cy="18.5" fill="currentColor" fillOpacity="0.44" r="1.7" />
        <circle cx="24" cy="31" fill="currentColor" fillOpacity="0.42" r="1.6" />
        <path
          d="M119 16.5C122 14 124 12.5 126 12"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.55"
          strokeWidth="0.8"
        />
      </svg>
    </div>
  );
}

export function TerracottaSunsetEmblem({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="56"
        viewBox="0 0 128 56"
        width="128"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer warm halo arch */}
        <path
          d="M28 40C28 20.1 44.1 4 64 4C83.9 4 100 20.1 100 40"
          stroke="currentColor"
          strokeDasharray="2 3"
          strokeOpacity="0.34"
          strokeWidth="0.9"
        />
        {/* Alternating radiating sunbeams */}
        <path
          d="M64 7V15M42 14.5L47 20.5M86 14.5L81 20.5M28 29L35.5 31.5M100 29L92.5 31.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.72"
          strokeWidth="1.2"
        />
        <path
          d="M52.5 10.5L54.5 16M75.5 10.5L73.5 16M34.5 21.5L39.5 24.5M93.5 21.5L88.5 24.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.46"
          strokeWidth="0.95"
        />
        {/* Setting half-sun disc */}
        <path
          d="M42 40C42 27.85 51.85 18 64 18C76.15 18 86 27.85 86 40H42Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeOpacity="0.82"
          strokeWidth="1.25"
        />
        {/* Inner glowing solar core */}
        <path
          d="M50 40C50 32.27 56.27 26 64 26C71.73 26 78 32.27 78 40H50Z"
          fill="currentColor"
          fillOpacity="0.26"
        />
        {/* Primary horizon line */}
        <path
          d="M6 40H122"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.78"
          strokeWidth="1.25"
        />
        {/* Stepped sunset reflection ripples */}
        <path
          d="M24 45.5H104"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.48"
          strokeWidth="1"
        />
        <path
          d="M42 50.5H86"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.32"
          strokeWidth="0.95"
        />
      </svg>
    </div>
  );
}

export function TerracottaPaperRule({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="16"
        viewBox="0 0 144 16"
        width="144"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left-anchored mini setting sun */}
        <path
          d="M4 12C4 7.58 7.58 4 12 4C16.42 4 20 7.58 20 12H4Z"
          fill="currentColor"
          fillOpacity="0.28"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.05"
        />
        <path
          d="M12 1V2.6M4.5 4.2L5.8 5.4M19.5 4.2L18.2 5.4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.58"
          strokeWidth="0.95"
        />
        {/* Horizon rule extending right */}
        <path
          d="M0 12H144"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.55"
          strokeWidth="1.1"
        />
        <path
          d="M0 15H34"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.34"
          strokeWidth="0.85"
        />
      </svg>
    </div>
  );
}

export function MidnightCelestialDivider({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="24"
        viewBox="0 0 200 24"
        width="200"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Celestial horizon lines */}
        <path
          d="M4 12H74M126 12H196"
          stroke="currentColor"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="0.85"
        />
        {/* Flanking 4-point mini stars */}
        <path
          d="M82 8.5L83 11L85.5 12L83 13L82 15.5L81 13L78.5 12L81 11L82 8.5Z"
          fill="currentColor"
          fillOpacity="0.72"
        />
        <path
          d="M118 8.5L119 11L121.5 12L119 13L118 15.5L117 13L114.5 12L117 11L118 8.5Z"
          fill="currentColor"
          fillOpacity="0.72"
        />
        {/* Central crescent moon */}
        <path
          d="M99.5 4.2C94.9 4.5 91.5 8.1 91.5 12.2C91.5 16.5 95.1 20 99.6 20C102.2 20 104.6 18.8 106 16.9C104.8 17.4 103.5 17.6 102.1 17.4C98.3 16.9 95.6 13.7 95.9 9.9C96.1 7.6 97.5 5.6 99.5 4.2Z"
          fill="currentColor"
          fillOpacity="0.32"
          stroke="currentColor"
          strokeOpacity="0.85"
          strokeWidth="0.95"
        />
        {/* 4-point North Star nestled beside crescent */}
        <path
          d="M105.5 5.5L106.7 8.8L110 10L106.7 11.2L105.5 14.5L104.3 11.2L101 10L104.3 8.8L105.5 5.5Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
        <circle cx="67" cy="12" fill="currentColor" fillOpacity="0.55" r="1.15" />
        <circle cx="133" cy="12" fill="currentColor" fillOpacity="0.55" r="1.15" />
      </svg>
    </div>
  );
}

export function MidnightStarField({ className }: ThemeOrnamentProps) {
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
        {/* Subtle constellation arcs */}
        <path
          d="M44 92L98 134L142 96"
          stroke="currentColor"
          strokeDasharray="2 5"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
        <path
          d="M274 446L334 402L362 468"
          stroke="currentColor"
          strokeDasharray="2 5"
          strokeOpacity="0.18"
          strokeWidth="0.8"
        />
        {/* Slender 4-point celestial sparkles */}
        <path
          d="M342 54L344.2 63.8L354 66L344.2 68.2L342 78L339.8 68.2L330 66L339.8 63.8L342 54Z"
          fill="currentColor"
          fillOpacity="0.46"
        />
        <path
          d="M52 468L53.8 475.2L61 477L53.8 478.8L52 486L50.2 478.8L43 477L50.2 475.2L52 468Z"
          fill="currentColor"
          fillOpacity="0.4"
        />
        <path
          d="M98 126L99.2 132.8L106 134L99.2 135.2L98 142L96.8 135.2L90 134L96.8 132.8L98 126Z"
          fill="currentColor"
          fillOpacity="0.34"
        />
        <path
          d="M334 395L335.1 400.9L341 402L335.1 403.1L334 409L332.9 403.1L327 402L332.9 400.9L334 395Z"
          fill="currentColor"
          fillOpacity="0.36"
        />
        {/* Starlight points */}
        <circle cx="44" cy="92" fill="currentColor" fillOpacity="0.34" r="1.4" />
        <circle cx="142" cy="96" fill="currentColor" fillOpacity="0.28" r="1.2" />
        <circle cx="290" cy="118" fill="currentColor" fillOpacity="0.26" r="1.2" />
        <circle cx="196" cy="186" fill="currentColor" fillOpacity="0.3" r="1.4" />
        <circle cx="64" cy="270" fill="currentColor" fillOpacity="0.24" r="1.2" />
        <circle cx="352" cy="252" fill="currentColor" fillOpacity="0.3" r="1.3" />
        <circle cx="274" cy="446" fill="currentColor" fillOpacity="0.32" r="1.3" />
        <circle cx="362" cy="468" fill="currentColor" fillOpacity="0.28" r="1.2" />
        <circle cx="212" cy="534" fill="currentColor" fillOpacity="0.32" r="1.4" />
        <circle cx="128" cy="518" fill="currentColor" fillOpacity="0.22" r="1.1" />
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
        {/* Outer architectural border */}
        <rect
          height="544"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1"
          width="344"
          x="28"
          y="28"
        />
        {/* Header & footer architectural index hairlines */}
        <line
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          x1="28"
          x2="372"
          y1="104"
          y2="104"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="0.9"
          x1="28"
          x2="372"
          y1="496"
          y2="496"
        />
        {/* Corner registration L-ticks */}
        <path
          d="M20 44V20H44M356 20H380V44M20 556V580H44M356 580H380V556"
          stroke="currentColor"
          strokeOpacity="0.44"
          strokeWidth="1.25"
        />
        {/* Subtle top & bottom center index ticks */}
        <line
          stroke="currentColor"
          strokeOpacity="0.38"
          strokeWidth="1"
          x1="200"
          x2="200"
          y1="20"
          y2="36"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.38"
          strokeWidth="1"
          x1="200"
          x2="200"
          y1="564"
          y2="580"
        />
      </svg>
    </div>
  );
}

export function MinimalEditorialRule({ className }: ThemeOrnamentProps) {
  return (
    <div aria-hidden="true" className={className}>
      <svg
        fill="none"
        height="10"
        viewBox="0 0 120 10"
        width="120"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          fill="currentColor"
          fillOpacity="0.72"
          height="4"
          width="4"
          x="0"
          y="3"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.6"
          strokeWidth="1"
          x1="10"
          x2="42"
          y1="5"
          y2="5"
        />
        <line
          stroke="currentColor"
          strokeOpacity="0.26"
          strokeWidth="1"
          x1="48"
          x2="120"
          y1="5"
          y2="5"
        />
      </svg>
    </div>
  );
}

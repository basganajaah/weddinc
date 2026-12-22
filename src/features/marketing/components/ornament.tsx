type MarketingOrnamentProps = {
  className?: string;
  width?: number;
};

/**
 * Slim gold divider used beneath marketing section headings.
 * Purely decorative.
 */
export function MarketingOrnament({
  className,
  width = 160,
}: MarketingOrnamentProps) {
  return (
    <span
      aria-hidden="true"
      className={className}
      style={{ display: "inline-flex", lineHeight: 0 }}
    >
      <svg
        fill="none"
        height="10"
        viewBox="0 0 160 10"
        width={width}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2 5H68M92 5H158"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <path
          d="M80 1L84 5L80 9L76 5L80 1Z"
          stroke="currentColor"
          strokeOpacity="0.8"
          strokeWidth="1"
        />
        <circle cx="71" cy="5" fill="currentColor" fillOpacity="0.6" r="1.1" />
        <circle cx="89" cy="5" fill="currentColor" fillOpacity="0.6" r="1.1" />
      </svg>
    </span>
  );
}

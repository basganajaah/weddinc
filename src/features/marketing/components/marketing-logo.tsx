import { SITE_NAME } from "../content/site";

type MarketingLogoProps = {
  variant?: "dark" | "light";
  className?: string;
};

/**
 * Weddinc wordmark with the brand mark, drawn from the existing logo shapes.
 * The mark colour adapts to dark sections and footers.
 */
export function MarketingLogo({
  variant = "dark",
  className,
}: MarketingLogoProps) {
  const stroke = variant === "light" ? "#f6efe4" : "#2e2a24";
  const diamond = variant === "light" ? "#d4b27f" : "#8a674e";

  return (
    <span className={`mk-logo mk-logo--${variant} ${className ?? ""}`}>
      <svg
        aria-hidden="true"
        className="mk-logo-mark"
        fill="none"
        height="22"
        viewBox="0 0 64 64"
        width="22"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="m8 17 7 34 17-22 17 22 7-34"
          stroke={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path d="m32 7 3.5 5.5L32 18l-3.5-5.5L32 7Z" fill={diamond} />
      </svg>
      <span className="mk-logo-text">{SITE_NAME}</span>
    </span>
  );
}

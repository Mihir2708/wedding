/**
 * RoyalFrame: double gold rule with carved paisley corners.
 * Corners keep their size while the rules stretch, so it fits any content.
 */

const corners = [
  "left-0 top-0",
  "right-0 top-0 -scale-x-100",
  "bottom-0 left-0 -scale-y-100",
  "bottom-0 right-0 -scale-100",
];

export default function RoyalFrame({ className = "", children }) {
  return (
    <div className={`relative bg-ivory/70 ${className}`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-2">
        <div className="absolute inset-0 border border-gold" />
        <div className="absolute inset-1.5 border border-gold/50" />
        {corners.map((position) => (
          <Corner key={position} className={position} />
        ))}
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}

function Corner({ className }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`absolute size-14 text-gold md:size-20 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    >
      <path d="M1 79V1H79" strokeWidth="2" />
      {/* Paisley (keri), the mango motif of Gujarati textiles */}
      <path
        d="M11 11C30 7 50 17 49 34C48 49 28 53 21 40C15 29 24 21 11 11Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path d="M25 16C36 17 44 24 43 34C42 43 30 45 26 37C23 30 29 24 25 16Z" />
      <path d="M36 27C39 31 39 35 35 38C31 35 32 31 36 27Z" fill="currentColor" />
      <path d="M48 14C56 9 65 12 71 7M14 48C9 56 12 65 7 71" />
      <g fill="currentColor" stroke="none">
        <path d="M54 12C56 18 62 20 67 18C64 13 59 11 54 12Z" />
        <path d="M12 54C18 56 20 62 18 67C13 64 11 59 12 54Z" />
        <circle cx="53" cy="53" r="2.2" />
        <circle cx="58" cy="45" r="1.4" />
        <circle cx="45" cy="58" r="1.4" />
      </g>
    </svg>
  );
}

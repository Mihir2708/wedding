/**
 * Ornament.jsx
 * Inline SVG decorative ornament for section breaks and headings.
 * Props: size ("sm" | "md" | "lg"), className
 */

export default function Ornament({ size = "md", className = "" }) {
  const sizes = { sm: 48, md: 72, lg: 96 };
  const w = sizes[size] ?? 72;

  return (
    <svg
      width={w}
      height={w * 0.5}
      viewBox="0 0 72 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`opacity-70 ${className}`}
      aria-hidden="true"
    >
      {/* Outer arcs */}
      <path
        d="M4 18 Q18 4 36 18 Q54 32 68 18"
        stroke="#c9a84c"
        strokeWidth="0.8"
        fill="none"
      />
      <path
        d="M4 18 Q18 32 36 18 Q54 4 68 18"
        stroke="#c9a84c"
        strokeWidth="0.8"
        fill="none"
      />
      {/* Central diamond */}
      <path
        d="M36 10 L40 18 L36 26 L32 18 Z"
        stroke="#c9a84c"
        strokeWidth="0.8"
        fill="none"
      />
      {/* End dots */}
      <circle cx="4" cy="18" r="1.5" fill="#c9a84c" />
      <circle cx="68" cy="18" r="1.5" fill="#c9a84c" />
      {/* Inner dots */}
      <circle cx="22" cy="12" r="1" fill="#c9a84c" opacity="0.5" />
      <circle cx="50" cy="12" r="1" fill="#c9a84c" opacity="0.5" />
      <circle cx="22" cy="24" r="1" fill="#c9a84c" opacity="0.5" />
      <circle cx="50" cy="24" r="1" fill="#c9a84c" opacity="0.5" />
    </svg>
  );
}

/**
 * Divider.jsx
 * Decorative gold ornament divider between sections.
 * Uses an inline SVG to avoid extra network requests.
 */

export default function Divider({ className = "" }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 py-2 px-6 ${className}`}
      aria-hidden="true"
    >
      {/* Left line */}
      <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[var(--color-gold-500)] opacity-60" />

      {/* Central lotus ornament */}
      <svg
        width="36"
        height="20"
        viewBox="0 0 36 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 opacity-80"
      >
        {/* Diamond */}
        <path
          d="M18 2L22 10L18 18L14 10Z"
          fill="none"
          stroke="#c9a84c"
          strokeWidth="1"
        />
        {/* Left petals */}
        <path
          d="M14 10C14 10 8 7 4 10"
          stroke="#c9a84c"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <path
          d="M14 10C14 10 8 13 4 10"
          stroke="#c9a84c"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        {/* Right petals */}
        <path
          d="M22 10C22 10 28 7 32 10"
          stroke="#c9a84c"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        <path
          d="M22 10C22 10 28 13 32 10"
          stroke="#c9a84c"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        {/* Dots */}
        <circle cx="2" cy="10" r="1" fill="#c9a84c" />
        <circle cx="34" cy="10" r="1" fill="#c9a84c" />
      </svg>

      {/* Right line */}
      <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[var(--color-gold-500)] opacity-60" />
    </div>
  );
}

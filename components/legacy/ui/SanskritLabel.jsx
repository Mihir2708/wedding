/**
 * SanskritLabel.jsx
 * Small centered two-line label: Devanagari text above, spaced English subtitle below.
 * Used at the top of each section as a cinematic scene identifier.
 */

export default function SanskritLabel({ devanagari, english, className = "" }) {
  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      {devanagari && (
        <span
          className="text-sm text-[var(--color-gold-400)] tracking-wider"
          style={{ fontFamily: "var(--font-devanagari)" }}
        >
          {devanagari}
        </span>
      )}
      {english && (
        <span
          className="text-[0.6rem] tracking-[0.3em] uppercase text-[var(--color-cream)]/50"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {english}
        </span>
      )}
    </div>
  );
}

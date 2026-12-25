/** Lotus between two tapering vines. Size it with a width class. */
export default function OrnamentDivider({ className = "" }) {
  return (
    <svg
      viewBox="0 0 320 40"
      className={`block h-auto text-gold ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Lotus */}
      <g fill="currentColor" fillOpacity="0.18">
        <path d="M160 30C149 30 137 26 130 17C141 16 152 20 160 30Z" />
        <path d="M160 30C171 30 183 26 190 17C179 16 168 20 160 30Z" />
        <path d="M160 30C150 26 143 18 142 9C152 12 159 20 160 30Z" />
        <path d="M160 30C170 26 177 18 178 9C168 12 161 20 160 30Z" />
        <path d="M160 30C153 22 153 11 160 3C167 11 167 22 160 30Z" />
      </g>
      <path d="M146 34Q160 38 174 34" />

      <Vine />
      <g transform="matrix(-1 0 0 1 320 0)">
        <Vine />
      </g>
    </svg>
  );
}

function Vine() {
  return (
    <>
      <path d="M8 24H92C104 24 110 16 104 12C99 9 94 14 98 18M92 24C104 25 112 24 122 22" />
      <g fill="currentColor" stroke="none">
        <circle cx="4" cy="24" r="1.8" />
        <path d="M78 24C74 19 68 18 63 19C66 23 72 25 78 24Z" />
        <path d="M58 24C54 28 49 29 44 28C47 25 53 23 58 24Z" />
        <circle cx="114" cy="17" r="1.6" />
      </g>
    </>
  );
}

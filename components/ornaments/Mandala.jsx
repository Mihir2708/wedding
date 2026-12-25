/** Line-drawn lotus mandala, used as a quiet halo behind headings and names. */

const rings = [
  { count: 8, d: "M0-18C10-32 9-46 0-58C-9-46-10-32 0-18Z", fill: 0.16 },
  { count: 16, d: "M0-60C9-72 8-84 0-96C-8-84-9-72 0-60Z", fill: 0.08 },
  { count: 16, offset: 11.25, d: "M0-82C7-92 7-104 0-114C-7-104-7-92 0-82Z", fill: 0 },
  { count: 32, d: "M0-122C6-130 5-138 0-146C-5-138-6-130 0-122Z", fill: 0.12 },
];

const circles = [14, 60, 118, 150, 156];

export default function Mandala({ className = "" }) {
  return (
    <svg
      viewBox="-176 -176 352 352"
      className={`block text-gold ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.8"
      aria-hidden="true"
    >
      {circles.map((radius) => (
        <circle key={radius} r={radius} />
      ))}
      {rings.map(({ count, offset = 0, d, fill }, ring) => (
        <g key={ring} fill="currentColor" fillOpacity={fill}>
          {Array.from({ length: count }, (_, i) => (
            <path
              key={i}
              d={d}
              transform={`rotate(${offset + (i * 360) / count})`}
            />
          ))}
        </g>
      ))}
      <g fill="currentColor" stroke="none">
        <circle r="5" />
        {Array.from({ length: 48 }, (_, i) => (
          <circle key={i} cy="-166" r="1.8" transform={`rotate(${i * 7.5})`} />
        ))}
      </g>
    </svg>
  );
}

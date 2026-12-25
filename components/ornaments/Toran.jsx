/**
 * Toran: the asopalav-leaf and marigold garland hung over a Gujarati doorway.
 * Repeats across its container, so it keeps its scale at any width.
 */

const TILE = 120;

export default function Toran({ className = "", tiles = 16 }) {
  return (
    <div
      className={`flex justify-center overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${TILE * tiles} 96`}
        width={TILE * tiles}
        height="96"
        className="shrink-0"
      >
        <defs>
          <g id="toran-leaf">
            <path
              d="M0 0C8 12 9 34 0 52C-9 34-8 12 0 0Z"
              fill="#2f5b45"
              stroke="#5d8a63"
              strokeWidth="0.8"
            />
            <path d="M0 4V46" stroke="#5d8a63" strokeWidth="0.8" />
          </g>
          <g id="toran-marigold">
            <circle r="8" fill="#b96a22" />
            <circle r="7" fill="none" stroke="#d98b35" strokeWidth="3" strokeDasharray="2.6 1.8" />
            <circle r="3.4" fill="#f1d28a" />
          </g>
          <g id="toran-tile">
            <path
              d="M0 8Q60 44 120 8"
              fill="none"
              stroke="#d4af62"
              strokeWidth="1.5"
            />
            <use href="#toran-leaf" x="20" y="18" />
            <use href="#toran-leaf" x="40" y="24" />
            <use href="#toran-leaf" x="60" y="27" />
            <use href="#toran-leaf" x="80" y="24" />
            <use href="#toran-leaf" x="100" y="18" />
            <use href="#toran-marigold" x="30" y="21" />
            <use href="#toran-marigold" x="50" y="26" />
            <use href="#toran-marigold" x="70" y="26" />
            <use href="#toran-marigold" x="90" y="21" />
          </g>
          <g id="toran-drop">
            <path d="M0 8V80" stroke="#d4af62" strokeWidth="1" />
            <use href="#toran-marigold" y="12" />
            <use href="#toran-marigold" y="28" />
            <use href="#toran-marigold" y="44" />
            <use href="#toran-marigold" y="60" />
            <path d="M0 70C5 76 5 82 0 90C-5 82-5 76 0 70Z" fill="#d4af62" />
          </g>
        </defs>
        {Array.from({ length: tiles }, (_, i) => (
          <use key={i} href="#toran-tile" x={i * TILE} />
        ))}
        {Array.from({ length: tiles + 1 }, (_, i) => (
          <use key={i} href="#toran-drop" x={i * TILE} />
        ))}
      </svg>
    </div>
  );
}

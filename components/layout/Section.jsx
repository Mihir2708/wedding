/**
 * Section: shared wrapper giving each part of the page its anchor id and
 * accessible name. Uses overflow-clip so pinned and sticky children still work.
 */
export default function Section({ id, labelledBy, className = "", children }) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`relative w-full overflow-clip ${className}`}
    >
      {children}
    </section>
  );
}

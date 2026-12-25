/**
 * Reserves page space for a 3D model. `children` is the still version shown
 * when WebGL is not available.
 */
export default function StageSlot({ name, className = "", children }) {
  return (
    <div data-stage-slot={name} className={className}>
      <div className="stage-fallback size-full">{children}</div>
    </div>
  );
}

import { useArtwork } from '../lib/artwork';
import { useReducedMotion } from '../lib/hooks';
export function Mark() {
  return (
    <svg width="27" height="27" viewBox="-18 -18 36 36" aria-hidden="true" className="mark">
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse
          key={i}
          rx="6.5"
          ry="16"
          stroke="currentColor"
          strokeWidth="1.1"
          fill="none"
          transform={'rotate(' + i * 15 + ')'}
        />
      ))}
    </svg>
  );
}
export function MotionToggle() {
  const { paused, toggle } = useArtwork();
  const reduced = useReducedMotion();
  if (reduced) return <span className="t-mono motion-static">Still</span>;
  return (
    <button
      className="motion-toggle t-mono"
      aria-label={paused ? 'Play artwork' : 'Pause artwork'}
      type="button"
      onClick={toggle}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M3 1L13 7L3 13Z" /> : <path d="M3 1H5V13H3ZM9 1H11V13H9Z" />}
      </svg>
      <span>{paused ? 'Play' : 'Pause'}</span>
    </button>
  );
}

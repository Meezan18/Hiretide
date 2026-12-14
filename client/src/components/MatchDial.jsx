// MatchDial.jsx
// A ring that fills to the match score. Drawn with SVG:
// the circle's stroke-dasharray / stroke-dashoffset trick controls
// how much of the ring is coloured, and CSS animates the change.
import { useEffect, useState } from 'react';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function MatchDial({ score }) {
  const hasScore = score !== null && score !== undefined;
  const value = hasScore ? score : 0;
  const level = !hasScore ? 'none' : value >= 70 ? 'high' : value >= 40 ? 'mid' : 'low';
  // Start empty, then fill on the next frame, so the CSS transition
  // animates the ring every time a new score arrives.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);
  const offset = CIRCUMFERENCE * (1 - shown / 100);

  return (
    <div className={`dial dial-${level}`} role="img" aria-label={hasScore ? `Resume match ${value}%` : 'Not scored yet'}>
      <svg viewBox="0 0 120 120">
        <circle className="dial-track" cx="60" cy="60" r={RADIUS} />
        <circle
          className="dial-fill"
          cx="60"
          cy="60"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="dial-value">
        {hasScore ? value : '?'}
        {hasScore && <small>%</small>}
      </span>
    </div>
  );
}

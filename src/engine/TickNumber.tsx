import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../settings/SettingsContext';

// THE score number in every game (owner, 2026-12-04: "Just show the XP in
// like the ticking kind of increase number fast motion thing ... applied
// universally to all games"): when points land, the number ticks up fast
// to the new total. Never a "+30" pop-up. Still motion jumps straight there.
export function useTicking(value: number, ms = 600): number {
  const still = useSettings().settings.motion === 'still';
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (still || value <= from.current || typeof requestAnimationFrame === 'undefined') { from.current = value; setShown(value); return; }
    const start = from.current, t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      const eased = 1 - (1 - k) ** 3;
      const n = Math.round(start + (value - start) * eased);
      from.current = n;
      setShown(n);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, still, ms]);
  return shown;
}

export default function TickNumber({ value, className, style, label }: { value: number; className?: string; style?: React.CSSProperties; label?: string }) {
  const shown = useTicking(value);
  return <span className={`tabular-nums ${className ?? ''}`} style={style} aria-label={label}>{shown}</span>;
}

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { EYES } from '../games/googler/art';

// Googler Competitive on the big screen (teacher, 2026-11-30): "student names
// should show on the bottom of the screen (top 10) and the googly eyes theyve
// earned should appear almost like bar graph columns above their names. two
// eyeballs to a row, stacking on top of eachother with the same drop
// animation and slight bounce/motion as the eyes settle". Each eye drops in
// from the top and lands in its column with a springy bounce and a little
// wobble; the columns slide when the ranking changes. Her five Kenney googly
// eyes (CC0). With Still motion the eyes simply appear in place.

export interface EyeColumn { pid: string; name: string; eyes: number }

const NAME_H = 48; // px for the name plate under each column

// A steady look per eye (picture and tilt), so it never changes on re-render.
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

export default function GooglyColumns({ columns, still, className = '' }: { columns: EyeColumn[]; still: boolean; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => { const r = el.getBoundingClientRect(); setSize({ w: r.width, h: r.height }); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const top = columns.slice(0, 10);
  const n = Math.max(1, top.length);
  const colW = size.w / n;
  const stackH = Math.max(0, size.h - NAME_H - 8);
  const tallest = Math.max(1, ...top.map((c) => Math.ceil(c.eyes / 2)));
  // Two eyes to a row; the eyes shrink so the tallest column always fits.
  const eye = Math.max(8, Math.min((colW - 16) / 2, 96, stackH / tallest));

  return (
    <div ref={box} className={`relative w-full h-full ${className}`}>
      {size.w > 0 && top.map((c, i) => {
        const shown = Math.min(c.eyes, Math.floor(stackH / eye) * 2);
        return (
          <motion.div key={c.pid} className="absolute top-0 bottom-0" style={{ width: colW }}
            initial={false} animate={{ x: i * colW }} transition={still ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 24 }}>
            <div className="absolute inset-x-0 top-0" style={{ bottom: NAME_H + 8 }} aria-hidden="true">
              {Array.from({ length: shown }, (_, k) => {
                const row = Math.floor(k / 2), col = k % 2;
                const h = hash(`${c.pid}-${k}`);
                const x = colW / 2 - eye + col * eye;
                const y = stackH - (row + 1) * eye;
                const tilt = ((h % 21) - 10) * 1.5;
                return (
                  <motion.img key={k} src={EYES[h % EYES.length]} alt="" draggable={false}
                    className="absolute left-0 top-0 select-none" style={{ width: eye, height: eye }}
                    initial={still ? false : { x, y: -eye * 2 - (h % 5) * eye * 0.4, rotate: tilt - 90 }}
                    animate={{ x, y, rotate: tilt }}
                    transition={still ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 11, mass: 0.9 }} />
                );
              })}
            </div>
            <p className="absolute inset-x-1 bottom-0 m-0 grid place-items-center text-center font-bold leading-tight rounded-pill bg-surface border-std border-border px-2 truncate"
              style={{ height: NAME_H, fontSize: Math.max(13, Math.min(22, colW / 7)) }} title={`${c.name}: ${c.eyes}`}>
              <span className="truncate max-w-full">{c.name} <span className="tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>{c.eyes}</span></span>
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

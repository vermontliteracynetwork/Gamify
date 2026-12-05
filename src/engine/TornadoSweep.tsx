import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import ItemArt from '../theme/ItemArt';
import type { ThemeItem } from '../theme/types';
import PlayOnMount from '../ui/motion/PlayOnMount';

// The Tornado power-up's show (power-up chart, owner 2026-12-05: "mixes
// everything up"): the game's Tornado picture sweeps across the board,
// wobbling and flipping like a spinning funnel, while the game mixes its
// pieces under it. It fills its parent (put it in a `relative` box) and
// calls onDone once it has blown off the far side. Modeled on Castle
// Quest's twister so the Tornado moves the same way in every game.
// `y`: where its middle passes, from the top (0) to the bottom (1) of the box.
export default function TornadoSweep({ item, onDone, ms = 1600, y = 0.5 }: { item: ThemeItem; onDone?: () => void; ms?: number; y?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (el) setSize({ w: el.clientWidth, h: el.clientHeight });
  }, []);
  const s = Math.min(size.w, size.h) * 0.55;
  return (
    <div ref={box} className="absolute inset-0 z-20 pointer-events-none overflow-hidden" aria-hidden="true" data-tornado>
      <PlayOnMount>
      {s > 0 && (
        <motion.div className="absolute" style={{ width: s, height: s, top: Math.max(0, Math.min(size.h - s, size.h * y - s * 0.55)) }}
          initial={{ left: -s, opacity: 0 }}
          animate={{ left: [-s, size.w * 0.15, size.w / 2 - s / 2, size.w * 0.65, size.w + s * 0.2], opacity: [0, 1, 1, 1, 0], rotate: [0, -8, 8, -6, 0], scale: [0.7, 1.1, 1.25, 1.1, 0.8] }}
          transition={{ duration: ms / 1000, ease: 'easeInOut' }} onAnimationComplete={onDone}>
          <motion.span className="block w-full h-full" animate={{ scaleX: [1, -1, 1] }} transition={{ duration: 0.45, repeat: Infinity }}>
            <ItemArt item={item} size={s} still />
          </motion.span>
        </motion.div>
      )}
      </PlayOnMount>
    </div>
  );
}

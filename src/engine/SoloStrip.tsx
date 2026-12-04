import type { CSSProperties, ReactNode } from 'react';
import { motion } from 'motion/react';
import { t } from '../i18n';
import { useSettings } from '../settings/SettingsContext';
import Meter from '../ui/Meter';
import TickNumber from './TickNumber';
import { Doodle } from '../brand/CrayonKit';

// THE solo board-game layout (teacher, 2026-11-24, Match Three first, then
// Bubble Pop and every future solo board game: "put meter on top, adding in
// the moves following my designs. xp as a number on the top of the right
// followed by power ups that are center aligned to the xp text"). The meter
// pill with the moves left runs across the top of the board; the score is a
// big number at the top right with the held power-ups under it, centered on
// the number. Wide screens put the score column beside the board; tall ones
// put it between the meter and the board, at the right. Nothing scrolls: the
// board takes what is left of the screen (`--solo-board`, set here).

// The paper pill (owner, 2026-12-04): the score as "30 XP" ticking up fast
// (never a "+30" pop-up), the meter of the game so far, and one star per
// move before the next question, each filling in as that move is made.
export function SoloMeter({ score, round, rounds, perRound, left, label, meterLabel, starsLabel }: {
  score: number; round: number; rounds: number; perRound: number; left: number; label: string; meterLabel: string; starsLabel: string;
}) {
  const still = useSettings().settings.motion === 'still';
  const done = (Math.min(round, rounds) - 1) * perRound + (perRound - left);
  const used = Math.max(0, Math.min(perRound, perRound - left));
  return (
    <div className="solo-meter inline-flex items-center gap-3 px-5 h-[3.75rem] max-w-full min-w-0 rounded-full bg-[var(--paper)] border-[3px] border-border" style={{ boxShadow: '0 3px 0 var(--color-border)' }} role="group" aria-label={label}>
      <b className="whitespace-nowrap leading-none text-[1.6rem]" role="status" aria-label={t('share.points', { count: score })} style={{ fontFamily: 'var(--font-display)', fontWeight: 400, fontSynthesis: 'none' }}><TickNumber value={score} /> XP</b>
      <span className="solo-meter-track min-w-[6rem] flex">
        {rounds * perRound <= 20
          ? <Meter segments={rounds * perRound} done={done} part={0.5} label={meterLabel} />
          : <Meter segments={rounds} done={Math.min(round, rounds) - 1} part={(perRound - left) / perRound || 0.12} label={meterLabel} />}
      </span>
      <span className="flex gap-1 shrink-0" role="meter" aria-label={starsLabel} aria-valuenow={used} aria-valuemin={0} aria-valuemax={perRound}>
        {Array.from({ length: perRound }, (_, i) => (
          <motion.span key={i} className="grid" animate={i < used && !still ? { scale: [1, 1.5, 1], rotate: [0, 20, 0] } : { scale: 1 }} transition={{ duration: 0.45 }}>
            <Doodle kind="star" color={i < used ? '#fabe37' : '#ddd6ff'} size={28} />
          </motion.span>
        ))}
      </span>
    </div>
  );
}

// The held power-ups, in the top row beside the meter, always the top layer.
export function SoloScore({ children }: { score?: number; children?: ReactNode }) {
  return <div className="solo-score relative z-[25] flex items-center">{children}</div>;
}

// The stage: tools in the top right corner, the meter and held power-ups in
// the top row, the board centered under them with nothing at its sides
// (owner, 2026-12-04). `ground` is the stage's own background layer.
// `aspect`: the board's width over its height (1 is square, Match Three;
// Bubble Pop's tall board is narrower), so every solo board fills the screen.
export default function SoloLayout({ tools, meter, score, board, ground, style, aspect = 1 }: {
  tools: ReactNode; meter: ReactNode; score: ReactNode; board: ReactNode; ground?: ReactNode; style?: CSSProperties; aspect?: number;
}) {
  return (
    <div className="solo-layout relative play-fill overflow-hidden" style={{ ...style, ['--solo-aspect' as string]: aspect }}>
      {ground}
      <div className="absolute top-3 right-3 flex items-center gap-2 z-30">{tools}</div>
      <div className="solo-grid relative h-full">
        <div className="solo-meter-cell flex items-center justify-center gap-3 min-w-0">{meter}{score}</div>
        <div className="solo-board-cell grid place-items-center min-w-0 min-h-0">{board}</div>
      </div>
    </div>
  );
}

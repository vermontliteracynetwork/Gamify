import { Link, Navigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useReducedMotion } from '../ui/useReducedMotion';
import { GameCover } from '../games/covers';
import { GAMES } from '../games/registry';
import { t } from '../i18n';
import Title from '../ui/Title';
import { useSession } from './session';
import { gameSlug } from '../games/slug';

// A choice board from the teacher's class lobby (Pro, teacher 2026-10-31):
// the student picks one of the games the teacher chose. Big covers, the
// game's name, nothing else to wander into.
export default function ChoosePage() {
  const session = useSession();
  const reduce = useReducedMotion();
  if (!session?.board) return <Navigate to="/join" replace />;
  const { gameIds, setId, themes = {} } = session.board;
  const games = GAMES.filter((g) => gameIds.includes(g.id));
  // Even rows (owner, 2026-12-05: "4 games = 2 and 2, never 3 and 1"): as
  // many rows as needed at up to 3 across, the games shared out evenly.
  const rows = Math.ceil(games.length / 3);
  const across = Math.ceil(games.length / rows);
  // Homework is one player against the computer when the game needs two.
  const way = (id: string) => (session.homework ? `&way=${GAMES.find((x) => x.id === id)?.modes.includes('solo') ? 'solo' : 'versus'}` : '');
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100dvh-4rem)] grid gap-8 content-center">
      <h1 className="title-bubble text-4xl sm:text-5xl text-center"><Title text={t('choose.title', { name: session.name })} /></h1>
      {/* Every row fits the screen's height with the 4:3 covers (Quality Reviewer, 2026-12-06: no scrolling on a 1190 x 540 laptop). */}
      {/* The size lives on the columns, so every card is the same width and no name is cut (Quality Reviewer, 2026-12-06); taller on a portrait iPad. */}
      <ul className={`grid justify-center gap-5 list-none p-0 m-0 w-full ${games.length <= 2 ? '[--cap:24rem] portrait:[--cap:28rem]' : '[--cap:18rem] portrait:[--cap:22rem]'}`} style={{ gridTemplateColumns: `repeat(${across}, min(var(--cap), calc((100% - ${(across - 1) * 1.25}rem) / ${across}), calc(((100dvh - ${15 + (rows - 1) * 1.25}rem) / ${rows} - 3.75rem) * 4 / 3)))` }}>
        {games.map((g, i) => (
          <motion.li key={g.id} className="min-w-0 h-full w-full" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : i * 0.07 }}
            whileHover={reduce ? undefined : { y: -6 }} whileTap={{ scale: 0.97 }}>
            <Link to={`/games/${gameSlug(g.id)}?set=${setId}${themes[g.id] ? `&theme=${themes[g.id]}` : ''}${way(g.id)}`} className="h-full flex flex-col rounded-panel border-bold border-border bg-surface overflow-hidden no-underline text-text" style={{ boxShadow: 'var(--shadow-sticker)' }}>
              <GameCover gameId={g.id} className="border-b-[2.5px] border-border" />
              <span className="block p-3 font-display text-2xl text-center uppercase"><Title text={g.name} /></span>
            </Link>
          </motion.li>
        ))}
      </ul>
    </main>
  );
}

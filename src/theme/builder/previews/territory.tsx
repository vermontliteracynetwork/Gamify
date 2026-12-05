import { motion } from 'motion/react';
import { CatArt, MouseArt, PoofArt, RoomArt, SIDE_COLOR } from '../../../games/territory/art';
import { entranceFor, pieceFor } from '../../../games/territory/looks';
import { pieceSetting } from '../../pieceSetting';
import { useSettings } from '../../../settings/SettingsContext';
import type { GameTheme } from '../../types';

// Territory's room as the game draws it, wearing the theme: its background,
// its three defenders and three invaders, one invader caught in the poof.
// With no defenders or invaders uploaded, Classic's three cats and mice; with
// one or two uploaded, only those, repeated, never mixed with Classic's
// (teacher, 2026-11-24: "if only one of each is uploaded, just have those
// only"), as the game picks them (pieceFor). The room keeps Classic's when empty.
// Like the game (owner, 2026-12-05): the top third is the scene and the pieces
// play on the bottom two thirds; the entrance drawn on the background shows as
// a red line, with an invader growing in at its middle.
const DEFENDERS = [[30, 84, 20], [48, 90, 22], [16, 92, 21]] as const;
const INVADERS = [[72, 70], [86, 82], [62, 88]] as const;

export default function TerritoryPreview({ theme }: { theme: GameTheme }) {
  const piece = 'absolute -translate-x-1/2 -translate-y-full';
  const { settings } = useSettings();
  const room = entranceFor(theme);
  const line = pieceSetting(theme, 'background', 'entrance');
  const spawn = pieceFor(theme, 'invader', 0);
  return (
    <div className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3]" role="img" aria-label={`Preview of ${theme.name || 'this theme'}`}>
      <RoomArt {...room} play className="absolute inset-0">
        {DEFENDERS.map(([x, y, h], k) => {
          const own = pieceFor(theme, 'defender', k);
          const at = { left: `${x}%`, top: `${y}%`, height: `${h}%` };
          return own.img ? <img key={k} src={own.img} alt="" className={`${piece} w-auto object-contain`} style={at} draggable="false" /> : <CatArt key={k} look={[0, 1, 2][own.look]} className={piece} style={{ ...at, width: 'auto' }} />;
        })}
        {INVADERS.map(([x, y], k) => {
          const own = pieceFor(theme, 'invader', k);
          const at = { left: `${x}%`, top: `${y}%`, height: '16%' };
          return own.img ? <img key={k} src={own.img} alt="" className={`${piece} w-auto object-contain`} style={at} draggable="false" /> : <MouseArt key={k} look={own.look} className={piece} style={{ ...at, width: 'auto' }} />;
        })}
        <PoofArt className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: '60%', top: '74%', height: '18%', width: 'auto' }} />
        {line && (
          <>
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" data-entrance-line>
              <polyline points={line.points.map(([x, y]) => `${x * 100},${y * 100}`).join(' ')} fill="none" stroke="#e53935" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* An invader growing in at the entrance, as in the game. */}
            {room.entrance && (
              <motion.div className="absolute" style={{ left: `${room.entrance[0] * 100}%`, top: `${room.entrance[1] * 100}%`, height: '14%', aspectRatio: '1', x: '-50%', y: '-100%', transformOrigin: '50% 100%' }}
                initial={false} animate={settings.motion === 'still' ? { scale: 1 } : { scale: [0.1, 1.18, 0.94, 1, 1] }}
                transition={settings.motion === 'still' ? { duration: 0 } : { duration: 2.4, times: [0, 0.2, 0.3, 0.36, 1], repeat: Infinity, repeatDelay: 0.6, ease: 'easeOut' }}>
                <span className="absolute inset-[-10%] rounded-full border-[0.18rem] opacity-60" style={{ borderColor: SIDE_COLOR.invader }} />
                {spawn.img ? <img src={spawn.img} alt="" className="w-full h-full object-contain" draggable="false" /> : <MouseArt look={spawn.look} className="w-full h-full" />}
              </motion.div>
            )}
          </>
        )}
      </RoomArt>
    </div>
  );
}

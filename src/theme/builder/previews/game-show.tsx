import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { TeamArt, TeamBadge } from '../../../engine/TeamBadge';
import { ClosedFace, Marquee, StudioBack, studioLook, teamPastel } from '../../../games/game-show/studio';
import { pieceColor, pieceFill, pieceImage } from '../../library';
import { CLASSIC_BOARD_BACK } from '../../colorPieces';
import { THEME_FONTS, type GameTheme } from '../../types';

// Game Show mid-game in the theme's own studio (owner, 2026-11-26): the same
// studio the game plays in (curtains and valance, spotlights, stage floor, the
// bulb marquee round a 4 x 3 board of face-down surprise cards and the
// scoreboard, where play puts them; no meter, owner 2026-12-04) drawn
// from the theme's colors, backdrop, card-back art, team icons, power-ups and
// title font, with Classic in whatever the theme leaves empty. Drawn at laptop
// size and scaled to the preview. No game name on the picture.
// `cover` (the Features pictures) draws the approved Classic cover's layout
// instead (src/games/covers.tsx GameCover): a 3 x 2 board with two +30 cards
// won and no meter, in the same board box, so the board stands still while
// the pictures cycle from Classic to the other themes.
const W = 720, H = 540, REM = 16;
const COLS = 4, ROWS = 3, GAP = 6;
// Where play puts the board and the scoreboard on a 1200 x 900 screen (measured
// 2026-12-04), scaled to this 720 x 540 frame: real relative size (owner, 2026-12-04).
const BOARD_BOX = { left: 69, top: 149, width: 434 };
const SCORES_BOX = { left: 524, top: 149, width: 128, height: 90 };

// The Classic cover's marquee box, as a share of the 4:3 picture (its 160 x 100
// art, sliced to 4:3: x 36..124, y 18..80 of a 133 x 100 view).
const COVER_BOX = { left: W * 0.17, top: H * 0.18, width: W * 0.66, height: H * 0.62 };
// The cover's two won cards (Lavender and Blush, team pastels 4 and 5).
const COVER_WON: Record<number, number> = { 1: 4, 4: 5 };

export default function GameShowPreview({ theme, cover = false }: { theme: GameTheme; cover?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / W);
    fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const look = useMemo(() => studioLook(theme), [theme]);
  const art = Array.from({ length: 10 }, (_, k) => pieceImage(theme, `team-${k + 1}`));
  const back = pieceFill(theme, 'card-back', '#fff1b8');
  const backArt = !!pieceImage(theme, 'card-back');
  // The marquee's ink edge, rim, inner edge and pad, each side.
  const frame = 4 + 17 + 3 + 10, play = 4 + 9 + 3 + 4;
  const cardW = (BOARD_BOX.width - 2 * play - (COLS - 1) * GAP) / COLS;
  const coverW = (COVER_BOX.width - 2 * frame - 2 * 10) / 3;
  return (
    <div ref={box} className="relative rounded-panel border-bold border-border overflow-hidden aspect-[4/3]" style={{ background: look.back }} role="img" aria-label={`Preview of ${theme.name || 'this theme'}`}>
      <TeamArt.Provider value={art}>
        <div className="absolute left-0 top-0 origin-top-left pointer-events-none" aria-hidden="true"
          style={{ width: W, height: H, transform: `scale(${scale})`, ['--gs-rim' as string]: cover ? '17px' : '9px', ['--gs-inner' as string]: cover ? '10px' : '4px', ['--font-display' as string]: THEME_FONTS[theme.fonts.display] } as CSSProperties}>
          <StudioBack w={W} h={H} rem={REM} look={look} />
          {cover ? (
            <Marquee bulbs={14} chase={false} look={look} className="absolute flex flex-col" style={COVER_BOX}>
              <div className="grid h-full" style={{ gap: 10, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gridTemplateRows: 'repeat(2, minmax(0, 1fr))', height: COVER_BOX.height - 2 * frame }}>
                {Array.from({ length: 6 }, (_, i) => (
                  <span key={i} className="relative rounded-[0.9rem] overflow-hidden" style={{ border: '3px solid #1d1a33', boxShadow: COVER_WON[i] !== undefined ? 'none' : '0 4px 0 #1d1a33' }}>
                    {COVER_WON[i] !== undefined
                      ? <span className="absolute inset-0 grid place-items-center" style={{ background: teamPastel(COVER_WON[i]), borderRadius: '0.9rem' }}>{/* Board only: no scores on a cover (owner, 2026-11-30). */}</span>
                      : <ClosedFace fill={back} art={!backArt} dash={look.dash} w={coverW} />}
                  </span>
                ))}
              </div>
            </Marquee>
          ) : (
          <>
            {/* The board where play puts it (measured at 1200 x 900, 2026-12-04), every card still face down: no flipped +30 cards (owner, 2026-12-04). */}
            <Marquee bulbs={16} chase={false} look={look} className="absolute" style={BOARD_BOX}>
              <div className="grid" style={{ gap: GAP, gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
                {Array.from({ length: COLS * ROWS }, (_, i) => (
                  <span key={i} className="relative rounded-[0.6rem] overflow-hidden" style={{ aspectRatio: '300 / 220', border: '2px solid #1d1a33', boxShadow: '0 3px 0 #1d1a33' }}>
                    <ClosedFace fill={back} art={!backArt} dash={look.dash} w={cardW} />
                  </span>
                ))}
              </div>
            </Marquee>
            {/* The scoreboard beside it (owner, 2026-12-05): its back is the theme's
                scoreboard-back color (Classic dark purple) with the fixed Lemon and
                Paper lights all round; the team rows stay Paper. */}
            <div className="absolute rounded-[12px]" style={{ left: SCORES_BOX.left - 10, top: SCORES_BOX.top - 10, width: SCORES_BOX.width + 20, height: SCORES_BOX.height + 20, background: pieceColor(theme, 'scoreboard-back', CLASSIC_BOARD_BACK), border: '2px solid #1d1a33', boxShadow: '0 3px 0 #1d1a33' }}>
              {Array.from({ length: 16 }, (_, i) => {
                // 5 bulbs on top and bottom, 3 down each side.
                const w = SCORES_BOX.width + 20, h = SCORES_BOX.height + 20;
                const pos = i < 5 ? { left: 12 + i * (w - 28) / 4, top: 3 } : i < 10 ? { left: 12 + (i - 5) * (w - 28) / 4, top: h - 11 } : i < 13 ? { left: 3, top: 22 + (i - 10) * (h - 48) / 2 } : { left: w - 11, top: 22 + (i - 13) * (h - 48) / 2 };
                return <span key={i} className="absolute rounded-full" style={{ ...pos, width: 6, height: 6, marginLeft: -2, background: i % 2 ? '#fffaf0' : '#fabe37', border: '1px solid #1d1a33' }} />;
              })}
            </div>
            <div className="absolute grid gap-[4px]" style={SCORES_BOX}>
              {[0, 1].map((k) => (
                <span key={k} className="flex items-center gap-[6px] rounded-[8px] px-[5px]" style={{ border: '1.5px solid #1d1a33', background: k === 0 ? '#fff1b8' : '#fffaf0', boxShadow: '0 2px 0 #1d1a33' }}>
                  <TeamBadge colorIndex={k} size={26} />
                  <span className="flex-1 text-[9px] font-bold leading-none">Team {k + 1}</span>
                  <span className="font-score text-[15px] leading-none">0</span>
                </span>
              ))}
            </div>
          </>
          )}
        </div>
      </TeamArt.Provider>
    </div>
  );
}

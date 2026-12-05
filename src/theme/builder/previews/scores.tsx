import type { CSSProperties, ReactNode } from 'react';
import { TeamBadge } from '../../../engine/TeamBadge';
import { CLASSIC_BOARD_BACK } from '../../colorPieces';
import { pieceColor } from '../../library';
import type { GameTheme } from '../../types';

// THE scoreboard back in every Theme Builder preview (owner, 2026-12-05:
// universal parts change in the shared code). The theme's Scoreboard back
// color (Classic dark purple) behind the preview's player rows, as play draws
// it; the rows stay Paper and Butter.
export function ScoreBack({ theme, children, className = '', style }: { theme: GameTheme; children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <div className={`rounded-[10px] p-[4px] ${className}`} style={{ background: pieceColor(theme, 'scoreboard-back', CLASSIC_BOARD_BACK), border: '2px solid #1d1a33', boxShadow: '0 3px 0 #1d1a33', ...style }}>
      {children}
    </div>
  );
}

// Two team rows on the scoreboard back, for previews that draw no rows of
// their own. Sized in px; scale it with the preview.
export function PreviewScores({ theme, className = '', style }: { theme: GameTheme; className?: string; style?: CSSProperties }) {
  return (
    <ScoreBack theme={theme} className={`grid gap-[4px] ${className}`} style={style}>
      {[0, 1].map((k) => (
        <span key={k} className="flex items-center gap-[5px] rounded-[7px] px-[4px] py-[2px]" style={{ border: '1.5px solid #1d1a33', background: k === 0 ? 'var(--butter)' : 'var(--paper)', boxShadow: '0 2px 0 #1d1a33' }}>
          <TeamBadge colorIndex={k} size={18} />
          <span className="flex-1 text-[9px] font-bold leading-none whitespace-nowrap">Team {k + 1}</span>
          <span className="font-score text-[12px] leading-none">0</span>
        </span>
      ))}
    </ScoreBack>
  );
}

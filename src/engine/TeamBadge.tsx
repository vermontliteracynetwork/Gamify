import { createContext, useContext } from 'react';
import { Crown, Fish, Flower, Heart, Leaf, Lightning, Moon, Rocket, Star, Sun, type Icon } from '@phosphor-icons/react';
import { TEAM_COLORS } from './turns';
import FramedArt from '../theme/FramedArt';

// Every team has a color AND an icon, so young students find their team
// without reading and color is never the only cue.
export const TEAM_ICONS: Icon[] = [Star, Heart, Lightning, Moon, Sun, Leaf, Fish, Rocket, Crown, Flower];

// The Classic player icons (owner, 2026-12-05: "Team avatars, player icons,
// all of those things are literally referring to the same thing"): her ten
// crayon circles, the same in every game, shown bare with no circle behind.

// Team icons a game's theme designed (pieces team-1 to team-10), set by the
// themed page so every badge in the game wears them.
export const TeamArt = createContext<(string | undefined)[]>([]);

// The Classic round icons (owner, 2026-12-05: "lets use these for the classic
// round icons", tire in place of the bunny): one picture per team, universal in
// every game that shows team badges. Each is a full circle with its own ink edge.
export const CLASSIC_TEAM_ART = ['beach-ball', 'donut', 'chicken', 'basketball', 'pizza', 'lemon', 'tire', 'cookie', 'dumpling', 'smiley'].map((n) => `/classic/team/${n}.webp`);
// The same ten as player icons, Four in a Row pieces and Bowling balls: one list.
export const PLAYER_ICONS = CLASSIC_TEAM_ART;

export function TeamBadge({ colorIndex, size = 36 }: { colorIndex: number; size?: number }) {
  const Icon = TEAM_ICONS[colorIndex % TEAM_ICONS.length];
  const own = useContext(TeamArt)[colorIndex % TEAM_ICONS.length];
  // A theme's own player icon gets the template's border (queue 304).
  if (own) return <FramedArt src={own} size={size} className="max-w-full max-h-full" />;
  const art = CLASSIC_TEAM_ART[colorIndex % CLASSIC_TEAM_ART.length];
  if (art) return <img src={art} alt="" aria-hidden="true" className="shrink-0 object-contain max-w-full max-h-full aspect-square" style={{ width: size, height: size }} />;
  return (
    <span
      className="inline-flex items-center justify-center rounded-full border-bold border-border shrink-0"
      style={{ width: size, height: size, background: TEAM_COLORS[colorIndex % TEAM_COLORS.length] }}
      aria-hidden="true"
    >
      <Icon weight="fill" size={size * 0.55} color={TEAM_COLORS[colorIndex % TEAM_COLORS.length] === '#1d1a33' ? '#fffaf0' : '#241c3d'} />
    </span>
  );
}

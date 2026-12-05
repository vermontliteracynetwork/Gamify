import { createContext, useContext } from 'react';
import { Crown, Fish, Flower, Heart, Leaf, Lightning, Moon, Rocket, Star, Sun, type Icon } from '@phosphor-icons/react';
import { TEAM_COLORS } from './turns';

// Every team has a color AND an icon, so young students find their team
// without reading and color is never the only cue.
export const TEAM_ICONS: Icon[] = [Star, Heart, Lightning, Moon, Sun, Leaf, Fish, Rocket, Crown, Flower];

// The Classic player icons (owner, 2026-12-05: "Team avatars, player icons,
// all of those things are literally referring to the same thing"): her ten
// crayon circles, the same in every game, shown bare with no circle behind.
export const PLAYER_ICONS = ['dumpling', 'chick', 'donut', 'basketball', 'beach-ball', 'pizza', 'lemon', 'tire', 'cookie', 'smiley'].map((n) => `/classic/players/${n}.webp`);

// Team icons a game's theme designed (pieces team-1 to team-10), set by the
// themed page so every badge in the game wears them.
export const TeamArt = createContext<(string | undefined)[]>([]);

export function TeamBadge({ colorIndex, size = 36 }: { colorIndex: number; size?: number }) {
  const Icon = TEAM_ICONS[colorIndex % TEAM_ICONS.length];
  const art = useContext(TeamArt)[colorIndex % TEAM_ICONS.length];
  const src = art ?? PLAYER_ICONS[colorIndex % PLAYER_ICONS.length];
  if (src) return <img src={src} alt="" aria-hidden="true" draggable={false} className={`shrink-0 ${art ? 'rounded-full object-cover' : 'object-contain'}`} style={{ width: size, height: size }} />;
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

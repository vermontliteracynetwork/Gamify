import { motion } from 'motion/react';
import type { ThemeItem } from './types';
import { ClassicItemSvg } from './classicItems';
import { CrayonPowerUp, type PowerId } from '../brand/CrayonKit';
import { ALL_GAMES } from '../games/registry';
import FramedArt from './FramedArt';

// Classic power-ups wear the one crayon kit (Classic Art Director, 2026-11-25:
// the old black-line art and the 3D webp pictures were off the Classic style).
// A theme's own picture still wins; only Classic items (id classic-*) map.
const KIT: Record<string, PowerId> = {
  'Double Roll': 'double-dice', '2x': 'double-points', 'Double Star': 'double-points', Tornado: 'tornado', Wheel: 'spin-wheel',
  Potion: 'potion', Shield: 'shield', 'Prize Bag': 'treasure-chest', 'Prize Chest': 'treasure-chest', 'Pocket Watch': 'extra-time', Fireball: 'lightning', Lightning: 'lightning', 'Lightning Ball': 'lightning',
  'Pin Magnet': 'magnet', 'Jackpot Magnet': 'magnet', 'Bumper Rails': 'shield', 'Golden Pin': 'double-points', 'Golden Ball': 'double-points',
  'Pin Twister': 'tornado', 'Spin Wheel': 'spin-wheel', 'Roll Again': 'double-dice', 'Mystery Box': 'mystery-box', 'Mystery Bottle': 'mystery-box', 'Bubble Bundle': 'one-more', 'Double Drop': 'double-points',
  'Extra Plate': 'one-more', 'Tip Jar': 'treasure-chest', 'Watering Can': 'one-more', 'Rain Cloud': 'freeze', 'Golden Hook': 'double-points',
  'Lucky Key': 'key', Magnet: 'magnet', Freeze: 'freeze', 'Super Shooter': 'lightning', 'Bouncy Ball': 'one-more', 'Message in a Bottle': 'mystery-box', 'Pop Out': 'pop-out',
  'Gems for All': 'gem-pouch', "Bag O' Gems": 'gem-pouch', 'Two Dice': 'double-dice', 'Rainbow Fish': 'rainbow-fish', 'Old Boot': 'boot',
};
// Every Classic power-up wears the kit (owner, 2026-11-30: "for all power ups ... a classic theme
// redrawn in the crayon style ... universal for all classic themes"): by name, else by what it does.
const BY_JOB: Record<string, PowerId> = {
  spinner: 'spin-wheel', gems: 'gem-pouch', dice: 'double-dice', lightning: 'lightning', chest: 'treasure-chest',
  choices: 'key', blast: 'lightning', mega: 'lightning', super: 'lightning', magnet: 'magnet', freeze: 'freeze', rain: 'freeze',
  double: 'double-points', x2: 'double-points', shuffle: 'tornado', twister: 'tornado', tornado: 'tornado',
  mystery: 'mystery-box', bonus: 'treasure-chest', shield: 'shield', bumpers: 'shield', time: 'extra-time', potion: 'potion',
  pop: 'pop-out', moves: 'one-more', serves: 'one-more', shots: 'one-more', bounce: 'one-more',
};
// By the default's own art next.
const BY_ART: Record<string, PowerId> = { 'spin-wheel': 'spin-wheel', 'two-dice': 'double-dice', 'gem-pouch': 'gem-pouch', 'rainbow-fish': 'rainbow-fish', boot: 'boot' };
const lookOf = (item: ThemeItem): PowerId | undefined => KIT[item.name] ?? BY_ART[item.art ?? ''] ?? BY_JOB[item.ability ?? ''];
// Each game's default power-ups, by id and action, so a renamed default keeps
// its kit picture (owner, 2026-12-05: renaming never changes the look).
let DEFAULTS: Map<string, PowerId | undefined> | undefined;
const defaultLook = (item: ThemeItem) => {
  DEFAULTS ??= new Map(ALL_GAMES.flatMap((g) => (g.items?.classic ?? []).map((c) => [`${c.id}|${c.ability}|${c.art ?? c.image}`, lookOf(c)] as const)));
  const key = `${item.id}|${item.ability}|${item.art ?? item.image}`;
  return DEFAULTS.has(key) ? DEFAULTS.get(key) : lookOf(item);
};
export const kitFor = (item: ThemeItem): PowerId | undefined => (item.id.startsWith('classic-') ? defaultLook(item) : undefined);

// A theme's power-up item: its picture (or a colored circle with its first
// letter), moving the way the theme chose. Still when motion is off.
const MOVES = {
  wiggle: { animate: { rotate: [-8, 8, -8] }, transition: { duration: 0.6, repeat: Infinity } },
  bob: { animate: { y: [0, -8, 0] }, transition: { duration: 1.4, repeat: Infinity } },
  sparkle: { animate: { scale: [1, 1.12, 1], filter: ['brightness(1)', 'brightness(1.35)', 'brightness(1)'] }, transition: { duration: 0.9, repeat: Infinity } },
  spin: { animate: { rotate: [0, 360] }, transition: { duration: 2.4, repeat: Infinity, ease: 'linear' } },
  none: { animate: {}, transition: {} },
} as const;

export default function ItemArt({ item, size, still = false }: { item: ThemeItem; size: number; still?: boolean }) {
  const move = still ? MOVES.none : MOVES[item.motion] ?? MOVES.none;
  return (
    <motion.span className="inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }} animate={move.animate} transition={move.transition} aria-hidden="true">
      {kitFor(item) && !item.image?.startsWith('data:')
        ? <CrayonPowerUp id={kitFor(item)!} size={size} />
        : item.image
        ? <FramedArt src={item.image} size={size} />
        : item.art ? <ClassicItemSvg art={item.art} size={size} />
        : <span className="w-full h-full rounded-full border-bold border-border flex items-center justify-center font-display" style={{ background: item.color ?? '#fdfd94', fontSize: size * 0.4 }}>{item.name.slice(0, 1).toUpperCase()}</span>}
    </motion.span>
  );
}

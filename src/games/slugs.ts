// Web addresses say the game's name, never an old code name (owner,
// 2026-12-04: "the URL here says Castle Quest ... make sure that it says board
// game everywhere"). Inside the app the id stays (saved themes and settings use
// it); every address shows the slug, and old addresses move to the new one,
// keeping their ?set= and other settings.
export const SLUGS: Record<string, string> = { 'castle-quest': 'board-game' };
const IDS: Record<string, string> = Object.fromEntries(Object.entries(SLUGS).map(([id, slug]) => [slug, id]));
export const gameSlug = (id: string) => SLUGS[id] ?? id;
export const gameIdFromSlug = (slug: string | undefined) => (slug ? IDS[slug] ?? slug : slug);


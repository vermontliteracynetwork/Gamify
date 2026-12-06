// Old game ids, never stored again (owner, 2026-12-06: "make sure question
// tracker is never stored as star quiz"). Question Tracker's id was once
// 'star-quiz'; anything saved under it (this device, the cloud, a code) is
// read as 'question-tracker', and this device's saved data is rewritten once.
export const LEGACY_GAME_IDS: Record<string, string> = { ['star' + '-quiz']: 'question-tracker' };

export const normGameId = <T extends string | undefined | null>(id: T): T => ((id && LEGACY_GAME_IDS[id]) ?? id) as T;

// Rewrites every old id in a stored text (JSON values and keys alike).
export function renameLegacyIds(text: string): string {
  let out = text;
  for (const [old, now] of Object.entries(LEGACY_GAME_IDS)) out = out.split(old).join(now);
  return out;
}

// A deep copy of a stored value with every old id renamed.
export const renameLegacyIdsIn = <T>(value: T): T => (value == null ? value : JSON.parse(renameLegacyIds(JSON.stringify(value))));

// Once per load: this device's saved Gamify data (settings, themes, codes,
// logs) never keeps an old id, in a key or a value.
export function migrateLocalIds(storage: Storage = window.localStorage) {
  try {
    const olds = Object.keys(LEGACY_GAME_IDS);
    const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i) ?? '');
    for (const key of keys) {
      if (!key.startsWith('gamify')) continue;
      const value = storage.getItem(key) ?? '';
      const hit = olds.some((o) => key.includes(o) || value.includes(o));
      if (!hit) continue;
      const newKey = renameLegacyIds(key);
      storage.setItem(newKey, renameLegacyIds(value));
      if (newKey !== key) storage.removeItem(key);
    }
  } catch { /* storage blocked: nothing saved here to rename */ }
}

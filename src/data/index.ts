import { createCloudStore } from './cloudStore';
import { createLocalStore } from './localStore';
import type { DataStore } from './store';
import { normId, supabase, toUuid } from './supabase';
import type { QuestionLogEntry } from './types';
import { answererFor } from '../engine/answerer';
import type { Tier } from '../config';
import { effectiveTier, gameSince } from '../billing/trial';

// The app's one data store. With cloud accounts on (Supabase keys set), a
// signed-in teacher's work is saved in the cloud; with nobody signed in (a
// student's own device, or no keys) it stays on this device.
const local = createLocalStore();

function switching(cloud: DataStore): DataStore {
  const signedIn = async () => !!(await supabase!.auth.getSession()).data.session;
  const out = {} as Record<string, unknown>;
  for (const key of Object.keys(local) as (keyof DataStore)[]) {
    out[key] = async (...args: unknown[]) => {
      // A student on their own device, playing a teacher's cloud game code:
      // the answer goes to that teacher's reports (0008_game_codes.sql).
      const signed = await signedIn();
      const code = (() => { try { return sessionStorage.getItem('gamify:cloud-code') ?? ''; } catch { return ''; } })();
      if (key === 'logQuestion' && !signed && code) {
        const e = args[0] as QuestionLogEntry;
        await supabase!.rpc('log_by_code', { c: code, e: { id: toUuid(e.id), student_id: e.studentId ? normId(e.studentId) : null, team_name: e.teamName ?? null, mode: e.mode, prompt: e.prompt, answer: e.answer, tries: e.tries, ms: Math.round(e.ms), outcome: e.outcome } });
        return local.logQuestion(e);
      }
      // Tell Gamify reports always go to the cloud (anyone may send one).
      const store = key === 'sendFeedback' || signed ? cloud : local;
      try {
        return await (store[key] as (...a: unknown[]) => Promise<unknown>)(...args);
      } catch (e) {
        if (key === 'sendFeedback' && store === cloud) return local.sendFeedback(args[0] as never);
        throw e;
      }
    };
  }
  return out as unknown as DataStore;
}

function guestName(): string | undefined {
  try { return (JSON.parse(sessionStorage.getItem('gamify:arcade-session') ?? 'null') as { name?: string } | null)?.name; } catch { return undefined; }
}

const base: DataStore = supabase ? switching(createCloudStore(supabase)) : local;

// Plan preview from the owner dashboard: this tab acts as if on another plan
// until the preview stops. Changes nothing saved.
const PREVIEW = 'gamify:preview-tier';
export const previewTier = (): string | null => { try { return sessionStorage.getItem(PREVIEW); } catch { return null; } };
export function setPreviewTier(tier: string | null) {
  try { if (tier) sessionStorage.setItem(PREVIEW, tier); else sessionStorage.removeItem(PREVIEW); } catch { /* this tab only */ }
  window.dispatchEvent(new Event('gamify-tier'));
}
// One read per setting (owner, 2026-11-30: "there is a universal lag ...
// things are showing locked on my account on load"). Every component used to
// ask the cloud for the same settings on every page (the plan alone a dozen
// times). Reads are shared while in flight and kept for 60 seconds; a save
// updates the kept value at once; signing in or out, or a plan change, clears it.
const kept = new Map<string, { at: number; value: Promise<unknown> }>();
const KEEP_MS = 60_000;
export function forgetSettings(key?: string) { if (key) kept.delete(key); else kept.clear(); }
function keptSetting<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = kept.get(key);
  if (hit && Date.now() - hit.at < KEEP_MS) return hit.value as Promise<T>;
  const value = load().catch((e) => { kept.delete(key); throw e; });
  kept.set(key, { at: Date.now(), value });
  return value;
}
if (supabase) supabase.auth.onAuthStateChange(() => forgetSettings());
if (typeof window !== 'undefined') window.addEventListener('gamify-tier', () => { forgetSettings('tier'); forgetSettings('real-tier'); forgetSettings('trial-start'); });

export const data: DataStore = {
  ...base,
  setSetting: (async (key: string, value: unknown) => {
    kept.set(`raw:${key}`, { at: Date.now(), value: Promise.resolve(value) });
    try { return await base.setSetting(key, value); } catch (e) { kept.delete(key); throw e; }
  }) as DataStore['setSetting'],
  // Share teams from the class list: the log names the student who answered
  // ("Owls: Maya"), so reports show each student, not only the team.
  logQuestion: (async (e: QuestionLogEntry) => {
    const who = e.mode === 'share' && e.teamName ? answererFor(e.teamName) : undefined;
    // A student with no class list (every Free game, owner 2026-11-26) types a
    // name or rolls one: keep it on the answer so the score shows by name.
    const guest = !e.teamName && e.studentId?.startsWith('guest') ? guestName() : undefined;
    return base.logQuestion(who ? { ...e, teamName: `${e.teamName}: ${who}` } : guest ? { ...e, teamName: guest } : e);
  }) as DataStore['logQuestion'],
  // 'tier' is the plan she plays on: the saved plan, lifted to Plus during
  // the 7-day reverse trial (src/billing/trial.ts). 'real-tier' is the saved
  // plan itself, for the plan cards and the trial banner.
  getSetting: (async (key: string) => {
    // A plan preview from the owner dashboard shows that plan with no trial.
    if ((key === 'tier' || key === 'real-tier') && previewTier()) return previewTier();
    if (key === 'trial-start' && previewTier()) return undefined;
    const raw = <T,>(k: string) => keptSetting<T | undefined>(`raw:${k}`, () => base.getSetting<T>(k));
    if (key === 'tier') { const [tier, start] = await Promise.all([raw<Tier>('tier'), raw<string>('trial-start')]); return effectiveTier(tier, start, Date.now(), gameSince()); }
    if (key === 'real-tier') return raw('tier');
    return raw(key);
  }) as DataStore['getSetting'],
};

export function newId(prefix: string): string {
  const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
  return `${prefix}_${rand}`;
}

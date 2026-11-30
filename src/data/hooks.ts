import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { Tier } from '../config';
import { data, previewTier } from './index';
import type { QuestionSet } from './types';
import { withTimeout } from '../lib/withTimeout';
import { trialState, type TrialState } from '../billing/trial';

// Loads async data and reloads on demand.
export function useAsync<T>(load: () => Promise<T>, deps: unknown[] = []): { value: T | undefined; reload: () => void } {
  const [value, setValue] = useState<T>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    load().then((v) => { if (live) setValue(v); });
    return () => { live = false; };
  }, [tick, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return { value, reload: useCallback(() => setTick((t) => t + 1), []) };
}

export function useMySets() {
  return useAsync<QuestionSet[]>(() => data.listQuestionSets());
}

// The teacher's plan, shared by every component (owner, 2026-11-30: things
// "showing locked on my account on load"). The last plan this device saw
// answers at once on the first paint, one read refreshes it for everyone,
// and a plan change (the 'gamify-tier' event) refreshes it again.
const TIER_CACHE = 'gamify:tier-cache';
const cachedTier = (): Tier | null => {
  try { return (previewTier() as Tier | null) ?? (localStorage.getItem(TIER_CACHE) as Tier | null); } catch { return null; }
};
let tierNow: Tier | null = typeof window === 'undefined' ? null : cachedTier();
let tierFetched = false;
let tierLoading: Promise<void> | null = null;
const tierSubs = new Set<() => void>();
function refreshTier() {
  if (tierLoading) return tierLoading;
  tierLoading = withTimeout(data.getSetting<Tier>('tier')).then(
    (v) => { tierNow = v ?? 'free'; if (!previewTier()) { try { localStorage.setItem(TIER_CACHE, tierNow); } catch { /* private window */ } } },
    (e) => { console.warn('plan not loaded', e); tierNow = tierNow ?? 'free'; },
  ).finally(() => { tierFetched = true; tierLoading = null; tierSubs.forEach((f) => f()); });
  return tierLoading;
}
if (typeof window !== 'undefined') window.addEventListener('gamify-tier', () => { void refreshTier(); });
function subscribeTier(f: () => void) { tierSubs.add(f); return () => { tierSubs.delete(f); }; }
function useTierStore(): Tier | null {
  const v = useSyncExternalStore(subscribeTier, () => tierNow, () => null);
  useEffect(() => { if (!tierFetched) void refreshTier(); }, []);
  return v;
}
export function useTier(): Tier { return useTierStore() ?? 'free'; }
// The plan, or null while it loads with nothing cached (so a gate never flashes a lock).
export function useTierLoaded(): Tier | null { return useTierStore(); }

export const LOCAL_TEACHER_ID = 'local-teacher';

// The plan with its trial: `tier` is what she plays on, `real` is the saved
// plan (what the plan cards and Get Plus compare against), `trial` is the
// reverse trial (null for accounts made before it, or with none).
export interface PlanState { tier: Tier; real: Tier; trial: TrialState | null }
export function usePlan(): PlanState | null {
  const { value, reload } = useAsync<PlanState>(async () => {
    const [tier, real, start] = await Promise.all([data.getSetting<Tier>('tier'), data.getSetting<Tier>('real-tier'), data.getSetting<string>('trial-start')]);
    return { tier: tier ?? 'free', real: real ?? 'free', trial: trialState(start) };
  });
  useEffect(() => { window.addEventListener('gamify-tier', reload); return () => window.removeEventListener('gamify-tier', reload); }, [reload]);
  return value ?? null;
}

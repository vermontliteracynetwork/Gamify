import { useEffect } from 'react';
import { playEffect } from '../engine/feedback';
import { useSettings } from '../settings/SettingsContext';

// The universal UI sounds (teacher, 2026-11-23): a soft click on every tap of
// a button, link, tab or switch, and a blip when something can't be tapped
// yet (a turned-off button, like closing a menu that needs Confirm first).
// Tabs swipe, Close/Cancel/Back play the cancel sound, pop-ups play open.
const TAPPABLE = 'button, a[href], [role="button"], [role="switch"], [role="tab"], [role="radio"], [role="checkbox"], [role="menuitem"], summary, select, input[type="checkbox"], input[type="radio"]';

// Where a student plays: a game, joining with a code, a live game or its mirror.
const inGame = (path: string) => /^\/(games|join|live|mirror|show|choose)(\/|$)/.test(path) || /^\/teacher\/live\//.test(path);

export default function UiSounds() {
  const { settings } = useSettings();
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      let el = (e.target as Element | null)?.closest?.(TAPPABLE) ?? null;
      // Turned-off buttons ignore the pointer (pointer-events: none), so look
      // for one under the finger by its box.
      if (!el) el = [...document.querySelectorAll('button:disabled, [aria-disabled="true"]')].find((x) => { const r = x.getBoundingClientRect(); return r.width > 0 && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }) ?? null;
      if (!el) return;
      const off = (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true';
      const role = el.getAttribute('role');
      const name = `${el.getAttribute('aria-label') ?? ''} ${el.textContent ?? ''}`.trim();
      // Tabs swipe; Close, Cancel and Back sound like going back; the rest click.
      const effect = off ? 'blip' : role === 'tab' ? 'swipe' : /^close\b/i.test(name) && el.closest('[role="dialog"]') ? 'close' : /^(close|cancel|back|not now|no thanks)\b/i.test(name) ? 'cancel' : 'tap';
      // No click or going-back sound on the public site, the teacher portal
      // or the developer portal (owner, 2026-11-30: "remove click and undo
      // sound. its driving me crazy"); games and student screens keep them.
      if ((effect === 'tap' || effect === 'cancel' || effect === 'close') && !inGame(window.location.pathname)) return;
      playEffect(effect, settings);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [settings]);
  return null;
}

// For code paths that refuse an action without a disabled button.
export function playBlocked(settings: Parameters<typeof playEffect>[1]) { playEffect('blip', settings); }

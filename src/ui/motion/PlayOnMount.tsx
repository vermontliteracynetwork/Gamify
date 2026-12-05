import type { ReactNode } from 'react';
import { PresenceContext } from 'motion/react';

// The pages sit in the router's AnimatePresence with initial={false} (so a
// page does not replay its entrance), and Motion passes that down: any motion
// part mounted later inside a page skips its `initial` and jumps straight to
// its end (found 2026-12-05: the Tornado sweep and Bubble Pop's swirl never
// moved). Wrap game effects that must play from their start in this.
export default function PlayOnMount({ children }: { children: ReactNode }) {
  return <PresenceContext.Provider value={null}>{children}</PresenceContext.Provider>;
}

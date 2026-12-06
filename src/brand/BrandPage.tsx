import { useState } from 'react';
import { Tabs } from '../ui/kit';
import Title from '../ui/Title';
import NewDirection from './NewDirection';
import UniversalViews from './UniversalViews';
import GameComponents from './GameComponents';
import IconSet from './IconSet';
import GameMockups from './GameMockups';
import Stickers from './Stickers';
import { ScrapbookKitView } from './ScrapbookDirection';

// The Brand page (preview, teacher 2026-11-23): the brand kit shown live.
// Only what is current (owner, 2026-12-06: "remove the old colors. keep the new
// direction. redo the design tab so its actually up to date ... keep only what
// is currently relevant"): New direction is the style sheet; the retired
// periwinkle style sheet is gone. Her answers on the older tabs: the scrapbook
// stays as reference (the kit only, not the A/B/C page mockups: "i approve the
// current pages"); the Teacher portal, Public pages and More screens page
// mockups, the Reference audit ("keep ... internally where needed, but remove
// from my portal"), the Approval list and the Sound board are off. Their files
// stay in src/brand for reference; nothing shows them.
type Tab = 'direction' | 'views' | 'components' | 'games' | 'stickers' | 'icons' | 'scrapbook';
const TABS: { id: Tab; label: string }[] = [
  { id: 'direction', label: 'New direction' }, { id: 'views', label: 'Universal views' }, { id: 'components', label: 'Game components' },
  { id: 'games', label: 'Game mockups' }, { id: 'stickers', label: 'Stickers' }, { id: 'icons', label: 'Icons' }, { id: 'scrapbook', label: 'Scrapbook kit' },
];

// embedded: inside the Developer Portal's Design tab (owner, 2026-12-05), with
// no page title or full-height ground of its own.
export default function BrandPage({ embedded = false }: { embedded?: boolean } = {}) {
  // ?tab= opens a tab directly; an old or removed tab opens New direction.
  const [tab, setTab] = useState<Tab>(() => {
    const q = new URLSearchParams(window.location.search).get('tab');
    return TABS.some((x) => x.id === q) ? (q as Tab) : 'direction';
  });
  return (
    <div className={`brand-menu ${embedded ? 'rounded-[14px] border border-[var(--dash-line)]' : 'min-h-[calc(100dvh-4rem)]'}`}>
      <main className={embedded ? 'px-4 sm:px-6 py-5 grid gap-6' : 'max-w-[84rem] mx-auto px-4 sm:px-8 pt-6 pb-16 grid gap-6'}>
        {!embedded && <header className="grid gap-1">
          <h1 className="title-bubble text-4xl" style={{ color: 'var(--text)' }}><Title text="Brand Kit" /></h1>
          <p className="font-semibold text-muted">The Gamify look as it is today. Approved and live on the site.</p>
        </header>}
        <div><Tabs label="Brand kit" value={tab} onChange={setTab} className="mb-0" options={TABS} /></div>
        {tab === 'views' ? <UniversalViews /> : tab === 'components' ? <GameComponents /> : tab === 'games' ? <GameMockups /> : tab === 'stickers' ? <Stickers /> : tab === 'icons' ? <IconSet /> : tab === 'scrapbook' ? <ScrapbookKitView /> : <NewDirection />}
      </main>
    </div>
  );
}

import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';

// Sub-tabs inside one portal section (owner, 2026-12-05: "one general
// Finances and Subscriptions section with sub tabs"; the Review tab's
// sections). The open tab lives in the link (?tab=), so a link can open it.
export default function SubTabs<T extends string>({ section, label, tabs, start }: { section: string; label: string; tabs: { id: T; label: string; body: ReactNode }[]; start?: T }) {
  const [params, setParams] = useSearchParams();
  const open = tabs.find((x) => x.id === params.get('tab')) ?? tabs.find((x) => x.id === start) ?? tabs[0];
  const pick = (id: T) => { const next = new URLSearchParams(params); next.set('s', section); next.set('tab', id); setParams(next, { replace: true }); };
  return (
    <div className="grid gap-6">
      <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
        {tabs.map(({ id, label: l }) => (
          <button key={id} type="button" role="tab" aria-selected={open.id === id} onClick={() => pick(id)}
            className={`min-h-11 px-4 rounded-full border-2 font-bold ${open.id === id ? 'bg-[#ddd6ff] border-[#1d1a33]' : 'bg-white border-[#e8e3f7]'}`}>{l}</button>
        ))}
      </div>
      <div role="tabpanel" aria-label={open.label}>{open.body}</div>
    </div>
  );
}

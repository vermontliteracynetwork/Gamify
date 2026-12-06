import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bank, ChatCircleDots, CheckSquare, Coins, Crown, GameController, MagnifyingGlass, PaintBrush, PersonArmsSpread, RocketLaunch, Sparkle, SpeakerHigh, type Icon } from '@phosphor-icons/react';
import { CEO_ID, TEAM, type AgentStatus } from './agents';
import { repoFile } from './repo';
import CeoCard from './CeoCard';

// The agent team as a directory (owner, 2026-11-30: "Agent team in general
// should look more like a directory. Put all of the things that I need to do
// in one centralized list"): a search box, then one card per agent with its
// picture, name, role, who it reports to, what it is working on and an Ask
// button that addresses the message box at the top to it. What an agent needs
// from her lives in To do, never here.
const ICONS: Record<string, Icon> = {
  ceo: Crown, 'design-chair': PaintBrush, claudia: Sparkle, 'qa-tester': CheckSquare,
  'accessibility-specialist': PersonArmsSpread, 'economy-designer': Coins, 'sound-designer': SpeakerHigh, 'vermont-business-advisor': Bank, 'beta-lead': RocketLaunch, 'playtest-lead': GameController,
};
const STATUS: Record<AgentStatus, { label: string; bg: string }> = {
  working: { label: 'Working', bg: '#c8f0dc' },
  waiting: { label: 'Waiting', bg: '#fff1b8' },
  idle: { label: 'Ready', bg: '#bfdff3' },
  planned: { label: 'Planned', bg: '#f3f0fb' },
};

export default function TeamCard() {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const shown = TEAM.filter((a) => !query || `${a.name} ${a.role}`.toLowerCase().includes(query));
  const boss = (id: string) => TEAM.find((a) => a.id === id)?.name;
  return (
    <div className="grid gap-5">
      {/* One message box to every agent, first (owner, 2026-12-05). */}
      <CeoCard />
      <label className="relative max-w-md">
        <span className="sr-only">Search the team</span>
        <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717a]" aria-hidden="true" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or role" className="w-full min-h-11 pl-10 pr-3 rounded-[10px] border border-[var(--dash-line)] bg-white font-semibold" />
      </label>
      <p className="dash-sub m-0">{TEAM.length} agents. What any of them needs from you is in To do.</p>
      <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 list-none p-0 m-0">
        {shown.map((a) => {
          const I = ICONS[a.id] ?? (a.id === CEO_ID ? Crown : Sparkle);
          return (
            <li key={a.id} className="rounded-[14px] border border-[var(--dash-line)] bg-white p-4 grid gap-2 content-start">
              <div className="flex items-start gap-3">
                <span className="w-12 h-12 rounded-full grid place-items-center shrink-0 border border-[#1d1a33]/20" style={{ background: a.color }} aria-hidden="true"><I weight="fill" size={22} color="#241c3d" /></span>
                <div className="grid min-w-0 flex-1">
                  <b className="text-base leading-tight">{a.name}</b>
                  <span className="text-sm text-[#52525b] leading-snug">{a.role}</span>
                </div>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0" style={{ background: STATUS[a.status].bg }}>{STATUS[a.status].label}</span>
              </div>
              {a.reportsTo && <p className="text-xs font-semibold text-[#71717a] m-0">Reports to {boss(a.reportsTo)}</p>}
              {a.workingOn[0] && <p className="text-sm m-0 leading-snug"><span className="font-bold">Now: </span>{a.workingOn[0]}</p>}
              <div className="flex items-center gap-3 mt-1">
                <Link replace to={`/owner?s=team&ask=${a.id === CEO_ID ? 'ceo_agent' : a.id.replace(/-/g, '_')}`} className="dash-link !px-0"><ChatCircleDots size={16} aria-hidden="true" />Ask</Link>
                {a.file && <a href={repoFile(a.file)} target="_blank" rel="noreferrer" className="dash-link !px-0">Instructions</a>}
                <span className="ml-auto text-xs text-[#a1a1aa]">Updated {a.updated}</span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

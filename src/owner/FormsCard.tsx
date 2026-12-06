import { useState, type ReactNode } from 'react';
import { CaretRight, Copy, DownloadSimple, Folder, FileText } from '@phosphor-icons/react';
import photoRelease from '../../docs/photo-release.md?raw';
import challengeRules from '../../docs/challenge-rules-draft.md?raw';
import themeRules from '../../docs/community-theme-guidelines.md?raw';
import { VermontCard } from './CeoCard';
import { copyText } from '../ui/copyText';
import { t } from '../i18n';

// Forms and paperwork (owner, 2026-12-05: "Change drafts tab to "Forms and
// paperwork" store like a folder in list view"): one row per paper, like a
// file list (name, what it is, last changed); tap a row to open it under the
// list, with Download and Copy for the written ones.
interface Paper { id: string; name: string; kind: string; updated: string; text?: string; file?: string; body?: ReactNode }
const PAPERS: Paper[] = [
  { id: 'photo', name: 'Photo and video release', kind: 'Draft for the attorney', updated: '2026-11-30', text: photoRelease, file: 'gamify-photo-release-draft.md' },
  { id: 'challenge', name: 'Theme Building Challenge official rules', kind: 'Draft for the attorney', updated: '2026-12-04', text: challengeRules, file: 'gamify-challenge-rules-draft.md' },
  { id: 'themes', name: 'Community theme guidelines and strikes', kind: 'Draft for your OK', updated: '2026-12-05', text: themeRules, file: 'gamify-community-theme-guidelines.md' },
  { id: 'vermont', name: 'Vermont filings and reminders', kind: 'Reminders', updated: 'Kept current', body: <VermontCard /> },
];

export default function FormsCard() {
  const [open, setOpen] = useState<string | null>(null);
  const [copied, setCopied] = useState('');
  const paper = PAPERS.find((p) => p.id === open);
  const download = (p: Paper) => {
    const url = URL.createObjectURL(new Blob([p.text ?? ''], { type: 'text/markdown' }));
    const a = document.createElement('a'); a.href = url; a.download = p.file ?? `${p.id}.md`; a.click(); URL.revokeObjectURL(url);
  };
  return (
    <div className="grid gap-6">
      <section className="dash-card !p-0 overflow-hidden" aria-labelledby="forms-h">
        <h2 id="forms-h" className="m-0 px-5 pt-4 font-bold text-lg flex items-center gap-2"><Folder size={22} weight="duotone" aria-hidden="true" />{t('forms.folder')}</h2>
        <div role="table" aria-labelledby="forms-h" className="grid">
          <div role="row" className="forms-row forms-head">
            <span role="columnheader">{t('forms.name')}</span><span role="columnheader">{t('forms.kind')}</span><span role="columnheader">{t('forms.updated')}</span>
          </div>
          {PAPERS.map((p) => (
            <button key={p.id} type="button" role="row" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)} className={`forms-row text-left ${open === p.id ? 'bg-[#f3f0fb]' : 'bg-white hover:bg-[#faf9fe]'}`}>
              <span role="cell" className="flex items-center gap-2 font-bold min-w-0"><FileText size={20} aria-hidden="true" className="shrink-0" /><span className="truncate">{p.name}</span></span>
              <span role="cell" className="text-sm font-semibold text-[#52525b]">{p.kind}</span>
              <span role="cell" className="text-sm font-semibold text-[#52525b] flex items-center justify-between gap-2">{p.updated}<CaretRight size={16} aria-hidden="true" className={open === p.id ? 'rotate-90' : ''} /></span>
            </button>
          ))}
        </div>
      </section>
      {paper && (paper.body ?? (
        <section className="dash-card" aria-labelledby="paper-h">
          <div className="dash-card-head flex-wrap">
            <h2 id="paper-h" className="m-0 font-bold text-lg">{paper.name}</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => download(paper)} className="min-h-11 px-4 rounded-full border-2 border-[#1d1a33] font-bold inline-flex items-center gap-2"><DownloadSimple weight="bold" size={18} />{t('forms.download')}</button>
              <button type="button" onClick={async () => { if (await copyText(paper.text ?? '')) setCopied(paper.id); }} className="min-h-11 px-4 rounded-full border-2 border-[#1d1a33] font-bold inline-flex items-center gap-2"><Copy weight="bold" size={18} />{copied === paper.id ? t('forms.copied') : t('forms.copy')}</button>
            </div>
          </div>
          <pre className="whitespace-pre-wrap font-[inherit] text-sm leading-relaxed m-0 max-h-[60vh] overflow-auto">{paper.text}</pre>
        </section>
      ))}
    </div>
  );
}

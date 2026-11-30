import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CopySimple, Play } from '@phosphor-icons/react';
import { data, newId } from '../data';
import type { MultipleChoiceQuestion, QuestionSet } from '../data/types';
import { t } from '../i18n';
import { IconButton } from '../ui/kit';
import TeacherNav from '../ui/TeacherNav';
import { useSettings } from '../settings/SettingsContext';
import HostDialog from './HostDialog';
import { newSet } from './QuestionSetsPage';

// A ready-made set's preview (owner, 2026-11-30): a small panel at the left
// (no cover, a smaller title, no grade), three small round buttons in one row
// whose hover text names them, and tags only as links that open Public sets
// with that tag picked. Every question is a card: no number, and a picture on
// top only when the question has one, at its own shape. Double-click (or
// Enter) turns a card over to the answer, with the answer's picture if it has
// one. Read-only; a copy is editable.
export default function SetPreview({ set, atLimit }: { set: QuestionSet; atLimit: boolean; note?: string }) {
  const navigate = useNavigate();
  const [hosting, setHosting] = useState(false);
  const meta = [set.subject, t('sets.questions', { count: set.questions.length })].filter(Boolean).join(' · ');
  async function copy() {
    const c = { ...newSet(set.name, set.questions.map((q) => ({ ...q, id: newId('q'), choices: [...q.choices] }))),
      subject: set.subject, tags: set.tags, standards: set.standards, noStandard: set.noStandard, cover: set.cover, teachCard: set.teachCard };
    await data.saveQuestionSet(c);
    navigate(`/teacher/sets/${c.id}`);
  }
  return (
    <main className="max-w-[96rem] mx-auto px-4 sm:px-6 pt-6 pb-24">
      <TeacherNav startOpen={false} />
      <div className="grid gap-5 min-[860px]:grid-cols-[14rem_minmax(0,1fr)] items-start">
        <aside className="bg-surface border-bold border-border rounded-panel p-4 grid gap-3 min-[860px]:sticky min-[860px]:top-4" style={{ boxShadow: 'var(--shadow-sticker)' }}>
          <h1 className="font-heading font-bold text-lg leading-snug text-center break-words m-0">{set.name}</h1>
          <p className="text-xs font-bold text-muted text-center m-0">{meta}</p>
          <div className="flex justify-center gap-2">
            <IconButton variant="go" label={t('host.open')} onClick={() => setHosting(true)}><Play weight="fill" size={18} /></IconButton>
            <IconButton variant="main" label={t('editor.use')} onClick={() => navigate(`/teacher/activity?set=${encodeURIComponent(set.id)}`)}><ArrowRight weight="bold" size={18} /></IconButton>
            <IconButton label={t('sets.copy')} disabled={atLimit} onClick={() => void copy()}><CopySimple weight="bold" size={18} /></IconButton>
          </div>
          {(set.tags?.length ?? 0) > 0 && (
            <ul className="list-none m-0 p-0 flex flex-wrap justify-center gap-1.5" aria-label={t('details.tags')}>
              {set.tags!.map((tag) => (
                <li key={tag}><Link to={`/teacher/sets?tab=library&tag=${encodeURIComponent(tag)}`} aria-label={t('preview.tagLink', { tag })}
                  className="inline-flex items-center min-h-7 px-2.5 rounded-pill bg-surface-2 border-thin border-border-soft hover:border-border text-xs font-bold text-text no-underline">#{tag}</Link></li>
              ))}
            </ul>
          )}
        </aside>
        <section aria-label={t('sets.questions', { count: set.questions.length })} className="@container min-w-0">
          <ol className="list-none m-0 p-0 columns-1 @[30rem]:columns-2 @[50rem]:columns-3 @[70rem]:columns-4 gap-4">
            {set.questions.map((q, i) => <QuestionCard key={q.id} q={q} n={i + 1} />)}
          </ol>
        </section>
      </div>
      {hosting && <HostDialog set={set} onClose={() => setHosting(false)} />}
    </main>
  );
}

function QuestionCard({ q, n }: { q: MultipleChoiceQuestion; n: number }) {
  const { settings } = useSettings();
  const still = settings.motion === 'still';
  const [back, setBack] = useState(false);
  const answer = q.choices[q.correctIndex] ?? '';
  const answerPic = q.choiceImages?.[q.correctIndex] ?? null;
  const pic = back && answerPic ? answerPic : q.imageStill ?? q.imageUrl;
  const flip = () => setBack((b) => !b);
  return (
    <li className="break-inside-avoid mb-4 [perspective:900px]">
      <motion.div key={back ? 'back' : 'front'} role="button" tabIndex={0} aria-pressed={back}
        aria-label={`${t('preview.q', { n })}: ${back ? `${t('preview.answer')}: ${answer}` : q.prompt}. ${t('preview.flipHint')}`}
        data-tip={t('preview.flipHint')}
        onDoubleClick={flip} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } }}
        initial={still ? false : { rotateY: back ? -90 : 90 }} animate={{ rotateY: 0 }} transition={{ duration: 0.28, ease: 'easeOut' }}
        className={`select-none cursor-pointer border-bold border-border rounded-panel overflow-hidden hover-lift ${back ? 'bg-mint-soft' : 'bg-surface'}`} style={{ boxShadow: 'var(--shadow-sticker)' }}>
        {pic && <img src={pic} alt={back ? '' : q.imageAlt ?? ''} draggable={false} className="block w-full h-auto border-b-[2.5px] border-border" />}
        <p className="p-4 font-heading font-bold text-base leading-snug text-center m-0 break-words">{back ? answer : q.prompt}</p>
      </motion.div>
    </li>
  );
}

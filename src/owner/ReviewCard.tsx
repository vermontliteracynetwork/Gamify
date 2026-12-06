import { useEffect, useState, type ReactNode } from 'react';
import { CheckCircle, Prohibit, Stack, WarningCircle } from '@phosphor-icons/react';
import SubTabs from './SubTabs';
import DashEmpty from './DashEmpty';
import { useMadeThemes } from '../theme/made';
import { autoReview, autoReviewFull, type AutoReview } from '../theme/autoReview';
import { setAutoReview, type SetLane } from '../data/setReview';
import { useMySets } from '../data/hooks';
import { GAMES } from '../games/registry';
import { creditLine } from '../theme/credit';
import { t } from '../i18n';

// Review (owner, 2026-12-05: "Add a tab that has the public facing question
// sets and themes. We will need to set a system to review question sets,
// similar to reviewing themes. This tab should be called "Review" and should
// have sections for what has auto strikes for review, etc. Tell gamify
// reports should also move to the review tab"). Four sections: themes waiting
// for her, what the automatic check did (strikes and holds, so she can
// overturn one), public question sets, and Tell Gamify reports.
const LANE = {
  approve: { icon: CheckCircle, color: '#1f7a3d', label: 'review.lane.approve' },
  hold: { icon: WarningCircle, color: '#a15c00', label: 'review.lane.hold' },
  strike: { icon: Prohibit, color: '#c8102e', label: 'review.lane.strike' },
} as const;

function Lane({ lane }: { lane: SetLane }) {
  const L = LANE[lane];
  return <span className="inline-flex items-center gap-1 text-sm font-bold" style={{ color: L.color }}><L.icon size={18} weight="fill" aria-hidden="true" />{t(L.label)}</span>;
}

// What the automatic check decided for every shared theme, strikes first.
function AutoChecks() {
  const { themes } = useMadeThemes();
  const shared = themes.filter((th) => th.gallery);
  const order: Record<SetLane, number> = { strike: 0, hold: 1, approve: 2 };
  // Words and colors at once; each theme's pictures are read after (queue 330).
  const [full, setFull] = useState<Record<string, AutoReview>>({});
  const key = shared.map((th) => th.id).join();
  useEffect(() => {
    let live = true;
    void (async () => { for (const th of shared) { const r = await autoReviewFull(th); if (!live) return; setFull((f) => ({ ...f, [th.id]: r })); } })();
    return () => { live = false; };
  }, [key]);
  const rows = shared.map((th) => ({ th, r: full[th.id] ?? autoReview(th) })).sort((a, b) => order[a.r.lane] - order[b.r.lane]);
  if (!rows.length) return <DashEmpty text={t('review.autoNone')} icon={CheckCircle} />;
  return (
    <ul className="grid gap-2 list-none p-0 m-0">
      {rows.map(({ th, r }) => (
        <li key={th.id} className="dash-card !py-3 !gap-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="text-base">{th.name || t('review.untitled')}</b><Lane lane={r.lane} /><span className="dash-tag">{GAMES.find((g) => g.id === th.gameId)?.name ?? th.gameId}</span></div>
          <p className="m-0 text-sm font-semibold text-[#52525b]">{r.why}{creditLine(th) ? ` · ${creditLine(th)}` : ''}</p>
          <p className="m-0 text-xs font-semibold text-[#71717a]">{t(`review.status.${th.gallery!.status}`)}{th.gallery!.by === 'ai' ? ` ${t('review.byAuto')}` : ''}</p>
        </li>
      ))}
    </ul>
  );
}

// Question sets teachers share with everyone, each with its automatic check.
function SetsReview() {
  const { value: sets = [] } = useMySets();
  const shared = sets.filter((s) => s.visibility === 'public' && s.ownerId !== 'gamify');
  return (
    <div className="grid gap-4">
      <p className="dash-sub m-0">{t('review.setsNote')}</p>
      {shared.length ? (
        <ul className="grid gap-2 list-none p-0 m-0">
          {shared.map((s) => { const r = setAutoReview(s); return (
            <li key={s.id} className="dash-card !py-3 !gap-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1"><b className="text-base">{s.name}</b><Lane lane={r.lane} /><span className="dash-tag">{t('review.questions', { count: s.questions.length })}</span></div>
              <p className="m-0 text-sm font-semibold text-[#52525b]">{r.why}</p>
            </li>
          ); })}
        </ul>
      ) : <DashEmpty text={t('review.setsNone')} icon={Stack} />}
    </div>
  );
}

export default function ReviewCard({ themes, reports }: { themes: ReactNode; reports: ReactNode }) {
  return (
    <SubTabs section="review" label={t('owner.review')} tabs={[
      { id: 'themes', label: t('review.themes'), body: themes },
      { id: 'auto', label: t('review.auto'), body: <AutoChecks /> },
      { id: 'sets', label: t('review.sets'), body: <SetsReview /> },
      { id: 'reports', label: t('owner.feedback'), body: reports },
    ]} />
  );
}

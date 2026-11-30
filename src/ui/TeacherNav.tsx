import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Handshake, ChartBar, ChatTeardropText, Flag, Flask, GameController, House, PaintBrush, Plus, Question, Sticker, RocketLaunch, SignOut, Stack, UserCircle, UsersThree } from '@phosphor-icons/react';
import { setTeacher } from '../auth/session';
import { useIsOwner } from '../owner/useIsOwner';
import { openReport } from './NavBar';
import TeacherSurvey from '../beta/TeacherSurvey';
import { surveyDue, type SurveyId } from '../beta/surveys';
import { t } from '../i18n';
import GetStarted, { useStartSteps } from '../teacher/GetStarted';
import BetaChecklist from '../teacher/BetaChecklist';
import { useBetaSteps, useBetaTester } from '../beta/tester';
import { useAsync, useTier } from '../data/hooks';
import { isAffiliate } from '../affiliate/stats';
import { TIERS } from '../config';
import { PATTERNS } from '../brand/PatternProposal';
import { useSettings } from '../settings/SettingsContext';
import TrialNotes, { TrialChip } from '../billing/TrialNotes';

// The teacher menu, on every teacher page. The get started checklist lives on
// Teacher Home only (approved /brand teacher portal, owner 2026-11-25); every
// other page keeps the Get started pill, which opens it here on a tap.
export default function TeacherNav({ startOpen = false, rail: withRail = true }: { startOpen?: boolean; rail?: boolean }) {
  const start = useStartSteps();
  const betaOn = useBetaTester();
  const { value: beta } = useBetaSteps(betaOn);
  const tier = useTier();
  const [open, setOpen] = useState<boolean | null>(null);
  // A beta survey that has come due shows as a pill too.
  const [survey, setSurvey] = useState<SurveyId | null>(null);
  const [surveyOpen, setSurveyOpen] = useState(false);
  useEffect(() => { void surveyDue().then(setSurvey); }, []);
  const showing = open ?? startOpen;
  const link = ({ isActive }: { isActive: boolean }) =>
    `min-h-9 px-3 rounded-pill font-bold text-xs lg:text-sm inline-flex flex-1 justify-center whitespace-nowrap items-center gap-1.5 no-underline ${isActive ? 'bg-butter text-accent-ink' : 'text-text hover:bg-surface-2'}`;
  // Not on Account (teacher, 2026-10-26): that page is for the plan and settings.
  const path = useLocation().pathname;
  const onAccount = path.startsWith('/teacher/account');
  const onBeta = path.startsWith('/teacher/beta');
  const unfinished = start && start.count < start.steps.length && !onAccount;
  // The left rail (approved teacher portal Shell, 2026-11-25): on wide screens
  // it replaces the public top bar, with the logo on top, Create an Activity
  // under it (recognition over recall; Fitts's law for the most used task),
  // every place always showing, and the class switcher at its foot so every
  // page answers "which class?". The site, All games, Help, Report and Log out
  // stay one tap away in the round buttons at the very bottom. Narrower
  // screens keep the public bar and the pill menu, so an iPad keeps its width.
  // No Search: Gamify has no search across teacher pages yet. No Activities
  // item: there is no Activities list page yet, so Create an Activity stays.
  const owner = useIsOwner();
  const calm = useSettings().settings.calm;
  const quiet = PATTERNS.find((p) => p.id === 'quiet')!.make(calm);
  // Affiliates (and the owner, to preview) see their dashboard (owner, 2026-11-30).
  const { value: aff } = useAsync(isAffiliate);
  const round = 'w-11 h-11 shrink-0 rounded-full grid place-items-center border-std border-border bg-white hover:bg-surface-hover text-text no-underline';
  const rail = ({ isActive }: { isActive: boolean }) =>
    `rail-item min-h-11 px-3 rounded-input inline-flex items-center gap-3 font-bold no-underline text-text ${isActive ? 'bg-gamify shadow-[inset_0.25rem_0_0_var(--color-grape)]' : 'hover:bg-surface-2'}`;
  return (
    <>
      {/* The portal ground: the Quiet doodle pattern (owner, 2026-11-30). */}
      <div aria-hidden="true" className="no-print fixed inset-0 -z-10 pointer-events-none" style={quiet} />
      {withRail && <nav aria-label={t('teacherNav.label')} className="teacher-rail no-print hidden min-[1100px]:flex fixed left-0 top-0 bottom-0 z-40 w-[14.5rem] flex-col gap-1.5 px-4 py-4 overflow-y-auto bg-surface border-r-[2.5px] border-border">
        <Link to="/" aria-label={t('teacherNav.site')} title={t('teacherNav.site')} className="rail-logo self-start min-h-11 flex items-center mb-2 active:scale-95 motion-safe:transition-transform">
          <img src="/brand/gamify-wordmark.png" alt="Gamify" className="h-9 w-auto" draggable="false" />
        </Link>
        <NavLink to="/teacher/activity" className="hover-pop min-h-12 mb-2 rounded-pill inline-flex items-center justify-center gap-2 font-bold no-underline text-white bg-grape hover:bg-grape-deep border-std border-border shadow-[0_0.2rem_0_var(--grape-deep)]"><Plus weight="bold" size={18} />{t('teacherNav.create')}</NavLink>
        <NavLink to="/teacher" end className={rail}><House weight="bold" size={20} />{t('teacherNav.home')}</NavLink>
        <NavLink to="/teacher/classes" className={rail}><UsersThree weight="bold" size={20} />{!TIERS[tier].hasClasses ? t('teacherNav.students') : t('teacherNav.classes')}</NavLink>
        <NavLink to="/teacher/games" className={rail}><GameController weight="bold" size={20} />{t('teacherNav.games')}</NavLink>
        <NavLink to="/teacher/sets" className={rail}><Stack weight="bold" size={20} />{t('teacherNav.sets')}</NavLink>
        <NavLink to="/teacher/reports" className={rail}><ChartBar weight="bold" size={20} />{t('teacherNav.reports')}</NavLink>
        <NavLink to="/teacher/themes" className={rail}><PaintBrush weight="bold" size={20} />{t('teacherNav.themes')}</NavLink>
        <NavLink to="/teacher/achievements" className={rail}><Sticker weight="bold" size={20} />{t('teacherNav.achievements')}</NavLink>
        {betaOn && <NavLink to="/teacher/beta" className={rail}><Flask weight="bold" size={20} />{t('teacherNav.beta')}</NavLink>}
        {aff && <NavLink to="/teacher/affiliate" className={rail}><Handshake weight="bold" size={20} />{t('teacherNav.affiliate')}</NavLink>}
        <NavLink to="/teacher/account" className={rail}><UserCircle weight="bold" size={20} />{t('teacherNav.account')}</NavLink>
        <span className="flex-1" />
        {unfinished && (
          <button type="button" aria-expanded={showing} onClick={() => setOpen(!showing)} className="min-h-10 px-3 rounded-pill font-bold text-sm inline-flex justify-center items-center gap-1.5 border-std border-border bg-butter text-text">
            <RocketLaunch weight="fill" size={16} />{t('start.pill', { done: start.count, total: start.steps.length })}
          </button>
        )}
        {survey && (
          <button type="button" onClick={() => setSurveyOpen(true)} className="min-h-10 px-3 rounded-pill font-bold text-sm inline-flex justify-center items-center gap-1.5 border-std border-border bg-secondary">
            <ChatTeardropText weight="fill" size={16} />{t('survey.pill')}
          </button>
        )}
        {/* No class card in the side menu, on any portal (owner, 2026-11-28); classes live on the Classes page. */}
        <div className="flex items-center justify-between gap-1 pt-1">
          <Link to="/play" aria-label={t('nav.allGames')} title={t('nav.allGames')} className={round}><GameController weight="bold" size={20} /></Link>
          <Link to="/help" aria-label={t('public.nav.help')} title={t('public.nav.help')} className={round}><Question weight="bold" size={20} /></Link>
          <button type="button" onClick={openReport} aria-label={t('report.open')} title={t('report.open')} className={round}><Flag weight="bold" size={20} /></button>
          <button type="button" onClick={() => setTeacher(null)} aria-label={t('nav.logOut')} title={t('nav.logOut')} className={round}><SignOut weight="bold" size={20} /></button>
        </div>
        {owner && <Link to="/owner" className="mt-3 min-h-10 px-3 rounded-pill inline-flex items-center justify-center font-bold text-sm no-underline text-text border-std border-border bg-danger hover:bg-blush">{t('nav.devPortal')}</Link>}
      </nav>}
      <nav aria-label={t('teacherNav.label')} className={`${withRail ? 'min-[1100px]:hidden ' : ''}flex-wrap w-full gap-0.5 p-0.5 rounded-[1.5rem] bg-surface border-std border-border mb-3`}>
        <NavLink to="/teacher" end className={link}><House weight="bold" size={16} />{t('teacherNav.home')}</NavLink>
        <NavLink to="/teacher/classes" className={link}><UsersThree weight="bold" size={16} />{!TIERS[tier].hasClasses ? t('teacherNav.students') : t('teacherNav.classes')}</NavLink>
        <NavLink to="/teacher/games" className={link}><GameController weight="bold" size={16} />{t('teacherNav.games')}</NavLink>
        <NavLink to="/teacher/sets" className={link}><Stack weight="bold" size={16} />{t('teacherNav.sets')}</NavLink>
        <NavLink to="/teacher/reports" className={link}><ChartBar weight="bold" size={16} />{t('teacherNav.reports')}</NavLink>
        <NavLink to="/teacher/themes" className={link}><PaintBrush weight="bold" size={16} />{t('teacherNav.themes')}</NavLink>
        <NavLink to="/teacher/achievements" className={link}><Sticker weight="bold" size={16} />{t('teacherNav.achievements')}</NavLink>
        {betaOn && <NavLink to="/teacher/beta" className={link}><Flask weight="bold" size={16} />{t('teacherNav.beta')}</NavLink>}
        {aff && <NavLink to="/teacher/affiliate" className={link}><Handshake weight="bold" size={16} />{t('teacherNav.affiliate')}</NavLink>}
        <NavLink to="/teacher/account" className={link}><UserCircle weight="bold" size={16} />{t('teacherNav.account')}</NavLink>
        {unfinished && (
          <button type="button" aria-expanded={showing} onClick={() => setOpen(!showing)}
            className={`min-h-8 px-3 rounded-pill font-bold text-xs inline-flex flex-1 justify-center whitespace-nowrap items-center gap-1.5 border-std border-border ${showing ? 'bg-surface-2' : 'bg-butter text-text'}`}>
            <RocketLaunch weight="fill" size={16} />{t('start.pill', { done: start.count, total: start.steps.length })}
          </button>
        )}
        {survey && (
          <button type="button" onClick={() => setSurveyOpen(true)}
            className="min-h-8 px-3 rounded-pill font-bold text-xs inline-flex flex-1 justify-center whitespace-nowrap items-center gap-1.5 border-std border-border bg-secondary">
            <ChatTeardropText weight="fill" size={16} />{t('survey.pill')}
          </button>
        )}
        <TrialChip />
      </nav>
      <TrialNotes />
      {survey && surveyOpen && <TeacherSurvey id={survey} onClose={() => { setSurveyOpen(false); void surveyDue().then(setSurvey); }} />}
      {beta && !onAccount && !onBeta && <BetaChecklist s={beta} />}
      {unfinished && showing && <GetStarted steps={start.steps} count={start.count} onFold={() => setOpen(false)} />}
    </>
  );
}


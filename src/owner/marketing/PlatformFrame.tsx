import { APP_DOMAIN } from '../../config';
import { useState } from 'react';
import { BookmarkSimple, ChatCircle, DotsThree, Globe, Heart, MusicNotes, PaperPlaneTilt, ShareFat, ThumbsUp } from '@phosphor-icons/react';
import { t } from '../../i18n';
import type { StringKey } from '../../i18n/en';
import { aspectFor } from './autopost';
import { PLATFORMS, type Post } from './plan';

// Each post shown in the frame it will live in on the platform (owner,
// 2026-12-06, queue 325: "in the instagram format with caption and
// everything, Facebook format, if its stories show where it blocks off because
// of the menus and text"). Plain shapes and generic icons, never a platform's
// logo. The shaded bands on tall videos are the parts the app covers with its
// menus, caption and buttons, from Meta's Stories and Reels ad specs (keep
// about the top 14% clear, and the bottom 20% on Stories or 35% on Reels) and
// TikTok's creative guidance (about the top 8%, bottom 23% and right 13%).
type Zone = { top: number; bottom: number; right: number };
const ZONES: Partial<Record<Post['format'], Zone>> = {
  story: { top: 14, bottom: 20, right: 0 },
  reel: { top: 14, bottom: 35, right: 15 },
  tiktok: { top: 8, bottom: 23, right: 13 },
  'video-pin': { top: 8, bottom: 20, right: 0 },
};
const HANDLE = 'gamify';
const pf = (p: Post) => PLATFORMS.find((x) => x.id === p.platform);

// The picture: the Canva design once it exists, a plain brand stand-in until then.
// `safe` keeps the stand-in's words inside a tall video's safe area (reviewer,
// 2026-12-06: the hook ran under the side buttons), as percents of the frame.
export function Picture({ post, big = false, safe }: { post: Post; big?: boolean; safe?: { top: number; bottom: number; right: number } }) {
  if (post.design?.thumb) return <img src={post.design.thumb} alt={post.alt ?? ''} className="w-full h-full object-cover" draggable="false" />;
  const words = <span className={`font-bold leading-tight ${big ? (safe ? 'text-lg' : 'text-xl') : 'text-[0.7rem]'} line-clamp-6`}>{post.hook}</span>;
  if (safe) return (
    <span className="relative block w-full h-full" style={{ background: pf(post)?.color ?? 'var(--pastel-lavender)' }}>
      <span className="absolute grid place-items-center text-center overflow-hidden p-2" style={{ top: `${safe.top}%`, bottom: `${safe.bottom}%`, left: '6%', right: `${Math.max(safe.right, 6)}%` }}>{words}</span>
    </span>
  );
  return (
    <span className="w-full h-full grid place-items-center text-center p-[8%]" style={{ background: pf(post)?.color ?? 'var(--pastel-lavender)' }}>
      {words}
    </span>
  );
}

function Avatar({ size = 'w-8 h-8' }: { size?: string }) {
  return <span className={`${size} rounded-full bg-[var(--dash-purple)] text-white grid place-items-center font-bold text-sm shrink-0`} aria-hidden="true">G</span>;
}

function Caption({ post, lines = 3 }: { post: Post; lines?: number }) {
  return (
    <p className="m-0 text-sm leading-snug whitespace-pre-wrap" style={{ display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
      <span className="font-bold">{HANDLE} </span>{post.caption}{post.tags?.length ? `\n${post.tags.join(' ')}` : ''}
    </p>
  );
}

// Tall video (Reels, Stories, TikTok, video pins): a phone screen with the
// covered bands shaded and labelled, the caption and buttons where the app puts them.
function TallFrame({ post, zones }: { post: Post; zones: boolean }) {
  const z = ZONES[post.format] ?? { top: 10, bottom: 25, right: 12 };
  const story = post.format === 'story';
  return (
    <div className="relative w-full aspect-[9/16] rounded-[1.5rem] overflow-hidden border-[6px] border-[#111] bg-black text-white">
      <Picture post={post} big safe={z} />
      {zones && (
        <>
          <span className="absolute inset-x-0 top-0 bg-black/45 grid place-items-center text-[0.65rem] font-bold uppercase tracking-wide" style={{ height: `${z.top}%` }}>{t('mkt.frame.covered')}</span>
          <span className="absolute inset-x-0 bottom-0 bg-black/45 grid place-items-start justify-center pt-1 text-[0.65rem] font-bold uppercase tracking-wide" style={{ height: `${z.bottom}%` }}>{t('mkt.frame.covered')}</span>
          {z.right > 0 && <span className="absolute right-0 bg-black/30" style={{ top: `${z.top}%`, bottom: `${z.bottom}%`, width: `${z.right}%` }} aria-hidden="true" />}
          <span className="absolute inset-x-[6%] border-2 border-dashed border-white/80 rounded-md pointer-events-none" style={{ top: `${z.top}%`, bottom: `${z.bottom}%`, right: `${Math.max(z.right, 6)}%` }} aria-hidden="true" />
        </>
      )}
      {story ? (
        <>
          <span className="absolute top-2 inset-x-2 grid gap-1.5">
            <span className="h-0.5 rounded bg-white/80" aria-hidden="true" />
            <span className="flex items-center gap-1.5 text-xs font-bold"><Avatar size="w-6 h-6" />{HANDLE}<span className="font-semibold opacity-70">2h</span></span>
          </span>
          <span className="absolute bottom-2 inset-x-2 flex items-center gap-2">
            <span className="flex-1 h-8 rounded-full border border-white/70 px-3 text-xs grid items-center opacity-80">{t('mkt.frame.reply')}</span>
            <Heart size={20} aria-hidden="true" /><PaperPlaneTilt size={20} aria-hidden="true" />
          </span>
        </>
      ) : (
        <>
          <span className="absolute right-2 bottom-[24%] grid gap-3 justify-items-center text-[0.6rem] font-bold" aria-hidden="true">
            <Avatar size="w-7 h-7" /><Heart size={22} weight="fill" /><ChatCircle size={22} weight="fill" /><BookmarkSimple size={22} weight="fill" /><ShareFat size={22} weight="fill" />
          </span>
          <span className="absolute left-2.5 right-[18%] bottom-2.5 grid gap-1 text-xs" style={{ textShadow: '0 1px 2px rgba(0,0,0,.6)' }}>
            <span className="font-bold">@{HANDLE}</span>
            <span className="leading-snug line-clamp-2">{post.caption}</span>
            {post.sound && <span className="flex items-center gap-1 opacity-90 min-w-0"><MusicNotes size={12} className="shrink-0" aria-hidden="true" /><span className="truncate min-w-0">{post.sound}</span></span>}
          </span>
        </>
      )}
    </div>
  );
}

function FeedFrame({ post }: { post: Post }) {
  const carousel = post.format === 'carousel';
  return (
    <div className="w-full rounded-[12px] border border-[var(--dash-line)] bg-white text-[#111] overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 text-sm font-bold"><Avatar />{HANDLE}<DotsThree size={20} className="ml-auto" aria-hidden="true" /></div>
      <div className="relative w-full" style={{ aspectRatio: aspectFor(post) }}>
        <Picture post={post} big />
        {carousel && <span className="absolute top-2 right-2 rounded-full bg-black/60 text-white text-xs font-bold px-2 py-0.5">1/{Math.max(post.onScreen?.length ?? 1, 2)}</span>}
      </div>
      <div className="px-3 py-2 grid gap-1.5">
        <div className="flex items-center gap-3" aria-hidden="true"><Heart size={22} /><ChatCircle size={22} /><PaperPlaneTilt size={22} />
          {carousel && <span className="mx-auto flex gap-1">{Array.from({ length: Math.min(Math.max(post.onScreen?.length ?? 2, 2), 6) }, (_, i) => <span key={i} className={`w-1.5 h-1.5 rounded-full ${i ? 'bg-[#ccc]' : 'bg-[var(--dash-purple)]'}`} />)}</span>}
          <BookmarkSimple size={22} className="ml-auto" /></div>
        <Caption post={post} />
      </div>
    </div>
  );
}

function FacebookFrame({ post, ad }: { post: Post; ad: boolean }) {
  return (
    <div className="w-full rounded-[12px] border border-[var(--dash-line)] bg-white text-[#111] overflow-hidden">
      <div className="flex items-center gap-2 px-3 pt-3 pb-2"><Avatar size="w-9 h-9" /><span className="grid leading-tight"><span className="text-sm font-bold">Gamify</span><span className="text-xs text-[#666] flex items-center gap-1">{ad ? t('mkt.frame.sponsored') : t('mkt.frame.justNow')} · <Globe size={11} aria-hidden="true" /></span></span><DotsThree size={20} className="ml-auto" aria-hidden="true" /></div>
      {/* The clamp sits on the words, not the padded box, so no half line shows (reviewer, 2026-12-06). */}
      <div className="px-3 pb-2"><p className="m-0 text-sm leading-snug whitespace-pre-wrap" style={{ display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{post.caption}</p></div>
      <div className="w-full" style={{ aspectRatio: post.format === 'image' || ad ? '1 / 1' : aspectFor(post) }}><Picture post={post} big /></div>
      {ad && <div className="flex items-center gap-2 px-3 py-2 bg-[#f2f2f2]"><span className="grid leading-tight flex-1 min-w-0"><span className="text-xs text-[#666] uppercase">gamify</span><span className="text-sm font-bold truncate">{post.hook}</span></span><span className="rounded-md bg-[#e4e4e7] px-3 py-1.5 text-sm font-bold">{t('mkt.frame.learnMore')}</span></div>}
      <div className="flex justify-around border-t border-[var(--dash-line)] mx-3 py-2 text-sm font-semibold text-[#555]" aria-hidden="true">
        <span className="flex items-center gap-1"><ThumbsUp size={18} />{t('mkt.frame.like')}</span><span className="flex items-center gap-1"><ChatCircle size={18} />{t('mkt.frame.comment')}</span><span className="flex items-center gap-1"><ShareFat size={18} />{t('mkt.frame.share')}</span>
      </div>
    </div>
  );
}

function PinFrame({ post }: { post: Post }) {
  return (
    <div className="w-full grid gap-2 text-[#111]">
      <div className="relative w-full rounded-[1rem] overflow-hidden" style={{ aspectRatio: '2 / 3' }}>
        <Picture post={post} big />
        <span className="absolute top-2 right-2 rounded-full bg-[#111] text-white text-xs font-bold px-3 py-1.5">{t('mkt.frame.save')}</span>
      </div>
      <p className="m-0 font-bold text-sm leading-snug line-clamp-2">{post.hook}</p>
      <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-[#555]"><Avatar size="w-5 h-5" />Gamify</p>
    </div>
  );
}

function SearchFrame({ post }: { post: Post }) {
  return (
    <div className="w-full rounded-[12px] border border-[var(--dash-line)] bg-white text-[#111] p-4 grid gap-1">
      <span className="text-xs font-bold">{t('mkt.frame.sponsored')}</span>
      <span className="flex items-center gap-2 text-sm"><Avatar size="w-6 h-6" /><span className="grid leading-tight"><span className="font-semibold">Gamify</span><span className="text-xs text-[#555]">{post.link.replace(/^https?:\/\//, '').replace('{site}', APP_DOMAIN).split('?')[0]}</span></span></span>
      <span className="text-lg text-[#1a0dab] leading-snug">{post.hook}</span>
      <span className="text-sm text-[#444] leading-snug">{post.caption}</span>
    </div>
  );
}

// The frame for one post, with a switch for the covered bands on tall videos.
export default function PlatformFrame({ post, className = '' }: { post: Post; className?: string }) {
  const [zones, setZones] = useState(true);
  const tall = !!ZONES[post.format] || post.format === 'tiktok';
  const label = `${pf(post)?.label ?? post.platform} · ${t(`mkt.format.${post.format}` as StringKey)}`;
  return (
    <figure className={`m-0 grid gap-2 content-start ${className}`} aria-label={t('mkt.frame.label', { where: label })}>
      <figcaption className="flex items-center gap-2 text-xs font-bold text-muted uppercase tracking-wide">
        {label}
        {tall && <label className="ml-auto flex items-center gap-1.5 normal-case tracking-normal font-semibold"><input type="checkbox" checked={zones} onChange={(e) => setZones(e.target.checked)} />{t('mkt.frame.showZones')}</label>}
      </figcaption>
      {tall ? <div className="w-full max-w-[18rem] justify-self-center"><TallFrame post={post} zones={zones} /></div>
        : post.platform === 'pinterest' ? <PinFrame post={post} />
        : post.format === 'search-ad' ? <SearchFrame post={post} />
        : post.platform === 'facebook' || post.platform === 'meta-ads' ? <FacebookFrame post={post} ad={post.platform === 'meta-ads'} />
        : <FeedFrame post={post} />}
    </figure>
  );
}

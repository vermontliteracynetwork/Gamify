import { TemplateLock, useTemplateAccess } from './templateAccess';
import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, DownloadSimple, Printer } from '@phosphor-icons/react';
import { GAMES } from '../../games/registry';
import { t } from '../../i18n';
import type { ThemePieceSpec } from '../types';
import { buttonClasses } from '../../ui/kit';
import { hasShape, shapePath } from './shapes';
import { ZonesSvg } from './BoardZones';
import { boardZones, CODE, codeBits, codeX, cutBox, isRound, MARKER, markerCenters, OUTLINE_STROKE, outlineBox, pageSize, sideways, templatePieces } from './template';
import { gameIdFromSlug, gameSlug } from '../../games/slug';

function wrap(text: string, max: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of text.split(' ')) { if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) out.push(cur);
  return out;
}

// One printed page for one piece: corner squares, page number squares, what
// to draw, and the outline at the piece's shape. Students draw inside the
// outline, then the teacher photographs the pages into the Theme Builder.
export function TemplateSheet({ gameName, piece, page, total }: { gameName: string; piece: ThemePieceSpec; page: number; total: number }) {
  // A wide scene prints on a sideways page, filling it (owner, 2026-12-04).
  const land = sideways(piece);
  const P = pageSize(land);
  const box = outlineBox(piece, land);
  const ink = '#3a3a3a';
  // The safe line is dashed (the /brand template sheet mockup), with the
  // piece's name and size under it. When a tall piece leaves no room under
  // its outline, the label moves down to the notes at the foot of the page.
  const dash = `${OUTLINE_STROKE * 3.4} ${OUTLINE_STROKE * 2.2}`;
  const bottom = box.y + box.height;
  const roomy = piece.id === 'dice' || bottom + 70 <= 1995;
  // A tall piece keeps a clear gap between its outline and the caption (Quality Reviewer, 2026-12-04).
  const sizeY = land ? bottom + 58 : piece.id === 'dice' ? bottom + 130 : roomy ? bottom + 60 : Math.max(2028, bottom + 52);
  const noteY = land ? sizeY + 54 : roomy ? 2030 : sizeY + 40, footY = land ? P.height - 100 : roomy ? 2085 : sizeY + 82;
  const titleY = land ? 212 : 240, hintY = land ? 262 : 300;
  const outline = { fill: 'none', stroke: ink, strokeWidth: OUTLINE_STROKE, strokeDasharray: dash };
  // A background with parts some screens cut off (drawn as gray checks).
  const cut = !!boardZones(piece, box).safe;
  return (
    <svg viewBox={`0 0 ${P.width} ${P.height}`} className={`template-sheet${land ? ' land' : ''}`} role="img" aria-label={t('builder.sheet', { n: page, piece: piece.label })}
      style={{ fontFamily: "'Inclusive Sans', system-ui, sans-serif" }}>
      <rect width={P.width} height={P.height} fill="#fff" />
      {markerCenters(land).map(([x, y], i) => (
        <g key={i}>
          <rect x={x - MARKER.size / 2} y={y - MARKER.size / 2} width={MARKER.size} height={MARKER.size} fill="#000" />
          {i === 0 && <rect x={x - 20} y={y - 20} width={40} height={40} fill="#fff" />}
        </g>
      ))}
      {codeBits(page).map((bit, b) => (
        <rect key={b} x={codeX(b, land) + 2} y={CODE.y + 2} width={CODE.size - 4} height={CODE.size - 4} fill={bit ? '#000' : '#fff'} stroke="#000" strokeWidth={4} />
      ))}
      <text x={P.width / 2} y={titleY} textAnchor="middle" fontSize={64} fontWeight={700} fill="#000">{piece.label}</text>
      {/* The hint wraps (a power-up's power can be long), never cut off. */}
      {wrap(piece.hint ?? '', 66).slice(0, 3).map((ln, i, all) => (
        <text key={i} x={P.width / 2} y={hintY + i * 42 - (all.length - 1) * 8} textAnchor="middle" fontSize={34} fill="#333">{ln}</text>
      ))}
      <text x={P.width / 2} y={sizeY} textAnchor="middle" fontSize={32} fontWeight={700} fill="#555">{t('builder.sheetSize', { piece: piece.label, w: piece.width, h: piece.height })}</text>
      <text x={P.width / 2} y={noteY} textAnchor="middle" fontSize={30} fill="#555">{t(piece.covered?.length ? (cut ? 'builder.sheetNoteBoardCut' : 'builder.sheetNoteBoard') : cut ? 'builder.sheetNoteCut' : 'builder.sheetNote')}</text>
      {piece.id === 'dice'
        // The die: all six sides on one strip, one square each, numbered (teacher, 2026-11-08).
        ? Array.from({ length: 6 }, (_, k) => { const w = box.width / 6; return (
            <g key={k}>
              <rect x={box.x + k * w + 8} y={box.y + 8} width={w - 16} height={box.height - 16} rx={22} {...outline} />
              <text x={box.x + k * w + w / 2} y={box.y + box.height + 56} textAnchor="middle" fontSize={40} fontWeight={700} fill="#555">{t('builder.dieSide', { n: k + 1 })}</text>
            </g>); })
        : hasShape(piece.id)
        ? <path d={shapePath(piece.id, box.x, box.y, box.width, box.height)!} {...outline} strokeLinejoin="round" />
        : isRound(piece)
        ? <ellipse cx={box.x + box.width / 2} cy={box.y + box.height / 2} rx={box.width / 2} ry={box.height / 2} {...outline} />
        : <rect x={box.x} y={box.y} width={box.width} height={box.height} rx={18} {...outline} />}
      {/* Backgrounds: the game board's place in black and the parts some
          screens cut off in gray checks (owner, 2026-12-04). */}
      <ZonesSvg piece={piece} box={cutBox(piece, land)} line={6} edge={false} note={false} />
      {/* The cut-off note sits outside the drawing, up the left side, so it
          never ends up in the art. */}
      {cut && (
        <text transform={`translate(${box.x - 26} ${box.y + box.height / 2}) rotate(-90)`} textAnchor="middle" fontSize={28} fontWeight={700} fill="#6b6b6b">{t('builder.zone.cropSide')}</text>
      )}
      <text x={P.width / 2} y={footY} textAnchor="middle" fontSize={30} fill="#555">{t('builder.sheetFooter', { game: gameName, n: page, total })}</text>
    </svg>
  );
}

// Every template page for one game, ready to print (one piece per page).
// Always blank: the Classic look is shown in the blog's theme guides, never
// printed (teacher, 2026-10-28). `guide`: opened from the public guide.
export default function TemplatePage({ guide = false }: { guide?: boolean }) {
  const gameId = gameIdFromSlug(useParams().gameId);
  const game = [...GAMES].find((g) => g.id === gameId);
  const access = useTemplateAccess(gameId ?? '');
  const [making, setMaking] = useState<'' | 'busy' | 'failed'>('');
  // A game not released yet: a way back, never a blank page.
  if (!game) return (
    <main className="max-w-xl mx-auto p-6 grid gap-4 justify-items-start">
      <p className="text-lg font-semibold m-0">{t('builder.templateSoon')}</p>
      <Link to={guide ? '/blog/themes' : '/teacher/themes'} className={buttonClasses('secondary')}><ArrowLeft weight="bold" size={18} />{t(guide ? 'guide.all' : 'builder.backToBuilder')}</Link>
    </main>
  );
  const pages = templatePieces(game);
  // The same pages as one PDF, upright Letter, ready to print at 100%.
  const download = async () => {
    setMaking('busy');
    try {
      const [{ fileSlug, saveFile }, { printPagesPdf }] = await Promise.all([import('./download'), import('./printPdf')]);
      saveFile(await printPagesPdf(game.name, pages), `${fileSlug(game.name)}-theme-printable-pages.pdf`);
      setMaking('');
    } catch { setMaking('failed'); }
  };
  const back = guide ? `/blog/themes/${gameSlug(game.id)}` : `/teacher/themes/${gameSlug(game.id)}`;
  if (access !== 'ok') {
    return (
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 grid gap-4">
        <Link to={back} className={buttonClasses('secondary', 'justify-self-start')}><ArrowLeft weight="bold" size={18} />{t(guide ? 'guide.back' : 'builder.backToBuilder')}</Link>
        <TemplateLock access={access} />
      </main>
    );
  }
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16">
     <div className="template-wrap max-w-[52rem] mx-auto">
      <div className="no-print flex flex-wrap items-center gap-3 mb-6">
        <Link to={guide ? `/blog/themes/${gameSlug(game.id)}` : `/teacher/themes/${gameSlug(game.id)}`} className={buttonClasses('secondary')}><ArrowLeft weight="bold" size={18} />{t(guide ? 'guide.back' : 'builder.backToBuilder')}</Link>
        <button type="button" disabled={making === 'busy'} onClick={() => void download()} className={buttonClasses('main')}><DownloadSimple weight="bold" size={18} />{t('builder.dl.blank')}</button>
        <button type="button" onClick={() => window.print()} className={buttonClasses('secondary')}><Printer weight="bold" size={18} />{t('builder.print')}</button>
        <p className="font-bold" role="status">{making === 'busy' ? t('builder.dl.making') : making === 'failed' ? t('builder.dl.failed') : t('builder.printNote', { count: pages.length })}</p>
      </div>
      <div className="template-list grid gap-6 bg-border-soft border-std border-border rounded-panel p-4 sm:p-8 print:bg-transparent print:border-0 print:p-0 print:rounded-none">
        {pages.map((p, i) => (
          <div key={p.id} className={`template-page${sideways(p) ? ' land' : ''} bg-white border-thin border-border-soft overflow-hidden shadow-[0_2px_8px_rgba(29,26,51,0.18)] print:shadow-none`}>
            <TemplateSheet gameName={game.name} piece={p} page={i + 1} total={pages.length} />
          </div>
        ))}
      </div>
     </div>
    </main>
  );
}

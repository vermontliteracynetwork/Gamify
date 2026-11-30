import { useState } from 'react';
import { CalendarStar, Check, MagnifyingGlass, Plus, X } from '@phosphor-icons/react';
import { t } from '../../i18n';
import { fieldClasses } from '../../ui/kit';
import { SPECIAL_DAYS, searchTags, tagLabel } from '../tags';

// Tags for a shared theme (owner, 2026-11-30: "make sure tags are searchable
// and added on enter. show special days but dont show other specific
// categories ... special days are only selectable for public themes"). Type
// to search the fixed tag list and press Enter to add the first match;
// picked tags sit above as chips. Special days show as their own row, only
// when the theme is going public.
export default function TagPicker({ value, onChange, specials }: { value: string[]; onChange: (tags: string[]) => void; specials: boolean }) {
  const [query, setQuery] = useState('');
  const special = new Set(SPECIAL_DAYS.map((d) => d.tag));
  const found = searchTags(query).filter((x) => !special.has(x.id) && !value.includes(x.id));
  const add = (id: string) => { if (!value.includes(id)) onChange([...value, id]); setQuery(''); };
  const remove = (id: string) => onChange(value.filter((x) => x !== id));
  const plain = value.filter((id) => !special.has(id));
  return (
    <div className="grid gap-3">
      <div className="grid gap-2">
        <label htmlFor="tag-search" className="font-bold">{t('builder.tags')}</label>
        <div className="relative max-w-md">
          <MagnifyingGlass size={18} weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input id="tag-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('builder.tagsSearch')} autoComplete="off"
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (found[0]) add(found[0].id); } }}
            aria-describedby="tag-hint" className={fieldClasses('md', 'w-full pl-9')} />
        </div>
        <p id="tag-hint" className="text-xs font-semibold text-muted m-0">{t('builder.tagsEnter')}</p>
        {query.trim() && (found.length ? (
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={t('builder.tagsMatches')}>
            {found.slice(0, 12).map((x, i) => (
              <li key={x.id}><button type="button" onClick={() => add(x.id)} className={`min-h-10 px-3 rounded-pill border-std font-bold text-sm inline-flex items-center gap-1.5 ${i === 0 ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}><Plus weight="bold" size={14} aria-hidden="true" />{x.label}</button></li>
            ))}
          </ul>
        ) : <p className="text-sm font-semibold text-muted m-0">{t('builder.tagsNoMatch')}</p>)}
        {plain.length > 0 && (
          <ul className="flex flex-wrap gap-2 list-none p-0 m-0" aria-label={t('builder.tagsPicked')}>
            {plain.map((id) => (
              <li key={id}><button type="button" onClick={() => remove(id)} aria-label={t('builder.tagRemove', { name: tagLabel(id) })} className="min-h-10 px-3 rounded-pill border-std border-border bg-butter font-bold text-sm inline-flex items-center gap-1.5">{tagLabel(id)}<X weight="bold" size={14} aria-hidden="true" /></button></li>
            ))}
          </ul>
        )}
      </div>
      {specials && (
        <div className="grid gap-2">
          <p className="font-bold m-0 flex items-center gap-2"><CalendarStar weight="bold" size={18} aria-hidden="true" />{t('builder.specialDays')}</p>
          <div className="flex flex-wrap gap-2">
            {SPECIAL_DAYS.map((d) => {
              const on = value.includes(d.tag);
              return <button key={d.tag} type="button" aria-pressed={on} onClick={() => (on ? remove(d.tag) : add(d.tag))} className={`min-h-10 px-3 rounded-pill border-std font-bold text-sm inline-flex items-center gap-1.5 ${on ? 'bg-butter border-border' : 'bg-surface border-border-soft'}`}>{on && <Check weight="bold" size={14} aria-hidden="true" />}{d.name}</button>;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

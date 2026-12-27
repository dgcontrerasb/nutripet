import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Reminder } from '../types';
import { FoodPicture } from './FoodPicture';
import { getLocalDateString, getReminderKind } from './reminders/reminderUtils';
import { ReminderActions, ReminderRow } from './salud/ReminderRow';
import { BTN, CARD, H2, LINK } from './salud/ui';

interface Props {
  reminders: Reminder[];
  isEn: boolean;
  isDemo: boolean;
  todayStr: string;
  formatDate: (date: string) => string;
  openId: string | null;
  setOpenId: (id: string | null) => void;
  actions: ReminderActions;
  onAddOnDate: (dateStr: string) => void;
}

const ROUND = 'flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-200 cursor-pointer hover:border-stone-900 dark:hover:border-stone-200';

export const RemindersCalendar: React.FC<Props> = ({ reminders, isEn, isDemo, todayStr, formatDate, openId, setOpenId, actions, onAddOnDate }) => {
  const [selected, setSelected] = useState(todayStr);
  const [month, setMonth] = useState(todayStr.slice(0, 7));
  const locale = isEn ? 'en-US' : 'es-ES';

  const [year, monthNumber] = month.split('-').map(Number);
  const first = new Date(year, monthNumber - 1, 1);
  // La semana empieza el lunes
  const blanks = (first.getDay() + 6) % 7;
  const totalDays = new Date(year, monthNumber, 0).getDate();
  const title = first.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Date(2024, 0, i + 1).toLocaleDateString(locale, { weekday: 'short' }).replace('.', '')),
    [locale]
  );

  const byDate = useMemo(() => {
    const map = new Map<string, Reminder[]>();
    [...reminders].sort((a, b) => Number(a.completed) - Number(b.completed)).forEach(r => map.set(r.dueDate, [...(map.get(r.dueDate) ?? []), r]));
    return map;
  }, [reminders]);

  const ofDay = byDate.get(selected) ?? [];
  const restOfMonth = reminders
    .filter(r => r.dueDate.startsWith(month) && r.dueDate !== selected)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const move = (step: number) => setMonth(getLocalDateString(new Date(year, monthNumber - 1 + step, 1)).slice(0, 7));
  const rows = (list: Reminder[]) => (
    <ul className="mt-3 space-y-3">
      {list.map(rem => (
        <ReminderRow key={rem.id} rem={rem} isEn={isEn} isDemo={isDemo} todayStr={todayStr} formatDate={formatDate} open={openId === rem.id} onOpen={setOpenId} {...actions} />
      ))}
    </ul>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
      <section className={`${CARD} self-start p-3 sm:p-6`}>
        <div className="flex items-center justify-between gap-2">
          <h2 className={`${H2} first-letter:uppercase`} aria-live="polite">{title}</h2>
          <div className="flex items-center gap-2">
            {month !== todayStr.slice(0, 7) && (
              <button type="button" onClick={() => { setMonth(todayStr.slice(0, 7)); setSelected(todayStr); }} className={`${LINK} px-1`}>{isEn ? 'Today' : 'Hoy'}</button>
            )}
            <button type="button" onClick={() => move(-1)} aria-label={isEn ? 'Previous month' : 'Mes anterior'} className={ROUND}><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => move(1)} aria-label={isEn ? 'Next month' : 'Mes siguiente'} className={ROUND}><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 text-center text-sm text-stone-600 dark:text-stone-400" aria-hidden="true">
          {weekdays.map(d => <span key={d}>{d}</span>)}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-y-1">
          {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: totalDays }, (_, i) => {
            const date = `${month}-${String(i + 1).padStart(2, '0')}`;
            const list = byDate.get(date) ?? [];
            const active = date === selected;
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelected(date)}
                aria-pressed={active}
                aria-current={date === todayStr ? 'date' : undefined}
                aria-label={`${formatDate(date)}${list.length ? `: ${list.map(r => r.name).join(', ')}` : ''}`}
                className={`relative flex h-16 min-w-0 flex-col items-center rounded-xl pt-1 text-base cursor-pointer sm:h-20 ${
                  active
                    ? 'font-extrabold text-stone-900 dark:text-stone-100 ring-2 ring-inset ring-stone-900 dark:ring-stone-100'
                    : date === todayStr
                    ? 'font-extrabold text-[#1f7a4d] dark:text-[#7fd3a6] underline underline-offset-4'
                    : 'text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {i + 1}
                {list.length > 0 && (
                  <FoodPicture foodId={getReminderKind(list[0], isEn).picture} className={`h-8 w-8 sm:h-10 sm:w-10 ${list[0].completed ? 'opacity-50' : ''}`} />
                )}
                {list.length > 1 && <span className="absolute bottom-0.5 right-1 text-xs font-extrabold">{list.length}</span>}
              </button>
            );
          })}
        </div>
      </section>

      <div className="space-y-8">
        <section>
          <h2 className={H2}>{selected === todayStr ? (isEn ? 'Today' : 'Hoy') : formatDate(selected)}</h2>
          {ofDay.length > 0 ? rows(ofDay) : <p className="mt-2 text-base text-stone-600 dark:text-stone-400">{isEn ? 'Nothing planned.' : 'Nada programado.'}</p>}
          <button type="button" onClick={() => onAddOnDate(selected)} className={`${BTN} mt-4 w-full`}>
            {isEn ? 'Add on this day' : 'Agregar en este día'}
          </button>
        </section>
        {restOfMonth.length > 0 && (
          <section>
            <h2 className={`${H2} first-letter:uppercase`}>{isEn ? `More in ${first.toLocaleDateString(locale, { month: 'long' })}` : `Más en ${first.toLocaleDateString(locale, { month: 'long' })}`}</h2>
            {rows(restOfMonth)}
          </section>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Reminder } from '../../types';
import { FoodPicture } from '../FoodPicture';
import { getDueText, getReminderKind } from '../reminders/reminderUtils';
import { BTN_LINE, DeleteButton } from './ui';

export interface ReminderActions {
  onToggle: (rem: Reminder) => void;
  onWhatsApp: (rem: Reminder) => void;
  onGoogleCalendar: (rem: Reminder) => void;
  onDelete: (id: string) => void;
}

interface Props extends ReminderActions {
  rem: Reminder;
  isEn: boolean;
  isDemo: boolean;
  todayStr: string;
  formatDate: (date: string) => string;
  open: boolean;
  onOpen: (id: string | null) => void;
}

export const ReminderRow: React.FC<Props> = ({
  rem, isEn, isDemo, todayStr, formatDate, open, onOpen, onToggle, onWhatsApp, onGoogleCalendar, onDelete
}) => {
  const kind = getReminderKind(rem, isEn);
  const due = getDueText(rem, todayStr, isEn);
  return (
    <li id={`rec-${rem.id}`} className="scroll-mt-24 py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOpen(open ? null : rem.id)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
        >
          <FoodPicture foodId={kind.picture} className={`h-16 w-16 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem] ${rem.completed ? 'opacity-60' : ''}`} />
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{rem.name}</span>
            <span className="mt-0.5 block text-sm text-stone-600 dark:text-stone-400">
              <span className={`whitespace-nowrap ${due.tone === 'late' ? 'font-bold text-[#c0281f] dark:text-[#ffb4ac]' : due.tone === 'soon' ? 'font-bold text-stone-900 dark:text-stone-100' : ''}`}>{due.text} ·</span>{' '}
              <span className="whitespace-nowrap">{formatDate(rem.dueDate)}</span>
            </span>
          </span>
          <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onToggle(rem)}
          aria-pressed={rem.completed}
          aria-label={
            rem.completed
              ? (isEn ? `Mark ${rem.name} as pending` : `Marcar ${rem.name} como pendiente`)
              : (isEn ? `Mark ${rem.name} as done` : `Marcar ${rem.name} como hecho`)
          }
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 cursor-pointer transition-colors ${
            rem.completed
              ? 'border-[#1f7a4d] bg-[#1f7a4d] text-white'
              : 'border-stone-300 dark:border-stone-600 text-stone-400 dark:text-stone-500 hover:border-[#1f7a4d] hover:text-[#1f7a4d]'
          }`}
        >
          <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>

      {open && (
        <div className="mt-2 space-y-3 sm:pl-[5.25rem]">
          {(rem.dosage || rem.notes) && (
            <div className="space-y-1 text-base leading-relaxed text-stone-700 dark:text-stone-300 break-words">
              {rem.dosage && <p><strong className="text-stone-900 dark:text-stone-100">{isEn ? 'Dose:' : 'Dosis:'}</strong> {rem.dosage}</p>}
              {rem.notes && <p>{rem.notes}</p>}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            {!rem.completed && (
              <>
                <button type="button" onClick={() => onWhatsApp(rem)} className={BTN_LINE}>{isEn ? 'Send by WhatsApp' : 'Enviar por WhatsApp'}</button>
                <button type="button" onClick={() => onGoogleCalendar(rem)} className={BTN_LINE}>Google Calendar</button>
              </>
            )}
            {!isDemo && <DeleteButton isEn={isEn} onDelete={() => onDelete(rem.id)} />}
          </div>
        </div>
      )}
    </li>
  );
};

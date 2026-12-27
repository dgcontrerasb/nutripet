import React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Reminder } from '../../types';
import { FoodPicture } from '../FoodPicture';
import { getDueText, getReminderKind } from '../reminders/reminderUtils';
import { GoogleCalendarIcon, WhatsAppIcon } from './BrandIcons';
import { BTN_LINE, CARD, DeleteButton } from './ui';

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
  const more = Boolean(rem.dosage || rem.notes || !isDemo);
  const due = getDueText(rem, todayStr, isEn);
  return (
    <li id={`rec-${rem.id}`} className={`${CARD} scroll-mt-24 p-3 sm:p-4`}>
      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => onOpen(open ? null : rem.id)}
          aria-expanded={open}
          disabled={!more}
          className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3 text-left cursor-pointer"
        >
          <FoodPicture foodId={kind.picture} className={`h-14 w-14 shrink-0 sm:h-16 sm:w-16 ${rem.completed ? 'opacity-60' : ''}`} />
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{rem.name}</span>
            <span className="mt-0.5 block text-sm text-stone-600 dark:text-stone-400">
              <span className={`whitespace-nowrap ${due.tone === 'late' ? 'font-bold text-[#c0281f] dark:text-[#ffb4ac]' : due.tone === 'soon' ? 'font-bold text-stone-900 dark:text-stone-100' : ''}`}>{due.text} ·</span>{' '}
              <span className="whitespace-nowrap">{formatDate(rem.dueDate)}</span>
            </span>
          </span>
          {more && <ChevronDown className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />}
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

      {!rem.completed && (
        <div className="mt-3 grid grid-cols-2 gap-2 no-print">
          <button type="button" onClick={() => onWhatsApp(rem)} aria-label={isEn ? `Send ${rem.name} by WhatsApp` : `Enviar ${rem.name} por WhatsApp`} className={`${BTN_LINE} px-2!`}>
            <WhatsAppIcon className="h-5 w-5 shrink-0" />
            WhatsApp
          </button>
          <button type="button" onClick={() => onGoogleCalendar(rem)} aria-label={isEn ? `Save ${rem.name} in Google Calendar` : `Guardar ${rem.name} en Google Calendar`} className={`${BTN_LINE} px-2!`}>
            <GoogleCalendarIcon className="h-5 w-5 shrink-0" />
            <span><span className="hidden sm:inline">Google </span>Calendar</span>
          </button>
        </div>
      )}

      {open && more && (
        <div className="mt-2 space-y-3 sm:pl-[5.25rem]">
          {(rem.dosage || rem.notes) && (
            <div className="space-y-1 text-base leading-relaxed text-stone-700 dark:text-stone-300 break-words">
              {rem.dosage && <p><strong className="text-stone-900 dark:text-stone-100">{isEn ? 'Dose:' : 'Dosis:'}</strong> {rem.dosage}</p>}
              {rem.notes && <p>{rem.notes}</p>}
            </div>
          )}
          {!isDemo && <DeleteButton isEn={isEn} onDelete={() => onDelete(rem.id)} />}
        </div>
      )}
    </li>
  );
};

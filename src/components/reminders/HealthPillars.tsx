import React from 'react';
import { FoodPicture } from '../FoodPicture';
import { CARD_TAP } from '../salud/ui';
import type { Reminder } from '../../types';
import type { ShieldPillars } from './reminderUtils';

interface Props {
  pillars: ShieldPillars;
  isEn: boolean;
  formatDate: (date: string) => string;
  /** Con fecha abre ese recordatorio; sin fecha empieza a agregarla. */
  onOpen: (rem: Reminder) => void;
  onAdd: (pillar: 'vaccine' | 'flea' | 'deworm') => void;
}

/** Los tres cuidados preventivos: dibujo, nombre y si hay fecha. Nunca afirma que la mascota esté protegida. */
export const HealthPillars: React.FC<Props> = ({ pillars, isEn, formatDate, onOpen, onAdd }) => {
  const items = [
    { key: 'vaccine', picture: 'vacuna', label: isEn ? 'Vaccines' : 'Vacunas', rem: pillars.nextVaccine, days: pillars.vaccineDays, f: true },
    { key: 'flea', picture: 'pipeta', label: isEn ? 'Fleas and ticks' : 'Pulgas y garrapatas', rem: pillars.nextFlea, days: pillars.fleaDays, f: false },
    { key: 'deworm', picture: 'pastillas', label: isEn ? 'Internal parasites' : 'Parásitos internos', rem: pillars.nextDeworm, days: pillars.dewormDays, f: false }
  ] as const;

  const status = (days: number | null, f: boolean) => {
    if (days === null) return isEn ? 'No date' : 'Sin fecha';
    if (days < 0) return isEn ? 'Overdue' : f ? 'Vencida' : 'Vencido';
    if (days === 0) return isEn ? 'Today' : 'Es hoy';
    return isEn ? 'Scheduled' : f ? 'Programada' : 'Programado';
  };

  return (
    <div id="vaccine-radar-pillars" className="grid grid-cols-3 gap-2.5 sm:gap-5">
      {items.map(({ key, picture, label, rem, days, f }) => (
        <button
          key={key}
          type="button"
          onClick={() => (rem ? onOpen(rem) : onAdd(key))}
          className={`${CARD_TAP} flex min-w-0 flex-col items-center px-1.5 pt-3 pb-3.5 text-center sm:pt-4 sm:pb-5`}
        >
          <FoodPicture foodId={picture} className="h-20 w-20 sm:h-28 sm:w-28" />
          <span className="mt-1 text-sm font-bold leading-tight text-stone-900 dark:text-stone-100 sm:text-base">{label}</span>
          <span className={`mt-1 text-sm leading-tight ${days !== null && days < 0 ? 'font-bold text-[#c0281f] dark:text-[#ffb4ac]' : 'text-stone-600 dark:text-stone-400'}`}>
            {status(days, f)}
            {rem && <span className="block">{formatDate(rem.dueDate)}</span>}
          </span>
          {!rem && <span className="mt-1 text-sm font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400">{isEn ? 'Add' : 'Agregar'}</span>}
        </button>
      ))}
    </div>
  );
};

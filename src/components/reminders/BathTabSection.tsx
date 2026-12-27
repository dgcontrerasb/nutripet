import React, { useState } from 'react';
import { BathLog, PetProfile, Reminder } from '../../types';
import { FoodPicture } from '../FoodPicture';
import { ReminderActions, ReminderRow } from '../salud/ReminderRow';
import { BTN, DeleteButton, CARD, CARD_TAP, H2, LINK, LIST } from '../salud/ui';
import { getBathLogName, getGroomingPicture } from './reminderUtils';

interface BathTabSectionProps {
  pet: PetProfile;
  isDemo: boolean;
  isEn: boolean;
  todayStr: string;
  lastBath: BathLog | null;
  daysSinceLastBath: number | null;
  nextBathReminder: Reminder | undefined;
  bathReminders: Reminder[];
  bathLogs: BathLog[];
  openId: string | null;
  setOpenId: (id: string | null) => void;
  actions: ReminderActions;
  formatDisplayDate: (dateStr: string) => string;
  onOpenBathModal: () => void;
  onAddQuickBathTemplate: (name: string, bathType: BathLog['type'], daysToNext: number, shampooUsed: string) => void;
  onDeleteBathLog: (id: string) => void;
}

const FIRST_LOGS = 5;

export const BathTabSection: React.FC<BathTabSectionProps> = ({
  pet, isDemo, isEn, todayStr, lastBath, daysSinceLastBath, nextBathReminder, bathReminders, bathLogs,
  openId, setOpenId, actions, formatDisplayDate, onOpenBathModal, onAddQuickBathTemplate, onDeleteBathLog
}) => {
  const [allLogs, setAllLogs] = useState(false);
  const t = (es: string, en: string) => (isEn ? en : es);
  const services: Array<{ picture: string; label: string; every: string; args: [string, BathLog['type'], number, string] }> = [
    {
      picture: 'champu', label: t('Baño', 'Bath'), every: t('cada 21 días', 'every 21 days'),
      args: [t('Baño Rutinario con Agua y Shampoo', 'Routine Water & Shampoo Bath'), 'routine', 21,
        pet.type === 'cat' ? t('Shampoo neutro para gatos', 'Neutral cat shampoo') : t('Shampoo neutro canino', 'Neutral pet shampoo')]
    },
    {
      picture: 'cortaunas', label: t('Uñas y oídos', 'Nails and ears'), every: t('cada 15 días', 'every 15 days'),
      args: [t('Corte de Uñas e Higiene de Oídos', 'Nail Trim & Ear Cleaning'), 'routine', 15, t('Cortaúñas + solución auricular', 'Nail clippers + ear cleansing solution')]
    },
    {
      picture: 'cepillo', label: t('Cepillado', 'Brushing'), every: t('cada 3 días', 'every 3 days'),
      args: [t('Cepillado Profundo de Pelaje', 'Deep Coat Brushing'), 'dry_wash', 3, t('Peine o cepillo deslanador', 'Deshedding comb or slicker brush')]
    },
    {
      picture: 'tijeras', label: t('Peluquería', 'Grooming'), every: t('cada 45 días', 'every 45 days'),
      args: [t('Peluquería y Corte de Pelo', 'Full Grooming & Haircut'), 'grooming', 45, t('Servicio completo de peluquería', 'Full grooming service')]
    },
    {
      picture: 'champu_medicado', label: t('Baño medicado', 'Medicated bath'), every: t('cada 7 días', 'every 7 days'),
      args: [t('Baño Medicado / Dermatológico', 'Medicated / Dermatological Bath'), 'medicated', 7, t('Shampoo clorhexidina o hipoalergénico', 'Chlorhexidine or hypoallergenic shampoo')]
    }
  ];
  const visibleLogs = allLogs ? bathLogs : bathLogs.slice(0, FIRST_LOGS);

  return (
    <div className="grid gap-9 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-6">
        <dl className={`${CARD} grid grid-cols-2 divide-x divide-stone-900/10 dark:divide-white/10 py-4 [&>div]:px-4`}>
          <div>
            <dt className="text-sm text-stone-600 dark:text-stone-400">{t('Último baño', 'Last bath')}</dt>
            <dd className="mt-0.5 font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100 sm:text-xl">
              {lastBath ? formatDisplayDate(lastBath.date) : t('Sin anotar', 'Not logged')}
              {lastBath && daysSinceLastBath !== null && (
                <span className="block text-sm font-normal text-stone-600 dark:text-stone-400">
                  {daysSinceLastBath === 0
                    ? t('hoy', 'today')
                    : t(`hace ${daysSinceLastBath} ${daysSinceLastBath === 1 ? 'día' : 'días'}`, `${daysSinceLastBath} ${daysSinceLastBath === 1 ? 'day' : 'days'} ago`)}
                </span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-stone-600 dark:text-stone-400">{t('Próximo baño', 'Next bath')}</dt>
            <dd className="mt-0.5 font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100 sm:text-xl">
              {nextBathReminder ? formatDisplayDate(nextBathReminder.dueDate) : t('Sin fecha', 'No date')}
            </dd>
          </div>
        </dl>

        <section>
          <h2 className={H2}>{t('¿Qué le hiciste?', 'What did you do?')}</h2>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {t('Tócalo para anotarlo y dejar lista la próxima fecha.', 'Tap it to log it and set the next date.')}
          </p>
          <div className="mt-4 grid grid-cols-6 gap-2.5">
            {services.map((s, i) => (
              <button key={s.picture} type="button" onClick={() => onAddQuickBathTemplate(...s.args)} className={`${CARD_TAP} flex min-w-0 flex-col items-center px-1.5 pt-3 pb-3.5 text-center ${i < 3 ? 'col-span-2' : 'col-span-3'}`}>
                <FoodPicture foodId={s.picture} className="h-[4.5rem] w-[4.5rem] sm:h-24 sm:w-24" />
                <span className="mt-1 text-sm font-bold leading-tight text-stone-900 dark:text-stone-100 sm:text-base">{s.label}</span>
                <span className="text-sm leading-tight text-stone-600 dark:text-stone-400">{s.every}</span>
              </button>
            ))}
          </div>
        </section>
        <button type="button" onClick={onOpenBathModal} className={`${BTN} w-full`}>
          {isDemo ? t('Registrar mi mascota', 'Add my pet') : t('Anotar con más detalle', 'Log with more details')}
        </button>
      </div>

      <div className="space-y-9">
        <section>
          <h2 className={H2}>{t('Próximas fechas', 'Coming up')}</h2>
          {bathReminders.length === 0 ? (
            <p className="mt-2 text-base text-stone-600 dark:text-stone-400">{t('Todavía no hay fechas de higiene.', 'No grooming dates yet.')}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {bathReminders.map(rem => (
                <ReminderRow key={rem.id} rem={rem} isEn={isEn} isDemo={isDemo} todayStr={todayStr} formatDate={formatDisplayDate} open={openId === rem.id} onOpen={setOpenId} {...actions} />
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className={H2}>{t('Historial', 'History')}</h2>
          {bathLogs.length === 0 ? (
            <p className="mt-2 text-base text-stone-600 dark:text-stone-400">{t('Aquí verás lo que vayas anotando.', 'What you log will show up here.')}</p>
          ) : (
            <>
              <ul className={`mt-3 px-4 py-1 ${CARD} ${LIST}`}>
                {visibleLogs.map(log => {
                  const name = getBathLogName(log, isEn);
                  const ownNote = name === getBathLogName({ ...log, notes: undefined }, isEn) ? log.notes : undefined;
                  return (
                    <li key={log.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                      <FoodPicture foodId={getGroomingPicture(name, log.type)} className="h-11 w-11 shrink-0" />
                      <span className="min-w-0 flex-1 basis-40">
                        <span className="block text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{name}</span>
                        <span className="block text-sm text-stone-600 dark:text-stone-400 break-words">
                          {[formatDisplayDate(log.date), log.shampooUsed, ownNote].filter(Boolean).join(' · ')}
                        </span>
                      </span>
                      <DeleteButton isEn={isEn} onDelete={() => onDeleteBathLog(log.id)} />
                    </li>
                  );
                })}
              </ul>
              {bathLogs.length > FIRST_LOGS && (
                <button type="button" onClick={() => setAllLogs(v => !v)} className={LINK}>
                  {allLogs ? t('Ver menos', 'Show less') : t(`Ver todo (${bathLogs.length})`, `Show all (${bathLogs.length})`)}
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};

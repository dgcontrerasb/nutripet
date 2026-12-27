import React, { useMemo } from 'react';
import type { AppTab, BathLog, MedicalRecord, PetProfile, Reminder } from '../types';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { DEMO_PET_ID, DEMO_WEIGHT_LOGS, demoDate } from '../data/demoPet';
import { formatWeight } from '../utils/units';
import { FoodPicture } from './FoodPicture';
import { CARD, LINK, LIST } from './salud/ui';
import { useHistory } from './salud/useHistory';

interface PetHealthTimelineProps {
  profile: PetProfile;
  onSelectTab?: (tab: AppTab) => void;
}

interface TimelineEvent {
  id: string;
  date: string;
  picture: string;
  title: string;
  detail: string;
}

const RECORD_PICTURE: Record<MedicalRecord['type'], string> = {
  consultation: 'estetoscopio',
  exam: 'examen',
  prescription: 'pastillas',
  treatment: 'venda',
  xray: 'radiografia',
  surgery: 'cirugia'
};
const REMINDER_PICTURE: Record<Reminder['type'], string> = { vaccine: 'vacuna', deworming: 'pastillas', medication: 'pastillas', checkup: 'estetoscopio', bath: 'champu' };
const BATH: Partial<Record<BathLog['type'], [string, string, string]>> = {
  medicated: ['champu_medicado', 'Baño medicado', 'Medicated bath'],
  grooming: ['tijeras', 'Peluquería', 'Grooming'],
  dry_wash: ['cepillo', 'Baño en seco', 'Dry wash']
};

/** Lo último que pasó con la mascota: pesajes, consultas, vacunas puestas y baños. */
export const PetHealthTimeline: React.FC<PetHealthTimelineProps> = ({ profile, onSelectTab }) => {
  const { weightLogs, medicalRecords, reminders, bathLogs } = usePets();
  const { lang, isEn } = useLanguage();
  const isDemo = profile.id === DEMO_PET_ID;

  const events = useMemo(() => {
    const mine = <T extends { petId: string }>(items: T[]) => items.filter(item => item.petId === profile.id);
    const list: TimelineEvent[] = [
      ...(isDemo ? DEMO_WEIGHT_LOGS : mine(weightLogs)).map(w => ({
        id: `weight-${w.id}`,
        date: w.date,
        picture: 'balanza',
        title: `${isEn ? 'Weighed' : 'Pesó'} ${formatWeight(w.weightKg, lang)}`,
        detail: isDemo && isEn ? '' : w.notes?.trim() || ''
      })),
      ...mine(medicalRecords).map(m => ({
        id: `medical-${m.id}`,
        date: m.date,
        picture: RECORD_PICTURE[m.type] ?? 'estetoscopio',
        title: m.title || (isEn ? 'Vet visit' : 'Consulta'),
        detail: m.diagnosis?.trim() || m.veterinarian?.trim() || ''
      })),
      ...mine(reminders).filter(r => r.completed).map(r => ({
        id: `reminder-${r.id}`,
        date: r.dueDate,
        picture: REMINDER_PICTURE[r.type] ?? 'estetoscopio',
        title: r.name,
        detail: isEn ? 'Done' : 'Hecho'
      })),
      ...mine(bathLogs).map(b => {
        const [picture, es, en] = BATH[b.type] ?? ['champu', 'Baño', 'Bath'];
        return { id: `bath-${b.id}`, date: b.date, picture, title: isEn ? en : es, detail: b.shampooUsed || b.notes?.trim() || '' };
      })
    ];
    if (isDemo) {
      list.push(
        { id: 'demo-med', date: demoDate(-26), picture: 'estetoscopio', title: isEn ? 'Preventive checkup' : 'Control preventivo', detail: isEn ? 'Dr. Camila Morales' : 'Dra. Camila Morales' },
        { id: 'demo-vac', date: demoDate(-26), picture: 'vacuna', title: isEn ? 'Yearly vaccine booster' : 'Refuerzo anual de vacunas', detail: isEn ? 'Done' : 'Hecho' }
      );
    }
    return list.sort((a, b) => b.date.localeCompare(a.date));
  }, [weightLogs, medicalRecords, reminders, bathLogs, profile.id, isDemo, lang, isEn]);

  const history = useHistory({ items: events, dateOf: event => event.date, first: 5, isEn });

  const formatDate = (date: string) => {
    const [y, m, d] = date.split('-').map(Number);
    return y && m && d
      ? new Date(y, m - 1, d).toLocaleDateString(isEn ? 'en-US' : 'es-ES', { month: 'short', day: 'numeric', year: 'numeric' })
      : date;
  };

  return (
    <div className={`${CARD} px-4 py-2`}>
      {events.length === 0 ? (
        <p className="py-3 text-base leading-relaxed text-stone-600 dark:text-stone-400">
          {isEn ? 'Vet visits, vaccines, baths and weigh-ins you save will show here.' : 'Aquí verás las consultas, vacunas, baños y pesajes que guardes.'}
        </p>
      ) : (
        <>
          {history.yearFilter && <div className="pt-2">{history.yearFilter}</div>}
          <ul className={LIST}>
            {history.shown.map(event => (
              <li key={event.id} className="flex items-center gap-3 py-2.5">
                <FoodPicture foodId={event.picture} className="h-14 w-14 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm text-stone-600 dark:text-stone-400">{formatDate(event.date)}</p>
                  <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{event.title}</p>
                  {event.detail && <p className="text-sm leading-snug text-stone-600 dark:text-stone-400 break-words">{event.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
          {history.more}
        </>
      )}
      {onSelectTab && <button type="button" onClick={() => onSelectTab('medical')} className={LINK}>{isEn ? 'Open records' : 'Abrir expediente'}</button>}
    </div>
  );
};

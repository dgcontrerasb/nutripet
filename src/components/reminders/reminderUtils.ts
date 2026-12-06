import { BathLog, PetProfile, Reminder } from '../../types';
import { DEMO_REMINDERS } from '../../data/demoPet';
import { formatWeight } from '../../utils/units';

export interface CompletingReminderState {
  reminder: Reminder;
  completionDate: string;
  recurringDays: number;
  autoReschedule: boolean;
  logBathHistory: boolean;
  shampooUsed: string;
}

export interface BathFormState {
  date: string;
  type: BathLog['type'];
  shampooUsed: string;
  nextBathDays: number;
  notes: string;
}

export interface QuickTemplateState {
  name: string;
  type: Reminder['type'];
  days: number;
  dosage?: string;
  calculatedDate: string;
  editableDate: string;
}

export interface QuickBathState {
  name: string;
  bathType: BathLog['type'];
  daysToNext: number;
  shampooUsed: string;
  bathDate: string;
}

export interface ReminderFormState {
  type: Reminder['type'];
  name: string;
  dueDate: string;
  dosage: string;
  notes: string;
}

export interface ShieldPillars {
  nextVaccine: Reminder | undefined;
  vaccineDays: number | null;
  nextFlea: Reminder | undefined;
  fleaDays: number | null;
  nextDeworm: Reminder | undefined;
  dewormDays: number | null;
}

/**
 * Utilidades para manejo seguro de fechas locales (evita desfasajes por zona horaria UTC)
 */
export const getLocalDateString = (dateObj: Date = new Date()): string => {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const addDaysToDate = (baseDateStr: string, days: number): string => {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return getLocalDateString(date);
};

export const getDiffDaysFromToday = (todayStr: string, targetDateStr: string): number => {
  const [ty, tm, td] = todayStr.split('-').map(Number);
  const [dy, dm, dd] = targetDateStr.split('-').map(Number);
  const tTime = new Date(ty, tm - 1, td).getTime();
  const dTime = new Date(dy, dm - 1, dd).getTime();
  return Math.round((dTime - tTime) / (1000 * 60 * 60 * 24));
};

export const getLocalizedDemoReminders = (isEn: boolean, lang: 'es' | 'en'): Reminder[] => {
  if (!isEn) return DEMO_REMINDERS;
  return [
    {
      ...DEMO_REMINDERS[0],
      name: 'Flea & Tick Spot-On Treatment',
      dosage: '1 topical pipette (22-44 lb)',
      notes: 'Apply directly to the skin between the shoulder blades.'
    },
    {
      ...DEMO_REMINDERS[1],
      name: 'Annual DHPP+L Booster Vaccine',
      dosage: '1 subcutaneous dose at clinic',
      notes: 'Protects against Parvovirus, Distemper, Hepatitis, and Leptospirosis.'
    },
    {
      ...DEMO_REMINDERS[2],
      name: 'Quarterly Oral Internal Deworming',
      dosage: `1.5 tablets by weight (${formatWeight(13.5, lang)})`,
      notes: 'Given with a small piece of pet-safe apple.'
    },
    {
      ...DEMO_REMINDERS[3],
      name: 'Maintenance Bath & Ear Drying',
      dosage: 'Hypoallergenic oatmeal shampoo',
      notes: 'Focus on drying ear folds thoroughly with a warm towel.'
    }
  ];
};

export const getPetAgeInfo = (pet: PetProfile, isEn: boolean) => {
  const ageMonths = pet.ageMonths || 24;
  const ageYears = Math.floor(ageMonths / 12);

  if (ageMonths < 12) {
    return {
      stage: 'cachorro',
      label: isEn ? (pet.type === 'cat' ? 'Kitten' : 'Puppy') : 'Cachorro',
      advice: isEn ? 'Initial vaccination schedule' : 'Esquema de vacunación inicial'
    };
  }
  if (ageYears >= 7) {
    return {
      stage: 'senior',
      label: 'Senior',
      advice: isEn ? 'More frequent checkups recommended' : 'Chequeos más frecuentes recomendados'
    };
  }
  return {
    stage: 'adulto',
    label: isEn ? 'Adult' : 'Adulto',
    advice: isEn ? 'Annual boosters' : 'Refuerzos anuales'
  };
};

export const computeShieldPillars = (
  effectiveReminders: Reminder[],
  todayStr: string
): ShieldPillars => {
  const pendingAll = effectiveReminders
    .filter(r => !r.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // Pilar 1: Vacunas
  const nextVaccine = pendingAll.find(r => {
    const n = r.name.toLowerCase();
    return (
      r.type === 'vaccine' ||
      n.includes('vacuna') ||
      n.includes('antirrábica') ||
      n.includes('triple') ||
      n.includes('vaccine') ||
      n.includes('rabies') ||
      n.includes('dhpp') ||
      n.includes('fvrcp') ||
      n.includes('bordetella') ||
      n.includes('felv')
    );
  });
  const vaccineDays = nextVaccine ? getDiffDaysFromToday(todayStr, nextVaccine.dueDate) : null;

  // Pilar 2: Antipulgas & Garrapatas
  const nextFlea = pendingAll.find(r => {
    const n = r.name.toLowerCase();
    return (
      n.includes('pulga') ||
      n.includes('pipeta') ||
      n.includes('garrapata') ||
      n.includes('ectopar') ||
      n.includes('flea') ||
      n.includes('tick') ||
      n.includes('spot-on')
    );
  });
  const fleaDays = nextFlea ? getDiffDaysFromToday(todayStr, nextFlea.dueDate) : null;

  // Pilar 3: Desparasitación Interna
  const nextDeworm = pendingAll.find(r => {
    const n = r.name.toLowerCase();
    const isFlea =
      n.includes('pulga') ||
      n.includes('pipeta') ||
      n.includes('flea') ||
      n.includes('tick') ||
      n.includes('spot-on');
    return (
      (r.type === 'deworming' && !isFlea) ||
      n.includes('desparasit') ||
      n.includes('interno') ||
      n.includes('trimestral') ||
      n.includes('deworm') ||
      n.includes('internal') ||
      n.includes('quarterly')
    );
  });
  const dewormDays = nextDeworm ? getDiffDaysFromToday(todayStr, nextDeworm.dueDate) : null;

  return {
    nextVaccine,
    vaccineDays,
    nextFlea,
    fleaDays,
    nextDeworm,
    dewormDays
  };
};

export const inferIntervalDays = (rem: Reminder): number => {
  if (rem.recurringDays && rem.recurringDays > 0) {
    return rem.recurringDays;
  }
  const nameLower = (rem.name + ' ' + (rem.notes || '')).toLowerCase();

  if (rem.type === 'bath' || nameLower.includes('baño') || nameLower.includes('grooming') || nameLower.includes('bath')) {
    if (nameLower.includes('medicado') || nameLower.includes('medicated') || nameLower.includes('dermatol')) return 7;
    if (nameLower.includes('corte') || nameLower.includes('peluquer') || nameLower.includes('grooming') || nameLower.includes('trim')) return 45;
    if (nameLower.includes('uñas') || nameLower.includes('oídos') || nameLower.includes('nail') || nameLower.includes('ear')) return 15;
    if (nameLower.includes('seco') || nameLower.includes('cepillado') || nameLower.includes('dry') || nameLower.includes('brush')) return 7;
    return 21;
  }

  if (
    rem.type === 'deworming' ||
    nameLower.includes('antipulgas') ||
    nameLower.includes('pipeta') ||
    nameLower.includes('desparasit') ||
    nameLower.includes('flea') ||
    nameLower.includes('tick') ||
    nameLower.includes('deworm')
  ) {
    if (
      nameLower.includes('trimestral') ||
      nameLower.includes('interno') ||
      nameLower.includes('oral') ||
      nameLower.includes('quarterly') ||
      nameLower.includes('internal')
    ) return 90;
    return 30;
  }

  if (
    rem.type === 'vaccine' ||
    nameLower.includes('vacuna') ||
    nameLower.includes('antirrábica') ||
    nameLower.includes('triple') ||
    nameLower.includes('vaccine') ||
    nameLower.includes('rabies') ||
    nameLower.includes('dhpp') ||
    nameLower.includes('fvrcp')
  ) {
    if (
      nameLower.includes('semestral') ||
      nameLower.includes('tos') ||
      nameLower.includes('bordetella') ||
      nameLower.includes('kennel') ||
      nameLower.includes('semi-annual')
    ) return 180;
    return 365;
  }

  if (rem.type === 'checkup' || nameLower.includes('control') || nameLower.includes('chequeo') || nameLower.includes('checkup') || nameLower.includes('exam')) {
    return 180;
  }

  if (rem.type === 'medication' || nameLower.includes('medic')) {
    return 7;
  }

  return 30;
};

export const getUrgency = (
  dueDate: string,
  completed: boolean,
  todayStr: string,
  isEn: boolean
) => {
  if (completed) {
    return {
      label: isEn ? 'Completed' : 'Completado',
      color: 'text-stone-400 bg-stone-100 border-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:border-stone-700'
    };
  }
  if (dueDate < todayStr) {
    const diffDays = Math.abs(getDiffDaysFromToday(todayStr, dueDate));
    return {
      label: isEn ? `⚠️ Overdue (${diffDays}d)` : `⚠️ Vencido (${diffDays}d)`,
      color: 'text-red-700 bg-red-100 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800 font-extrabold shadow-2xs'
    };
  }
  if (dueDate === todayStr) {
    return {
      label: isEn ? 'Due Today!' : '¡Toca Hoy!',
      color: 'text-amber-800 bg-amber-100 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 font-extrabold'
    };
  }

  const diffDays = getDiffDaysFromToday(todayStr, dueDate);
  if (diffDays <= 7) {
    return {
      label: isEn
        ? (diffDays === 1 ? 'In 1 day' : `In ${diffDays} days`)
        : (diffDays === 1 ? 'Falta 1 día' : `Faltan ${diffDays} días`),
      color: 'text-amber-700 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
    };
  }

  return {
    label: isEn ? `In ${diffDays} days` : `En ${diffDays} días`,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
  };
};

export const getReminderThemeBadge = (rem: Reminder, isEn: boolean) => {
  const nameLower = rem.name.toLowerCase();
  if (
    rem.type === 'vaccine' ||
    nameLower.includes('vacuna') ||
    nameLower.includes('antirrábica') ||
    nameLower.includes('triple') ||
    nameLower.includes('polivalente') ||
    nameLower.includes('vaccine') ||
    nameLower.includes('rabies') ||
    nameLower.includes('dhpp') ||
    nameLower.includes('fvrcp') ||
    nameLower.includes('bordetella') ||
    nameLower.includes('felv')
  ) {
    return {
      label: isEn ? '💉 Vaccine' : '💉 Vacuna',
      cls: 'bg-purple-50 text-purple-800 border-purple-200/90 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800',
      dot: 'bg-purple-500'
    };
  }
  if (
    nameLower.includes('pulga') ||
    nameLower.includes('pipeta') ||
    nameLower.includes('garrapata') ||
    nameLower.includes('ectopar') ||
    nameLower.includes('flea') ||
    nameLower.includes('tick') ||
    nameLower.includes('spot-on')
  ) {
    return {
      label: isEn ? '🛡️ Flea & Tick' : '🛡️ Antipulgas',
      cls: 'bg-amber-50 text-amber-800 border-amber-200/90 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      dot: 'bg-amber-500'
    };
  }
  if (rem.type === 'deworming' || nameLower.includes('desparasit') || nameLower.includes('deworm')) {
    return {
      label: isEn ? '💊 Deworming' : '💊 Desparasitación',
      cls: 'bg-emerald-50 text-emerald-800 border-emerald-200/90 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      dot: 'bg-emerald-500'
    };
  }
  if (rem.type === 'bath' || nameLower.includes('baño') || nameLower.includes('grooming') || nameLower.includes('bath')) {
    return {
      label: isEn ? '🛁 Bath' : '🛁 Baño',
      cls: 'bg-blue-50 text-blue-800 border-blue-200/90 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
      dot: 'bg-blue-500'
    };
  }
  if (rem.type === 'checkup') {
    return {
      label: isEn ? '🩺 Checkup' : '🩺 Control',
      cls: 'bg-teal-50 text-teal-800 border-teal-200/90 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
      dot: 'bg-teal-500'
    };
  }
  return {
    label: isEn ? '💊 Medication' : '💊 Medicación',
    cls: 'bg-rose-50 text-rose-800 border-rose-200/90 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    dot: 'bg-rose-500'
  };
};

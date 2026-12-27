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
  const ageMonths = pet.ageMonths ?? 24;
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

/** Estado de una fecha en palabras; el tono solo resalta lo vencido y lo que toca en la semana. */
export const getDueText = (
  rem: Pick<Reminder, 'dueDate' | 'completed'>,
  todayStr: string,
  isEn: boolean
): { text: string; tone: 'late' | 'soon' | 'later' | 'done' } => {
  if (rem.completed) return { text: isEn ? 'Done' : 'Hecho', tone: 'done' };
  const days = getDiffDaysFromToday(todayStr, rem.dueDate);
  if (days < 0) {
    const n = Math.abs(days);
    return { text: isEn ? `${n} ${n === 1 ? 'day' : 'days'} late` : `Venció hace ${n} ${n === 1 ? 'día' : 'días'}`, tone: 'late' };
  }
  if (days === 0) return { text: isEn ? 'Today' : 'Es hoy', tone: 'soon' };
  if (days === 1) return { text: isEn ? 'Tomorrow' : 'Es mañana', tone: 'soon' };
  return { text: isEn ? `In ${days} days` : `En ${days} días`, tone: days <= 7 ? 'soon' : 'later' };
};

/** Dibujo para un baño o aseo según lo que se hizo. */
export const getGroomingPicture = (text: string, type?: BathLog['type']): string => {
  const t = text.toLowerCase();
  if (/uñas|oídos|\bnails?\b|\bears?\b/.test(t)) return 'cortaunas';
  if (/cepillad|brush/.test(t)) return 'cepillo';
  if (type === 'medicated' || /medicad|medicated|dermatol/.test(t)) return 'champu_medicado';
  if (type === 'grooming' || /corte|peluquer|grooming|trim|haircut/.test(t)) return 'tijeras';
  return 'champu';
};

/** Uñas, oídos y cepillado se anotan junto a los baños, pero no cuentan como uno. */
export const isRealBath = (text: string): boolean => !['cortaunas', 'cepillo'].includes(getGroomingPicture(text));

const BATH_LABELS: Record<BathLog['type'], [string, string]> = {
  routine: ['Baño rutinario', 'Routine bath'],
  medicated: ['Baño medicado', 'Medicated bath'],
  dry_wash: ['Baño en seco', 'Dry bath'],
  grooming: ['Peluquería completa', 'Full grooming']
};

export const getBathTypeLabel = (type: BathLog['type'], isEn: boolean): string => BATH_LABELS[type][isEn ? 1 : 0];

/** Nombre de lo que se hizo: los registros rápidos lo guardan entre paréntesis al final de la nota. */
export const getBathLogName = (log: BathLog, isEn: boolean): string => {
  const saved = /^(?:Registrado|Completado|Logged|Completed) .*?\((.+)\)$/.exec(log.notes || '')?.[1];
  return saved ? saved.replace(/^(?:Próximo Baño|Next Bath):\s*/i, '') : getBathTypeLabel(log.type, isEn);
};

const VACCINE_WORDS = /vacuna|antirrábica|triple|polivalente|vaccine|rabies|dhpp|fvrcp|bordetella|felv/i;
const FLEA_WORDS = /pulga|pipeta|garrapata|ectopar|flea|\btick|spot-on/i;
const DEWORM_WORDS = /desparasit|deworm/i;

/** Dibujo y nombre de la categoría de un recordatorio. */
export const getReminderKind = (rem: Pick<Reminder, 'type' | 'name'>, isEn: boolean): { picture: string; label: string } => {
  if (rem.type === 'bath') return { picture: getGroomingPicture(rem.name), label: isEn ? 'Grooming' : 'Higiene' };
  if (rem.type === 'vaccine' || VACCINE_WORDS.test(rem.name)) return { picture: 'vacuna', label: isEn ? 'Vaccine' : 'Vacuna' };
  if (FLEA_WORDS.test(rem.name)) return { picture: 'pipeta', label: isEn ? 'Fleas and ticks' : 'Pulgas y garrapatas' };
  if (rem.type === 'deworming' || DEWORM_WORDS.test(rem.name)) return { picture: 'pastillas', label: isEn ? 'Deworming' : 'Desparasitación' };
  if (rem.type === 'checkup') return { picture: 'estetoscopio', label: isEn ? 'Checkup' : 'Control' };
  return { picture: 'pastillas', label: isEn ? 'Medicine' : 'Medicamento' };
};

const icsText = (text: string) => text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** El formato pide partir las líneas largas y continuar con un espacio. */
const icsFold = (line: string) => (line.match(/.{1,60}/gu) ?? [line]).join('\r\n ');

/** Archivo de calendario con un evento de día completo por recordatorio. */
export const buildCalendarFile = (reminders: Reminder[], petName: string, isEn: boolean, now = new Date()): string => {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//NutriPet//${isEn ? 'EN' : 'ES'}`];
  reminders.forEach(rem => {
    const details = [
      isEn ? `Health reminder for ${petName}.` : `Recordatorio de salud para ${petName}.`,
      rem.dosage && `${isEn ? 'Dose' : 'Dosis'}: ${rem.dosage}.`,
      rem.notes
    ].filter(Boolean).join(' ');
    lines.push(
      'BEGIN:VEVENT',
      `UID:${rem.id}@nutripet`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${rem.dueDate.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${addDaysToDate(rem.dueDate, 1).replace(/-/g, '')}`,
      `SUMMARY:${icsText(`[NutriPet] ${rem.name} - ${petName}`)}`,
      `DESCRIPTION:${icsText(details)}`,
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');
  return lines.map(icsFold).join('\r\n') + '\r\n';
};

import type { LifeStage, PetProfile } from '../types';

const MAX_AGE_MONTHS = 480;
const PUPPY_UNTIL_MONTHS = 12;
const SENIOR_FROM_MONTHS = 84;

/** Edades que se pueden elegir (en meses): 2 a 11 meses y luego años. */
export const AGE_OPTIONS_MONTHS: number[] = [
  2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
  ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map(years => years * 12)
];

const toLocalIsoDate = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Meses cumplidos desde una fecha YYYY-MM-DD. Devuelve null si la fecha no es válida o es futura. */
export function monthsSince(dateStr?: string, now: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr || '');
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  if (date.getTime() > now.getTime()) return null;

  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month);
  if (now.getDate() < day) months -= 1;
  return months <= MAX_AGE_MONTHS ? Math.max(0, months) : null;
}

export function stageFromMonths(ageMonths: number): LifeStage {
  if (ageMonths < PUPPY_UNTIL_MONTHS) return 'puppy_kitten';
  return ageMonths >= SENIOR_FROM_MONTHS ? 'senior' : 'adult';
}

/** Campos a guardar cuando la persona elige una edad aproximada, sin fecha de nacimiento exacta. */
export function ageFieldsFromMonths(
  ageMonths: number,
  now: Date = new Date()
): Pick<PetProfile, 'ageMonths' | 'stage' | 'estimatedBirthDate'> {
  const firstOfMonth = new Date(now.getFullYear(), now.getMonth() - ageMonths, 1);
  const lastDay = new Date(firstOfMonth.getFullYear(), firstOfMonth.getMonth() + 1, 0).getDate();
  firstOfMonth.setDate(Math.min(now.getDate(), lastDay));
  return {
    ageMonths,
    stage: stageFromMonths(ageMonths),
    estimatedBirthDate: toLocalIsoDate(firstOfMonth)
  };
}

/**
 * Pone al día edad y etapa según la fecha de nacimiento (o la estimada al elegir la edad),
 * para que un cachorro no se quede con ración de cachorro al crecer.
 * Las mascotas antiguas sin ninguna de las dos fechas conservan los datos que ya tenían.
 */
export function withCurrentAge<T extends PetProfile>(pet: T, now: Date = new Date()): T {
  const ageMonths = monthsSince(pet.birthDate, now) ?? monthsSince(pet.estimatedBirthDate, now);
  if (ageMonths === null) return pet;
  return { ...pet, ageMonths, stage: stageFromMonths(ageMonths) };
}

export const hasExactBirthDate = (pet: PetProfile): boolean => monthsSince(pet.birthDate) !== null;

/** Cachorro sin peso meta propio: no se compara con el peso adulto de la raza. */
export const isGrowingPet = (pet: PetProfile): boolean =>
  pet.stage === 'puppy_kitten' && !(pet.idealWeightKg && pet.idealWeightKg > 0);

/** "3 meses", "1 año", "2 años". Desde el año se muestran solo años cumplidos. */
export function formatPetAge(ageMonths: number, isEn: boolean): string {
  if (ageMonths < 1) return isEn ? 'Under 1 month' : 'Menos de 1 mes';
  if (ageMonths < 12) {
    return isEn
      ? `${ageMonths} ${ageMonths === 1 ? 'month' : 'months'}`
      : `${ageMonths} ${ageMonths === 1 ? 'mes' : 'meses'}`;
  }
  const years = Math.floor(ageMonths / 12);
  return isEn ? `${years} ${years === 1 ? 'yr' : 'yrs'}` : `${years} ${years === 1 ? 'año' : 'años'}`;
}

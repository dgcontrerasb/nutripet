import type { CalculationResult, PetProfile } from '../types';
import { DietKind, getMealPlan, PlannedMeal } from './mealPlan';

export interface RoutineEntry {
  id: string;
  time: string;
  activity: string;
  type: string;
}

export interface TodayMeal extends PlannedMeal {
  name: string;
  time: string;
  /** Minutos desde medianoche; null si la hora es libre. */
  minutes: number | null;
}

/** Minutos desde medianoche; null si la hora es libre ("Hora libre"). */
export const toMinutes = (time: string): number | null => {
  const match = /^\s*(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(time);
  if (!match) return null;
  const meridiem = match[3]?.toUpperCase();
  const hour = meridiem ? (Number(match[1]) % 12) + (meridiem === 'PM' ? 12 : 0) : Number(match[1]);
  return hour * 60 + Number(match[2]);
};

export const sortByTime = <T extends { time: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => (toMinutes(a.time) ?? 1440) - (toMinutes(b.time) ?? 1440));

/** Horario guardado en "Rutina"; vacío si la persona aún no la ha abierto. */
export function readSavedRoutine(petId: string): RoutineEntry[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(`nutripet_routines_${petId}`) || '[]');
    if (!Array.isArray(saved)) return [];
    return sortByTime(saved.filter((r): r is RoutineEntry => typeof r?.time === 'string' && typeof r?.activity === 'string'));
  } catch {
    return [];
  }
}

const SLOT_NAMES: Record<string, [string, string]> = {
  breakfast: ['Desayuno', 'Breakfast'],
  lunch: ['Almuerzo', 'Lunch'],
  snack: ['Merienda', 'Afternoon meal'],
  dinner: ['Cena', 'Dinner']
};

/** Mismos horarios que propone "Rutina". */
function defaultSlots(type: PetProfile['type'], meals: number, isEn: boolean, isDemo: boolean) {
  const dinner = isDemo ? '07:00 PM' : type === 'cat' ? '08:30 PM' : '07:30 PM';
  const slots: Array<[string, string]> = [['breakfast', isDemo ? '07:45 AM' : '08:00 AM']];
  if (meals === 3) slots.push(['lunch', '02:00 PM']);
  if (meals >= 4) slots.push(['lunch', '12:00 PM'], ['snack', '04:00 PM']);
  if (meals > 1) slots.push(['dinner', dinner]);
  return slots.map(([key, time]) => ({ name: SLOT_NAMES[key][isEn ? 1 : 0], time }));
}

/** Las comidas de hoy: hora y nombre salen de la rutina guardada; la cantidad, siempre de la ración calculada. */
export function getTodayMeals(
  profile: PetProfile,
  result: CalculationResult,
  diet: DietKind,
  isEn: boolean,
  isDemo: boolean
): TodayMeal[] {
  const plan = getMealPlan(result, diet);
  const saved = isDemo ? [] : readSavedRoutine(profile.id).filter(r => r.type === 'food');
  const slots = saved.length === plan.length
    ? saved.map(r => {
        const name = r.activity.replace(/\s*\([^)]*\)/g, '').trim();
        const known = Object.values(SLOT_NAMES).find(names => names.includes(name));
        return { name: known ? known[isEn ? 1 : 0] : name || (isEn ? 'Meal' : 'Comida'), time: r.time };
      })
    : defaultSlots(profile.type, plan.length, isEn, isDemo);
  return plan.map((meal, i) => ({ ...meal, ...slots[i], minutes: toMinutes(slots[i].time) }));
}

/** "07:30 PM" → "7:30 p. m." */
export function formatMealTime(time: string, isEn: boolean): string {
  const minutes = toMinutes(time);
  if (minutes === null) return time;
  const hour = Math.floor(minutes / 60);
  const clock = `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')}`;
  return isEn ? `${clock} ${hour < 12 ? 'AM' : 'PM'}` : `${clock} ${hour < 12 ? 'a.' : 'p.'} m.`;
}

/**
 * Comida que toca mostrar: la primera sin servir cuyo turno no haya pasado.
 * El turno de una comida termina a mitad de camino de la siguiente. -1 si ya se sirvieron todas.
 */
export function getCurrentMealIndex(meals: TodayMeal[], served: number[], nowMinutes: number): number {
  const pending = meals.map((_, i) => i).filter(i => !served.includes(i));
  if (pending.length === 0) return -1;
  const stillOn = pending.find(i => {
    const own = meals[i].minutes;
    const next = meals[i + 1]?.minutes;
    return own == null || next == null || nowMinutes < (own + next) / 2;
  });
  return stillOn ?? pending[pending.length - 1];
}

const servedKey = (petId: string) => `nutripet_meals_served_${petId}`;

/** Fecha local (no UTC): el día cambia a medianoche de la persona. */
export const localDay = (date = new Date()): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function readServedMeals(petId: string, day: string): number[] {
  try {
    const saved = JSON.parse(localStorage.getItem(servedKey(petId)) || 'null');
    return saved?.day === day && Array.isArray(saved.meals) ? saved.meals.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}

export function saveServedMeals(petId: string, day: string, meals: number[]): void {
  try {
    localStorage.setItem(servedKey(petId), JSON.stringify({ day, meals }));
  } catch {
    // sin espacio o almacenamiento bloqueado: la marca dura solo esta visita
  }
}

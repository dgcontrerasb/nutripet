/** Costo de la comida: solo cuentas de compra, sin tocar los cálculos de ración. */

export type FreshSource = 'ready' | 'home';
export type FreshPart = 'bones' | 'muscle' | 'organs' | 'veggies';

export const FRESH_PARTS: FreshPart[] = ['bones', 'muscle', 'organs', 'veggies'];

/** Lo que lleva la comida BARF según el modelo que usa la app (gramos por día). */
export type FreshBreakdown = Record<FreshPart, number>;

/** Precio de comprar `packGrams` gramos, llevado a lo que come en un día. */
export function packCostPerDay(packPrice: number, packGrams: number, dailyGrams: number): number {
  return packGrams > 0 ? (packPrice / packGrams) * dailyGrams : 0;
}

/**
 * Costo diario de prepararla en casa, con el precio por kilo de cada parte.
 * En gatos las partes suman 95 %; el costo se reparte sobre el total del día.
 */
export function homeCostPerDay(parts: FreshBreakdown, pricePerKg: Record<FreshPart, number>, dailyGrams: number): number {
  const sum = FRESH_PARTS.reduce((acc, part) => acc + parts[part], 0);
  if (sum <= 0) return 0;
  const cost = FRESH_PARTS.reduce((acc, part) => acc + (parts[part] / 1000) * pricePerKg[part], 0);
  return cost * (dailyGrams / sum);
}

export function daysOfFood(totalGrams: number, dailyGrams: number): number {
  return dailyGrams > 0 ? totalGrams / dailyGrams : 0;
}

import type { CalculationResult } from '../types';

export type DietKind = 'kibble' | 'mixed' | 'barf';

export interface PlannedMeal {
  food: 'kibble' | 'natural';
  grams: number;
}

/**
 * Reparte la ración del día en comidas.
 * En la dieta mixta, va media ración de croquetas y media de comida natural,
 * servidas en comidas distintas como indica la guía de dieta mixta de la app.
 */
export function getMealPlan(result: CalculationResult, diet: DietKind): PlannedMeal[] {
  const meals = result.mealsPerDay;
  const kibbleMeals = diet === 'kibble' ? meals : diet === 'barf' ? 0 : Math.ceil(meals / 2);
  const share = diet === 'mixed' ? 0.5 : 1;
  const kibbleGrams = (result.kibbleDailyGrams * share) / Math.max(1, kibbleMeals);
  const naturalGrams = ((result.barfBreakdown?.totalGrams ?? 0) * share) / Math.max(1, meals - kibbleMeals);

  return Array.from({ length: meals }, (_, i) =>
    i < kibbleMeals
      ? { food: 'kibble' as const, grams: Math.round(kibbleGrams) }
      : { food: 'natural' as const, grams: Math.round(naturalGrams) }
  );
}

/** Gramos de todo el día por alimento. No es la suma de las comidas: esas van redondeadas una a una. */
export function getDailyTotals(result: CalculationResult, diet: DietKind): PlannedMeal[] {
  const natural = result.barfBreakdown?.totalGrams ?? 0;
  if (diet === 'kibble') return [{ food: 'kibble', grams: result.kibbleDailyGrams }];
  if (diet === 'barf') return [{ food: 'natural', grams: natural }];
  return [
    { food: 'kibble', grams: Math.round(result.kibbleDailyGrams * 0.5) },
    { food: 'natural', grams: Math.round(natural * 0.5) }
  ];
}

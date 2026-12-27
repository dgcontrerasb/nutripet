import React from 'react';
import type { CalculationResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { formatPortion } from '../utils/units';
import { DietKind, getDailyTotals, getMealPlan, PlannedMeal } from '../utils/mealPlan';

interface MealAmountsProps {
  result: CalculationResult;
  diet: DietKind;
  compact?: boolean;
}

/** Lo que se sirve en cada comida y, debajo, el total del día. */
export const MealAmounts: React.FC<MealAmountsProps> = ({ result, diet, compact = false }) => {
  const { lang, isEn } = useLanguage();
  const plan = getMealPlan(result, diet);
  const foodName = (food: PlannedMeal['food']) =>
    food === 'kibble' ? (isEn ? 'kibble' : 'de croquetas') : (isEn ? 'natural food' : 'de comida natural');

  // Comidas seguidas iguales se muestran en una sola línea
  const groups = plan.reduce<Array<PlannedMeal & { from: number; to: number }>>((acc, meal, i) => {
    const last = acc[acc.length - 1];
    if (last && last.food === meal.food) last.to = i + 1;
    else acc.push({ ...meal, from: i + 1, to: i + 1 });
    return acc;
  }, []);
  const mealLabel = (from: number, to: number) =>
    from === to
      ? (isEn ? `Meal ${from}` : `Comida ${from}`)
      : (isEn ? `Meals ${from} and ${to}, each` : `Comidas ${from} y ${to}, cada una`);

  return (
    <div className="space-y-2">
      {groups.map(group => (
        <div key={group.from}>
          <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
            {groups.length === 1 ? (isEn ? 'At each meal' : 'En cada comida') : mealLabel(group.from, group.to)}
          </p>
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className={`font-heading font-extrabold whitespace-nowrap text-stone-900 dark:text-emerald-300 leading-tight ${compact ? 'text-2xl sm:text-3xl' : 'text-4xl'}`}>
              {formatPortion(group.grams, lang)}
            </span>
            <span className="text-sm font-semibold text-stone-600 dark:text-stone-300">{foodName(group.food)}</span>
          </p>
        </div>
      ))}
      <p className="text-sm text-stone-600 dark:text-stone-300">
        {isEn ? `${plan.length} meals a day · Daily total: ` : `${plan.length} comidas al día · Total del día: `}
        <strong className="tabular-nums">
          {getDailyTotals(result, diet).map(({ grams }) => formatPortion(grams, lang).replace(' ', '\u00a0')).join(' + ')}
        </strong>
      </p>
    </div>
  );
};

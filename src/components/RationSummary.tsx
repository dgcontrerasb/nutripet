import React from 'react';
import { Award } from 'lucide-react';
import type { CalculationResult, PetProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { formatPortion } from '../utils/units';
import { DietKind, getMealPlan, PlannedMeal } from '../utils/mealPlan';
import { KibbleCaloriesField } from './KibbleCaloriesField';

interface RationSummaryProps {
  profile: PetProfile;
  result: CalculationResult;
  diet: DietKind;
  onDietChange: (diet: DietKind) => void;
  /** Ausente en la mascota de ejemplo, que no se puede editar. */
  onKibbleKcalChange?: (kcalPer100g: number) => void;
}

export const RationSummary: React.FC<RationSummaryProps> = ({ profile, result, diet, onDietChange, onKibbleKcalChange }) => {
  const { lang, isEn } = useLanguage();
  const plan = getMealPlan(result, diet);
  const natural = result.barfBreakdown?.totalGrams ?? 0;
  const name = profile.name.trim() || (isEn ? 'your pet' : 'tu mascota');

  const options: Array<{ id: DietKind; label: string }> = [
    { id: 'kibble', label: isEn ? 'Kibble only' : 'Solo croquetas' },
    { id: 'mixed', label: isEn ? 'Kibble + natural' : 'Croquetas + natural' },
    { id: 'barf', label: isEn ? 'Raw only (BARF)' : 'Solo cruda (BARF)' }
  ];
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

  const isGrowing = profile.stage === 'puppy_kitten';

  return (
    <div className="space-y-4">
      <fieldset className="space-y-2 min-w-0">
        <legend className="text-sm font-bold text-stone-900 dark:text-stone-100">
          {isEn ? `What does ${name} eat?` : `¿Qué come ${name}?`}
        </legend>
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-800/90 border border-stone-900/8 dark:border-white/10 no-print sm:max-w-lg">
          {options.map(option => (
            <button
              key={option.id}
              type="button"
              aria-pressed={diet === option.id}
              onClick={() => onDietChange(option.id)}
              className={`px-1.5 py-2 min-h-11 rounded-lg text-xs font-bold leading-tight transition-colors cursor-pointer ${
                diet === option.id
                  ? 'bg-[#143826] text-white shadow-2xs'
                  : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-2xs font-bold text-emerald-700 dark:text-emerald-400">
          <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{isEn ? 'Estimated ration · FEDIAF / NRC guidelines' : 'Ración estimada · guías FEDIAF / NRC'}</span>
        </p>

        {groups.map(group => (
          <div key={group.from}>
            <p className="text-xs font-semibold text-stone-600 dark:text-stone-300">
              {groups.length === 1 ? (isEn ? 'At each meal' : 'En cada comida') : mealLabel(group.from, group.to)}
            </p>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-tabular text-4xl font-black tracking-tight text-[#143826] dark:text-emerald-300 leading-tight">
                {formatPortion(group.grams, lang)}
              </span>
              <span className="text-sm font-semibold text-stone-600 dark:text-stone-300">{foodName(group.food)}</span>
            </p>
          </div>
        ))}

        <p className="text-xs text-stone-600 dark:text-stone-300">
          {isEn ? `${plan.length} meals a day · Daily total: ` : `${plan.length} comidas al día · Total del día: `}
          <strong className="font-tabular">
            {diet === 'mixed'
              ? `${formatPortion(Math.round(result.kibbleDailyGrams * 0.5), lang)} + ${formatPortion(Math.round(natural * 0.5), lang)}`
              : formatPortion(diet === 'barf' ? natural : result.kibbleDailyGrams, lang)}
          </strong>
        </p>
      </div>

      {diet !== 'kibble' && (
        <div className="space-y-2 text-xs leading-relaxed text-stone-700 dark:text-stone-300">
          <p>
            {isEn
              ? 'Natural food weighs more because it holds more water, but it gives the same energy.'
              : 'La comida natural pesa más porque tiene más agua, pero aporta la misma energía.'}
          </p>
          <p className="border-l-2 border-amber-500 pl-3">
            {isEn
              ? 'Approximate amount: it depends on the fat in the food. Talk to your veterinarian before starting, because homemade food may lack calcium, taurine or vitamins.'
              : 'Cantidad aproximada: depende de la grasa de la comida. Consulta a tu veterinario antes de empezar, porque la comida casera puede quedar sin suficiente calcio, taurina o vitaminas.'}
            {(isGrowing || profile.type === 'cat') && (
              <strong>
                {isGrowing
                  ? (isEn ? ' This matters most while they are growing.' : ' Es más delicado durante el crecimiento.')
                  : (isEn ? ' This matters most in cats.' : ' Es más delicado en gatos.')}
              </strong>
            )}
          </p>
        </div>
      )}

      {diet !== 'barf' && onKibbleKcalChange && (
        <KibbleCaloriesField key={profile.id} value={profile.kibbleKcalPer100g} isEn={isEn} onCommit={onKibbleKcalChange} />
      )}
    </div>
  );
};

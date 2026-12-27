import React from 'react';
import { Award } from 'lucide-react';
import type { ActivityLevel, CalculationResult, PetProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import type { DietKind } from '../utils/mealPlan';
import { ActivityPicker } from './ActivityPicker';
import { DietPicker } from './DietPicker';
import { FoodPlate } from './FoodPicture';
import { MealAmounts } from './MealAmounts';
import { KibbleCaloriesField } from './KibbleCaloriesField';

interface RationSummaryProps {
  profile: PetProfile;
  result: CalculationResult;
  diet: DietKind;
  onDietChange: (diet: DietKind) => void;
  /** Ausente en la mascota de ejemplo, que no se puede editar. */
  onKibbleKcalChange?: (kcalPer100g: number) => void;
  /** Ausente en la mascota de ejemplo, que no se puede editar. */
  onActivityChange?: (activity: ActivityLevel) => void;
}

export const RationSummary: React.FC<RationSummaryProps> = ({ profile, result, diet, onDietChange, onKibbleKcalChange, onActivityChange }) => {
  const { isEn } = useLanguage();
  const name = profile.name.trim() || (isEn ? 'your pet' : 'tu mascota');

  const isGrowing = profile.stage === 'puppy_kitten';

  return (
    <div className="space-y-4">
      <DietPicker
        question={isEn ? `What does ${name} eat?` : `¿Qué come ${name}?`}
        value={diet}
        onChange={onDietChange}
        isEn={isEn}
      />

      <div className="space-y-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
          <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{isEn ? 'Estimated ration · FEDIAF / NRC guidelines' : 'Ración estimada · guías FEDIAF / NRC'}</span>
        </p>

        <div className="flex items-center justify-between gap-3">
          <MealAmounts result={result} diet={diet} />
          <div className={`flex shrink-0 ${diet === 'mixed' ? 'flex-col -space-y-3' : ''}`}>
            {diet !== 'barf' && <FoodPlate food="kibble" className={diet === 'mixed' ? 'h-24 w-24' : 'h-32 w-32 sm:h-40 sm:w-40'} />}
            {diet !== 'kibble' && <FoodPlate food="natural" className={diet === 'mixed' ? 'h-24 w-24' : 'h-32 w-32 sm:h-40 sm:w-40'} />}
          </div>
        </div>
      </div>

      {/* En crecimiento la ración depende de la edad, no de la actividad */}
      {onActivityChange && !isGrowing && (
        <ActivityPicker name={name} type={profile.type} value={profile.activity || 'moderate'} onChange={onActivityChange} isEn={isEn} />
      )}

      {diet !== 'kibble' && (
        <div className="space-y-2 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
          <p>
            {isEn
              ? 'Natural food usually weighs more than kibble because it holds more water.'
              : 'La comida natural suele pesar más que las croquetas porque tiene más agua.'}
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

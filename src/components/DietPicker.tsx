import React from 'react';
import { Check } from 'lucide-react';
import { FoodPicture } from './FoodPicture';
import type { DietKind } from '../utils/mealPlan';

interface DietPickerProps {
  question: string;
  value: DietKind | '';
  onChange: (diet: DietKind) => void;
  isEn: boolean;
}

/** Pregunta "¿Qué come?": la misma en Inicio, Porciones y al crear la mascota. */
export const DietPicker: React.FC<DietPickerProps> = ({ question, value, onChange, isEn }) => {
  const options = [
    { id: 'kibble' as const, picture: 'plato_croquetas', label: isEn ? 'Kibble only' : 'Solo croquetas' },
    { id: 'mixed' as const, picture: 'receta_mixta', label: isEn ? 'Kibble + natural' : 'Croquetas + natural' },
    { id: 'barf' as const, picture: 'receta_barf', label: isEn ? 'Raw only (BARF)' : 'Solo cruda (BARF)' }
  ];

  return (
    <fieldset className="min-w-0 no-print">
      <legend className="font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">{question}</legend>
      <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-300">
        {isEn ? 'Choose one and we adjust the amount.' : 'Elige una y ajustamos la cantidad.'}
      </p>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {options.map(({ id, picture, label }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center gap-1 rounded-2xl border px-1 pt-2 pb-2.5 text-center text-sm font-bold leading-tight transition-colors cursor-pointer ${
                selected
                  ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100 text-stone-900 dark:text-stone-100'
                  : 'border-[#d8cdb9] dark:border-white/12 text-stone-700 dark:text-stone-300 hover:border-stone-400 dark:hover:border-stone-500'
              }`}
            >
              {selected && (
                <span className="absolute right-1.5 top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              <FoodPicture foodId={picture} className="h-14 w-14" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};

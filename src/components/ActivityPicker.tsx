import React from 'react';
import { Check } from 'lucide-react';
import type { ActivityLevel, PetType } from '../types';
import { FoodPicture } from './FoodPicture';

interface ActivityPickerProps {
  name: string;
  type: PetType;
  value: ActivityLevel | '';
  onChange: (activity: ActivityLevel) => void;
  isEn: boolean;
}

/**
 * Pregunta "¿Cuánto se mueve?": la misma en Porciones y al crear la mascota.
 * Los tiempos son los de la tabla VII-7 de FEDIAF 2024. En gatos, FEDIAF solo distingue dos niveles.
 */
export const ActivityPicker: React.FC<ActivityPickerProps> = ({ name, type, value, onChange, isEn }) => {
  const options: Array<{ id: ActivityLevel; picture: string; label: string; hint: string }> = type === 'cat'
    ? [
        { id: 'low', picture: 'cama', label: isEn ? 'A little' : 'Poco', hint: isEn ? 'Calm, always at home' : 'Vida tranquila en casa' },
        { id: 'moderate', picture: 'pelota', label: isEn ? 'A lot' : 'Mucho', hint: isEn ? 'Goes out or plays a lot' : 'Sale o juega bastante' }
      ]
    : [
        { id: 'low', picture: 'cama', label: isEn ? 'A little' : 'Poco', hint: isEn ? 'Under 1 hour a day' : 'Menos de 1 hora al día' },
        { id: 'moderate', picture: 'correa', label: 'Normal', hint: isEn ? '1 to 3 hours walking' : '1 a 3 horas de paseo' },
        { id: 'high', picture: 'pelota', label: isEn ? 'A lot' : 'Mucho', hint: isEn ? '1 to 3 hours running' : '1 a 3 horas corriendo' }
      ];
  const current = type === 'cat' && (value === 'high' || value === 'working') ? 'moderate' : value;

  return (
    <fieldset className="min-w-0 no-print">
      <legend className="font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">
        {isEn ? `How much does ${name} move?` : `¿Cuánto se mueve ${name}?`}
      </legend>
      <div className={`mt-2.5 grid gap-2 ${type === 'cat' ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {options.map(({ id, picture, label, hint }) => {
          const selected = current === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center rounded-2xl border px-1 pt-2 pb-2.5 text-center leading-tight transition-colors cursor-pointer ${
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
              <FoodPicture foodId={picture} className="h-12 w-12" />
              <span className="mt-1 text-sm font-bold">{label}</span>
              <span className="mt-0.5 text-xs">{hint}</span>
            </button>
          );
        })}
      </div>
      {type === 'dog' && value === 'working' && (
        <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
          {isEn ? 'Set as a working dog: 3 to 6 hours of effort a day.' : 'Marcado como perro de trabajo: 3 a 6 horas de esfuerzo al día.'}
        </p>
      )}
    </fieldset>
  );
};

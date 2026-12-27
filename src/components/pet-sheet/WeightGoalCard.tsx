import React, { useState } from 'react';
import type { PetProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { displayWeightValue, formatWeight, gToOz, weightUnit } from '../../utils/units';
import { FoodPicture } from '../FoodPicture';
import { BTN, CARD, LINK, Segmented } from '../salud/ui';

interface Props {
  pet: PetProfile;
  /** null mientras crece: no se compara con un peso adulto. */
  targetKg: number | null;
  onLogWeight: () => void;
  onOpenHistory: () => void;
}

/** Porcentaje del peso que baja por semana. */
type Pace = '0.8' | '1' | '1.5';

export const WeightGoalCard: React.FC<Props> = ({ pet, targetKg, onLogWeight, onOpenHistory }) => {
  const { lang, isEn } = useLanguage();
  const [pace, setPace] = useState<Pace>('1');

  const diffKg = targetKg === null ? 0 : pet.weightKg - targetKg;
  const diff = targetKg === null ? 0 : Number((displayWeightValue(pet.weightKg, lang) - displayWeightValue(targetKg, lang)).toFixed(1));
  const gramsPerWeek = Math.round(pet.weightKg * Number(pace) * 10);
  const weeks = gramsPerWeek > 0 ? Math.max(1, Math.ceil((diffKg * 1000) / gramsPerWeek)) : 0;
  const amount = `${Math.abs(diff)} ${weightUnit(lang)}`;

  const message = targetKg === null
    ? (isEn ? 'Still growing' : 'Está creciendo')
    : diff > 0
      ? (isEn ? `${amount} above the goal` : `${amount} por encima de su meta`)
      : diff < 0
        ? (isEn ? `${amount} below the goal` : `${amount} por debajo de su meta`)
        : (isEn ? 'At the goal weight' : 'Está en su peso meta');

  return (
    <section className={`${CARD} space-y-5 p-4 sm:p-6`}>
      <div className="flex items-center gap-4">
        <FoodPicture foodId="balanza" className="h-[5.5rem] w-[5.5rem] shrink-0 sm:h-28 sm:w-28" />
        <div className="min-w-0">
          <h2 className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Weighs today' : 'Pesa hoy'}</h2>
          <p className="font-heading text-4xl font-extrabold leading-none text-stone-900 dark:text-stone-100">{formatWeight(pet.weightKg, lang)}</p>
          <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
            {targetKg !== null && <>{isEn ? 'Goal' : 'Meta'}: {formatWeight(targetKg, lang)} · </>}{message}
          </p>
        </div>
      </div>

      {diff > 0 && (
        <div className="space-y-3">
          <Segmented<Pace>
            value={pace}
            onChange={setPace}
            label={isEn ? 'Pace' : 'Ritmo'}
            options={[['0.8', isEn ? 'Slow' : 'Suave'], ['1', isEn ? 'Normal' : 'Normal'], ['1.5', isEn ? 'Fast' : 'Rápido']]}
          />
          <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300" aria-live="polite">
            {isEn ? 'Would reach the goal in about ' : 'Llegaría a su meta en unas '}
            <strong className="text-stone-900 dark:text-stone-100">{weeks} {isEn ? (weeks === 1 ? 'week' : 'weeks') : (weeks === 1 ? 'semana' : 'semanas')}</strong>
            {isEn ? `, losing ${gToOz(gramsPerWeek)} oz a week.` : `, bajando ${gramsPerWeek} g por semana.`}
            <span className="block text-sm text-stone-600 dark:text-stone-400">{isEn ? 'This is an estimate. Check it with your vet.' : 'Es un cálculo aproximado. Confírmalo con tu veterinario.'}</span>
          </p>
        </div>
      )}
      {diff < 0 && Math.abs(diffKg) > pet.weightKg * 0.1 && (
        <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300">
          {isEn ? 'Low weight can have a medical cause. Ask your vet.' : 'El bajo peso puede tener una causa médica. Consulta a tu veterinario.'}
        </p>
      )}

      <div>
        <button type="button" onClick={onLogWeight} className={`${BTN} min-h-14! w-full`}>{isEn ? 'Log weight' : 'Anotar peso'}</button>
        <button type="button" onClick={onOpenHistory} className={`${LINK} mt-1`}>{isEn ? 'See the chart and all weigh-ins in Records' : 'Ver la gráfica y todos los pesajes en Expediente'}</button>
      </div>
    </section>
  );
};

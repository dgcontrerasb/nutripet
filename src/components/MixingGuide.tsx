import React from 'react';
import { Check, ChevronDown, CircleAlert, X } from 'lucide-react';
import { calculatePetNutrition } from '../data';
import { getMixedDietKnowledge } from '../data/countryFoodCatalog';
import { useLanguage } from '../context/LanguageContext';
import type { PetProfile } from '../types';
import { formatPortion } from '../utils/units';
import { FoodPicture } from './FoodPicture';

const heading = 'font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100';

/** Una imagen por mezcla, en el mismo orden que `safeMixtures` en los dos idiomas. */
const MIX_PICTURES = ['mezcla_caldo', 'huevo_cocido', 'plato_natural', 'cambio_50', 'mezcla_cruda'];

export const MixingGuide: React.FC<{ pet: PetProfile; petName: string }> = ({ pet, petName }) => {
  const { lang, isEn } = useLanguage();
  const knowledge = getMixedDietKnowledge(lang);

  // La misma ración de croquetas que muestra "Porciones"
  const dailyGrams = calculatePetNutrition(pet).kibbleDailyGrams;
  const phases = [
    { days: isEn ? 'Days 1 and 2' : 'Días 1 y 2', pct: 25, image: 'cambio_25' },
    { days: isEn ? 'Days 3 and 4' : 'Días 3 y 4', pct: 50, image: 'cambio_50' },
    { days: isEn ? 'Days 5 and 6' : 'Días 5 y 6', pct: 75, image: 'cambio_75' },
    { days: isEn ? 'Day 7 onward' : 'Día 7 en adelante', pct: 100, image: 'plato_croquetas' }
  ];
  const mixtures = knowledge.safeMixtures
    .map((mix, index) => ({ ...mix, image: MIX_PICTURES[index] }))
    .sort((a, b) => Number(b.safetyLevel === 'forbidden') - Number(a.safetyLevel === 'forbidden'));

  return (
    <div className="space-y-10">
      <section>
        <h2 className={heading}>{isEn ? 'Switch foods in 7 days' : 'Cambiar de comida en 7 días'}</h2>
        <p className="mt-0.5 text-base text-stone-700 dark:text-stone-300">
          {isEn
            ? `Amounts for ${petName} when switching kibble (${formatPortion(dailyGrams, lang)} per day).`
            : `Cantidades para ${petName} al cambiar de croquetas (${formatPortion(dailyGrams, lang)} al día).`}
        </p>
        <p className="mt-3 flex gap-5 text-sm font-semibold text-stone-800 dark:text-stone-200">
          <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-[#d6a868]" />{isEn ? 'Current' : 'La de ahora'}</span>
          <span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full bg-[#6f3f1c]" />{isEn ? 'New' : 'La nueva'}</span>
        </p>
        <ol className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-4">
          {phases.map(({ days, pct, image }) => {
            const fresh = Math.round((dailyGrams * pct) / 100);
            return (
              <li key={pct} className="rounded-3xl bg-[#f4efe6] dark:bg-[#1c241f] px-2.5 pt-2 pb-4 text-center">
                <FoodPicture foodId={image} className="mx-auto h-34 w-34 lg:h-48 lg:w-48" />
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{days}</h3>
                <p className="mt-1 text-[0.9375rem] leading-snug text-stone-800 dark:text-stone-200">
                  <strong className="text-lg tabular-nums">{formatPortion(fresh, lang)}</strong> {isEn ? 'new' : 'de la nueva'}
                </p>
                <p className="text-[0.9375rem] leading-snug text-stone-700 dark:text-stone-300">
                  {pct < 100
                    ? <><span className="tabular-nums">{formatPortion(dailyGrams - fresh, lang)}</span> {isEn ? 'current' : 'de la de ahora'}</>
                    : (isEn ? 'Switch complete' : 'Cambio completo')}
                </p>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 border-l-2 border-amber-500 pl-3.5 text-base leading-relaxed text-stone-800 dark:text-stone-200">
          {isEn
            ? 'If you notice soft stools at any stage, do not move to the next ratio—hold the current proportion for 2 extra days until stools firm up.'
            : 'Si notas heces blandas en cualquier fase, no avances a la siguiente: mantén esa misma proporción durante 2 días adicionales hasta que las deposiciones se normalicen.'}
        </p>
      </section>

      <section>
        <h2 className={heading}>{isEn ? 'What can you mix?' : '¿Qué se puede mezclar?'}</h2>
        <ul className="mt-3 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {mixtures.map(mix => {
            const forbidden = mix.safetyLevel === 'forbidden';
            const safe = mix.safetyLevel === 'safe';
            const Icon = safe ? Check : forbidden ? X : CircleAlert;
            const label = safe ? (isEn ? 'You can' : 'Sí se puede') : forbidden ? (isEn ? 'Avoid it' : 'Evítalo') : isEn ? 'With caution' : 'Con precaución';
            const tone = safe ? 'text-emerald-800 dark:text-emerald-300' : forbidden ? 'text-[#9b1c15] dark:text-[#ffb4ac]' : 'text-amber-800 dark:text-amber-300';
            return (
              <li
                key={mix.type}
                className={`rounded-3xl p-4 ${forbidden ? 'bg-[#fdeae8] dark:bg-[#3a1a18] lg:col-span-2' : 'border border-stone-200 dark:border-stone-800'}`}
              >
                <div className="flex items-center gap-3.5">
                  {mix.image && (
                    <FoodPicture
                      foodId={mix.image}
                      className={`h-24 w-24 shrink-0 rounded-2xl p-1 ${forbidden ? '' : 'bg-[#f4efe6] dark:bg-[#1c241f]'}`}
                    />
                  )}
                  <div className="min-w-0">
                    <p className={`flex items-center gap-1.5 text-sm font-extrabold ${tone}`}>
                      <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={3} />
                      {label}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{mix.type}</h3>
                  </div>
                </div>
                <p className="mt-3 text-base leading-relaxed text-stone-800 dark:text-stone-200">{mix.howTo}</p>
                <p className="mt-1 text-sm leading-relaxed text-stone-700 dark:text-stone-300">{mix.details}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className={heading}>{isEn ? 'Four rules for mixing' : 'Cuatro reglas para mezclar'}</h2>
        <ol className="mt-3 divide-y divide-stone-200 dark:divide-stone-800 border-y border-stone-200 dark:border-stone-800">
          {knowledge.goldenRules.map((item, idx) => (
            <li key={item.rule}>
              <details className="group" open={idx === 0}>
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3.5 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-base font-extrabold text-white dark:text-stone-900">{idx + 1}</span>
                  <span className="min-w-0 flex-1 text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{item.rule.replace(/^(REGLA|RULE)\s*#\d+:\s*/i, '')}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-stone-600 transition-transform group-open:rotate-180 dark:text-stone-400" />
                </summary>
                <p className="max-w-3xl pb-4 pl-11.5 text-base leading-relaxed text-stone-700 dark:text-stone-300">{item.explanation}</p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};

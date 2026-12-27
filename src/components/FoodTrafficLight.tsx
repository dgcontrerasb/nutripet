import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, MapPin, Phone, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { FOODS, foodLevel, type Food, type FoodLevel } from '../data/foodCatalog';
import type { PetProfile } from '../types';
import { foodHasAllergy, searchFoods } from '../utils/ingredientSafety';
import { formatWeight } from '../utils/units';
import { FoodPicture } from './FoodPicture';
import { PageSheet, SHEET } from './PageSheet';
import { CARD } from './salud/ui';

const FOOD_PARAM = 'alimento';
const GRID = `${CARD} px-4 py-1 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:px-6 lg:py-2 xl:grid-cols-3`;

/** Alimentos por grupo antes de "Ver más". */
const PAGE = 10;

const LEVEL_STYLE: Record<FoodLevel, { panel: string; title: string }> = {
  mortal: {
    panel: 'bg-[#fdeae8] dark:bg-[#3a1a18]',
    title: 'text-[#9b1c15] dark:text-[#ffb4ac]'
  },
  danger: {
    panel: 'bg-[#fff1d6] dark:bg-[#35280f]',
    title: 'text-[#7a4100] dark:text-[#ffd38a]'
  },
  caution: {
    panel: 'bg-[#fbf6d9] dark:bg-[#2f2c14]',
    title: 'text-[#5f5200] dark:text-[#eadf8f]'
  },
  superfood: {
    panel: 'bg-[#e7f6ee] dark:bg-[#14301f]',
    title: 'text-[#0a5f3c] dark:text-[#9be3bd]'
  }
};

/** Separa "a, b (c, d) y e" en frases cortas sin partir los paréntesis ni perder texto. */
const splitSymptoms = (text: string): string[] =>
  text
    .replace(/\.\s*$/, '')
    .split(/,\s*(?![^()]*\))/)
    .map(part => part.replace(/^(y|and)\s+/i, '').trim())
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1));

/** Un alimento apto deja de serlo si la mascota tiene esa alergia anotada en su ficha. */
const levelOf = (food: Food, profile: PetProfile): FoodLevel => {
  const level = foodLevel(food, profile.type) ?? 'danger';
  return level !== 'mortal' && foodHasAllergy(food, profile.allergies) ? 'danger' : level;
};

/** La alergia solo se explica en los alimentos que sin ella se podrían comer. */
const allergyMatters = (food: Food, profile: PetProfile): boolean => {
  const level = foodLevel(food, profile.type);
  return (level === 'superfood' || level === 'caution') && foodHasAllergy(food, profile.allergies);
};

const DEFAULT_TAG: Record<FoodLevel, [string, string]> = {
  mortal: ['Tóxico / Mortal', 'Toxic / Lethal'],
  danger: ['Mejor evitarlo', 'Better to avoid'],
  caution: ['Con cuidado y poca cantidad', 'With care, in small amounts'],
  superfood: ['Apto, bien preparado', 'Safe when properly prepared']
};

interface FoodTrafficLightProps {
  profile: PetProfile;
  isProfileEmpty: boolean;
  isProOrTrial: boolean;
}

export const FoodTrafficLight: React.FC<FoodTrafficLightProps> = ({ profile, isProfileEmpty, isProOrTrial }) => {
  const { isEn } = useLanguage();
  const t = isEn ? 1 : 0;
  const petName = profile.name.trim() || (isEn ? 'your pet' : 'tu mascota');

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FoodLevel | 'all'>('all');
  const [expanded, setExpanded] = useState<Partial<Record<FoodLevel, boolean>>>({});
  // El alimento abierto va en la dirección: así el botón "atrás" del celular vuelve a la lista
  const [params, setParams] = useSearchParams();

  const foods = useMemo(
    () => FOODS.filter(food => foodLevel(food, profile.type)),
    [profile.type]
  );
  const openFood = foods.find(food => food.id === params.get(FOOD_PARAM));

  const topRef = useRef<HTMLDivElement>(null);
  const openId = openFood?.id;
  useEffect(() => {
    if (openId) topRef.current?.scrollIntoView({ block: 'start' });
  }, [openId]);

  const levels: Array<{ id: FoodLevel; title: string; short: string }> = [
    { id: 'mortal', title: isEn ? 'Never give these' : 'Nunca se los des', short: isEn ? 'Lethal' : 'Mortales' },
    { id: 'danger', title: isEn ? 'Better to avoid' : 'Mejor evitarlos', short: isEn ? 'Avoid' : 'Evitar' },
    { id: 'caution', title: isEn ? 'With care, just a little' : 'Con cuidado y poquito', short: isEn ? 'With care' : 'Con cuidado' },
    { id: 'superfood', title: isEn ? 'Safe to eat' : 'Sí puede comerlos', short: isEn ? 'Safe' : 'Seguros' }
  ];

  const needle = query.trim();
  const byLevel = foods.filter(food => filter === 'all' || levelOf(food, profile) === filter);
  // Al escribir se busca en toda la lista: un filtro puesto no debe esconder que algo es tóxico
  const search = useMemo(() => searchFoods(needle, profile.type), [needle, profile.type]);
  const onlySimilar = Boolean(needle) && search.found.length === 0;
  const found = !needle ? byLevel : onlySimilar ? search.similar : search.found;

  const open = (id: string) => setParams({ [FOOD_PARAM]: id }, { preventScrollReset: true });
  const close = () => setParams({}, { replace: true });

  if (openFood) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <FoodVerdict food={openFood} profile={profile} petName={petName} isProfileEmpty={isProfileEmpty} canOpenSheet={isProOrTrial} onBack={close} />
      </div>
    );
  }

  const row = (food: Food) => {
    const level = levelOf(food, profile);
    const style = LEVEL_STYLE[level];
    return (
    <li key={food.id} className="border-b border-stone-900/10 dark:border-white/10 max-lg:last:border-b-0">
      <button
        type="button"
        onClick={() => open(food.id)}
        className="flex w-full items-center gap-3.5 py-2 text-left cursor-pointer lg:h-full"
      >
        <FoodPicture foodId={food.picture} className="h-14 w-14 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{food.name[t]}</span>
          <span className={`block text-sm break-words ${style.title}`}>{allergyMatters(food, profile) ? (isEn ? 'Allergy on record' : 'Alergia registrada') : (food.tag ?? DEFAULT_TAG[level])[t]}</span>
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-stone-500" />
      </button>
    </li>
    );
  };

  return (
    <PageSheet
      title={isEn ? `Can ${petName} eat…?` : `¿${petName} puede comer…?`}
      band={
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-600 dark:text-stone-400" />
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label={isEn ? 'Search a food' : 'Buscar un alimento'}
            placeholder={isEn ? 'Type a food' : 'Escribe un alimento'}
            className="w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-transparent py-3.5 pl-12 pr-12 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isEn ? 'Clear search' : 'Borrar búsqueda'}
              className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-stone-700 dark:text-stone-300 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      }
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label={isEn ? 'Filter' : 'Filtrar'}>
        {[{ id: 'all' as const, short: isEn ? 'All' : 'Todos' }, ...levels].map(({ id, short }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={`min-h-10 rounded-full border px-3 text-sm sm:px-3.5 font-semibold cursor-pointer transition-colors ${
              filter === id
                ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-500'
            }`}
          >
            {short}
          </button>
        ))}
      </div>

      {found.length > 0 ? (
        <div id="toxic-foods-preview-grid" className="mt-6 space-y-7">
          {needle ? (
            <section>
              {onlySimilar && (
                <>
                  <h2 className="font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100">{isEn ? 'Did you mean…?' : '¿Quisiste decir…?'}</h2>
                  <p className="mt-1 mb-3 text-base text-stone-700 dark:text-stone-300">
                    {isEn ? `We don’t know “${needle}”. If it is not one of these, don’t give it.` : `No conocemos “${needle}”. Si no es ninguno de estos, no se lo des.`}
                  </p>
                </>
              )}
              <ul className={GRID}>{found.slice(0, PAGE).map(row)}</ul>
            </section>
          ) : (
            levels
              .map(level => ({ ...level, items: found.filter(food => levelOf(food, profile) === level.id) }))
              .filter(level => level.items.length > 0)
              .map(level => (
                <section key={level.id}>
                  <h2 className="font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100">{level.title}</h2>
                  <ul className={`mt-3 ${GRID}`}>{(expanded[level.id] ? level.items : level.items.slice(0, PAGE)).map(row)}</ul>
                  {level.items.length > PAGE && !expanded[level.id] && (
                    <button
                      type="button"
                      onClick={() => setExpanded(prev => ({ ...prev, [level.id]: true }))}
                      className="mt-3 min-h-12 w-full rounded-2xl border border-stone-400 dark:border-stone-600 px-5 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:border-stone-900 lg:w-auto"
                    >
                      {isEn ? `See ${level.items.length - PAGE} more` : `Ver ${level.items.length - PAGE} más`}
                    </button>
                  )}
                </section>
              ))
          )}
        </div>
      ) : (
        <div className="py-10 text-center">
          <h2 className="font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100">
            {isEn ? `We have no information about “${query.trim()}”` : `No tenemos información sobre “${query.trim()}”`}
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-base text-stone-700 dark:text-stone-300">
            {isEn
              ? 'That doesn’t mean it is safe. Ask your veterinarian before giving it.'
              : 'Eso no significa que sea seguro. Pregúntale a tu veterinario antes de dárselo.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilter('all');
            }}
            className="mt-5 min-h-12 rounded-2xl bg-stone-900 dark:bg-stone-100 shadow-btn px-6 text-base font-bold text-white dark:text-stone-900 cursor-pointer"
          >
            {isEn ? 'See all foods' : 'Ver todos los alimentos'}
          </button>
        </div>
      )}
    </PageSheet>
  );
};

interface FoodVerdictProps {
  food: Food;
  profile: PetProfile;
  petName: string;
  isProfileEmpty: boolean;
  canOpenSheet: boolean;
  onBack: () => void;
}

const FoodVerdict: React.FC<FoodVerdictProps> = ({ food, profile, petName, isProfileEmpty, canOpenSheet, onBack }) => {
  const { lang, isEn } = useLanguage();
  const t = isEn ? 1 : 0;
  const level = levelOf(food, profile);
  const allergic = allergyMatters(food, profile);
  const edible = level === 'superfood' || level === 'caution';
  const style = LEVEL_STYLE[level];
  const phrase = (food.phrase ?? food.name)[t].toLowerCase();
  const verdict =
    level === 'mortal'
      ? (isEn ? `Don’t give ${petName} ${phrase}` : `No le des ${phrase} a ${petName}`)
      : level === 'danger'
        ? (isEn ? `Better not to give ${petName} ${phrase}` : `Mejor evita darle ${phrase} a ${petName}`)
        : level === 'caution'
          ? (isEn ? `${petName} can have a little ${phrase}` : `${petName} puede comer un poco de ${phrase}`)
          : (isEn ? `${petName} can eat ${phrase}` : `${petName} sí puede comer ${phrase}`);

  // El teléfono de la mascota de ejemplo no es real
  const vetPhone = isProfileEmpty ? '' : (profile.veterinarianPhone ?? '').replace(/[^\d+]/g, '');
  const weight = formatWeight(profile.weightKg, lang).replace(' ', '\u00a0');
  const callLink = vetPhone
    ? { href: `tel:${vetPhone}`, icon: Phone, text: isEn ? 'Call the vet' : 'Llamar al veterinario' }
    : {
        href: `https://www.google.com/maps/search/${encodeURIComponent(isEn ? 'emergency vet near me' : 'veterinario de urgencias cerca de mí')}`,
        icon: MapPin,
        text: isEn ? 'Find an emergency vet' : 'Buscar veterinario de urgencias'
      };
  const CallIcon = callLink.icon;
  const heading = 'font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100';

  return (
    <article className={`${SHEET} px-4 pt-2 pb-8 sm:px-8 lg:pt-4`}>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-12 items-center gap-2 pr-4 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer"
      >
        <ArrowLeft className="h-5 w-5" />
        <span>{isEn ? 'Foods' : 'Alimentos'}</span>
      </button>

      <div className="mt-1 lg:grid lg:grid-cols-2 lg:items-start lg:gap-10">
        <header className={`rounded-[2rem] px-5 pt-6 pb-7 text-center ${style.panel}`}>
          <FoodPicture foodId={food.picture} className="mx-auto h-44 w-44 lg:h-60 lg:w-60" />
          <h1 className={`mt-3 font-heading text-2xl sm:text-4xl font-extrabold leading-[1.1] text-balance break-words ${style.title}`}>{verdict}</h1>
          <p className="mt-2 text-base text-stone-800 dark:text-stone-200 text-balance">
            {allergic ? (isEn ? `Allergy on record: ${profile.allergies}` : `Alergia registrada: ${profile.allergies}`) : (food.tag ?? DEFAULT_TAG[level])[t]}
          </p>
        </header>

        <div className="mt-6 space-y-6 px-1 lg:mt-2">
          {!edible && (
            <section className={level === 'mortal' ? 'border-b border-stone-900/10 dark:border-white/10 pb-6' : ''}>
              <h2 className={heading}>{isEn ? `Did ${petName} already eat it?` : '¿Ya lo comió?'}</h2>
              <p className="mt-1 text-base text-stone-800 dark:text-stone-200">
                {level === 'mortal'
                  ? (isEn
                      ? `Call now, even if ${petName} looks fine. Say how much was eaten and that ${petName} weighs ${weight}.`
                      : `Llama ahora, aunque se vea bien. Di cuánto comió y que pesa ${weight}.`)
                  : allergic
                    ? (isEn
                        ? 'Call the vet if you notice itching, swelling, vomiting or trouble breathing.'
                        : 'Llama al veterinario si notas picazón, hinchazón, vómito o que le cuesta respirar.')
                  : (isEn
                      ? `Call the vet if you notice any of these symptoms. Say how much was eaten and that ${petName} weighs ${weight}.`
                      : `Llama al veterinario si notas alguno de estos síntomas. Di cuánto comió y que pesa ${weight}.`)}
              </p>
              <a
                href={callLink.href}
                {...(vetPhone ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                className={`mt-4 flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl px-5 text-base font-bold ${
                  level === 'mortal'
                    ? 'bg-[#b3201a] text-white hover:bg-[#961812]'
                    : 'border border-stone-400 dark:border-stone-600 text-stone-900 dark:text-stone-100 hover:border-stone-900'
                }`}
              >
                <CallIcon className="h-5 w-5" />
                <span>{callLink.text}</span>
              </a>
              {!vetPhone && (
                <p className="mt-2 text-sm font-semibold text-stone-800 dark:text-stone-200">
                  {isEn ? 'Call before you go to confirm it is open.' : 'Llama antes de ir para confirmar que está abierto.'}
                </p>
              )}
              {!vetPhone && !isProfileEmpty && canOpenSheet && (
                <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
                  {isEn
                    ? 'Save your vet’s phone in the pet ID and you will be able to call from here.'
                    : 'Guarda el teléfono de tu veterinario en la ficha y podrás llamarlo desde aquí.'}
                </p>
              )}
            </section>
          )}

          {!edible && !allergic && food.symptoms && (
            <section>
              <h2 className={heading}>{isEn ? 'Symptoms' : 'Síntomas'}</h2>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {splitSymptoms(food.symptoms[t]).map(symptom => (
                  <li key={symptom} className="rounded-xl border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm font-semibold text-stone-800 dark:text-stone-200">
                    {symptom}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!allergic && <section>
            <h2 className={heading}>
              {level === 'caution'
                ? (isEn ? 'What to know' : 'Lo que debes saber')
                : level === 'superfood'
                ? (isEn ? 'Why it is good' : 'Por qué le hace bien')
                : (isEn ? 'Why it is dangerous' : 'Por qué hace daño')}
            </h2>
            <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{food.why[t]}</p>
          </section>}

          {edible && food.prep && (
            <section>
              <h2 className={heading}>{isEn ? 'How to serve it' : 'Cómo dárselo'}</h2>
              <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{food.prep[t]}</p>
            </section>
          )}

          {level === 'superfood' && food.symptoms && (
            <section>
              <h2 className={heading}>{isEn ? 'Benefits' : 'Qué le aporta'}</h2>
              <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{food.symptoms[t]}</p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
};

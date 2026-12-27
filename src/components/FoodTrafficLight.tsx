import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, MapPin, Phone, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedFoods } from '../i18n/foodsEn';
import type { PetProfile, ToxicFood } from '../types';
import { formatWeight } from '../utils/units';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';

type Level = 'mortal' | 'danger' | 'superfood';

const FOOD_PARAM = 'alimento';

/** Cómo se nombra cada alimento dentro de la frase del veredicto: [español, inglés]. */
const FOOD_PHRASES: Record<string, [string, string]> = {
  chocolate: ['chocolate ni cacao', 'chocolate or cocoa'],
  uvas: ['uvas ni pasas', 'grapes or raisins'],
  xilitol: ['xilitol', 'xylitol'],
  masa_cruda: ['masa cruda', 'raw dough'],
  huesos_cocidos: ['huesos cocidos', 'cooked bones'],
  nueces_macadamia: ['nueces de macadamia', 'macadamia nuts'],
  cebolla: ['cebolla, ajo ni puerro', 'onion, garlic or leek'],
  pan_blanco: ['pan blanco', 'white bread'],
  queso_lacteos: ['queso o leche', 'cheese or milk'],
  atun_enlatado: ['atún en lata', 'canned tuna'],
  embutidos_salchichas: ['embutidos', 'processed meats'],
  huevo_cocido: ['huevo cocido', 'cooked egg'],
  pescado_salmon: ['salmón y pescado cocidos', 'cooked salmon and fish'],
  arroz_blanco: ['arroz blanco cocido', 'cooked white rice'],
  ahuyama_calabaza: ['ahuyama cocida', 'cooked pumpkin'],
  manzana: ['manzana sin semillas', 'apple without seeds'],
  zanahoria: ['zanahoria', 'carrot']
};

const LEVEL_STYLE: Record<Level, { panel: string; title: string; tile: string }> = {
  mortal: {
    panel: 'bg-[#fdeae8] dark:bg-[#3a1a18]',
    title: 'text-[#9b1c15] dark:text-[#ffb4ac]',
    tile: 'bg-[#fdeae8] dark:bg-[#3a1a18]'
  },
  danger: {
    panel: 'bg-[#fff1d6] dark:bg-[#35280f]',
    title: 'text-[#7a4100] dark:text-[#ffd38a]',
    tile: 'bg-[#fff1d6] dark:bg-[#35280f]'
  },
  superfood: {
    panel: 'bg-[#e7f6ee] dark:bg-[#14301f]',
    title: 'text-[#0a5f3c] dark:text-[#9be3bd]',
    tile: 'bg-[#e7f6ee] dark:bg-[#14301f]'
  }
};

/** Palabras con las que se suele anotar la alergia a cada alimento apto. */
const ALLERGY_WORDS: Record<string, string[]> = {
  huevo_cocido: ['huevo', 'egg'],
  pescado_salmon: ['pescado', 'salmon', 'fish'],
  arroz_blanco: ['arroz', 'rice'],
  ahuyama_calabaza: ['ahuyama', 'auyama', 'calabaza', 'zapallo', 'pumpkin', 'squash'],
  manzana: ['manzana', 'apple'],
  zanahoria: ['zanahoria', 'carrot']
};

const normalizeText = (text: string): string =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Separa "a, b (c, d) y e" en frases cortas sin partir los paréntesis ni perder texto. */
const splitSymptoms = (text: string): string[] =>
  text
    .replace(/\.\s*$/, '')
    .split(/,\s*(?![^()]*\))/)
    .map(part => part.replace(/^(y|and)\s+/i, '').trim())
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1));

const hasAllergy = (food: ToxicFood, allergies?: string): boolean => {
  const noted = normalizeText(allergies ?? '');
  return (ALLERGY_WORDS[food.id] ?? []).some(word => noted.includes(word));
};

/** Un alimento apto deja de serlo si la mascota tiene esa alergia anotada en su ficha. */
const levelOf = (food: ToxicFood, allergies?: string): Level =>
  food.category === 'caution' || (food.category === 'superfood' && hasAllergy(food, allergies)) ? 'danger' : food.category;

interface FoodTrafficLightProps {
  profile: PetProfile;
  isProfileEmpty: boolean;
  isProOrTrial: boolean;
}

export const FoodTrafficLight: React.FC<FoodTrafficLightProps> = ({ profile, isProfileEmpty, isProOrTrial }) => {
  const { lang, isEn } = useLanguage();
  const petName = profile.name.trim() || (isEn ? 'your pet' : 'tu mascota');

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Level | 'all'>('all');
  // El alimento abierto va en la dirección: así el botón "atrás" del celular vuelve a la lista
  const [params, setParams] = useSearchParams();

  const foods = useMemo(
    () => getLocalizedFoods(lang).filter(food => food.appliesTo === 'both' || food.appliesTo === profile.type),
    [lang, profile.type]
  );
  const openFood = foods.find(food => food.id === params.get(FOOD_PARAM));

  const topRef = useRef<HTMLDivElement>(null);
  const openId = openFood?.id;
  useEffect(() => {
    if (openId) topRef.current?.scrollIntoView({ block: 'start' });
  }, [openId]);

  const levels: Array<{ id: Level; title: string; short: string }> = [
    { id: 'mortal', title: isEn ? 'Never give these' : 'Nunca se los des', short: isEn ? 'Lethal' : 'Mortales' },
    { id: 'danger', title: isEn ? 'Better to avoid' : 'Mejor evitarlos', short: isEn ? 'Avoid' : 'Evitar' },
    { id: 'superfood', title: isEn ? 'Safe to eat' : 'Sí puede comerlos', short: isEn ? 'Safe' : 'Seguros' }
  ];

  const needle = normalizeText(query.trim());
  const byLevel = foods.filter(food => filter === 'all' || levelOf(food, profile.allergies) === filter);
  const nameMatches = byLevel.filter(food => normalizeText(food.name).includes(needle));
  const textMatches = byLevel.filter(
    food => !nameMatches.includes(food) && normalizeText(`${food.why} ${food.symptoms}`).includes(needle)
  );
  const found = needle ? [...nameMatches, ...textMatches] : byLevel;

  const open = (id: string) => setParams({ [FOOD_PARAM]: id }, { preventScrollReset: true });
  const close = () => setParams({}, { replace: true });

  if (openFood) {
    return (
      <div ref={topRef} className="scroll-mt-20">
        <FoodVerdict food={openFood} profile={profile} petName={petName} isProfileEmpty={isProfileEmpty} canOpenSheet={isProOrTrial} onBack={close} />
      </div>
    );
  }

  const row = (food: ToxicFood) => {
    const style = LEVEL_STYLE[levelOf(food, profile.allergies)];
    return (
    <li key={food.id}>
      <button
        type="button"
        onClick={() => open(food.id)}
        className="flex w-full items-center gap-4 py-2.5 text-left cursor-pointer"
      >
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${style.tile}`}>
          <FoodPicture foodId={food.id} className="h-15 w-15" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{food.name}</span>
          <span className={`block text-sm break-words ${style.title}`}>{hasAllergy(food, profile.allergies) ? (isEn ? 'Allergy on record' : 'Alergia registrada') : food.dangerLevel}</span>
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
            className="w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-[#ffffff] dark:bg-[#161e19] py-3.5 pl-12 pr-12 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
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
            className={`min-h-10 rounded-full border px-3.5 text-sm font-semibold cursor-pointer transition-colors ${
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
            <ul className="lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-x-10">{found.map(row)}</ul>
          ) : (
            levels
              .map(level => ({ ...level, items: found.filter(food => levelOf(food, profile.allergies) === level.id) }))
              .filter(level => level.items.length > 0)
              .map(level => (
                <section key={level.id}>
                  <h2 className="font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100">{level.title}</h2>
                  <ul className="mt-2 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-x-10">{level.items.map(row)}</ul>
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
            className="mt-5 min-h-12 rounded-2xl bg-stone-900 dark:bg-stone-100 px-6 text-base font-bold text-white dark:text-stone-900 cursor-pointer"
          >
            {isEn ? 'See all foods' : 'Ver todos los alimentos'}
          </button>
        </div>
      )}
    </PageSheet>
  );
};

interface FoodVerdictProps {
  food: ToxicFood;
  profile: PetProfile;
  petName: string;
  isProfileEmpty: boolean;
  canOpenSheet: boolean;
  onBack: () => void;
}

const FoodVerdict: React.FC<FoodVerdictProps> = ({ food, profile, petName, isProfileEmpty, canOpenSheet, onBack }) => {
  const { lang, isEn } = useLanguage();
  const level = levelOf(food, profile.allergies);
  const allergic = hasAllergy(food, profile.allergies);
  const style = LEVEL_STYLE[level];
  const phrase = FOOD_PHRASES[food.id]?.[isEn ? 1 : 0] ?? food.name.toLowerCase();
  const verdict =
    level === 'mortal'
      ? (isEn ? `Don’t give ${petName} ${phrase}` : `No le des ${phrase} a ${petName}`)
      : level === 'danger'
        ? (isEn ? `Better not to give ${petName} ${phrase}` : `Mejor evita darle ${phrase} a ${petName}`)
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
    <article className="-mx-3 -mt-2 sm:-mx-5 sm:-mt-3 lg:mx-0 lg:mt-0 bg-[#ffffff] dark:bg-[#161e19] px-4 pt-2 pb-8 sm:px-8 lg:rounded-3xl lg:border lg:border-stone-900/10 lg:dark:border-white/10 lg:pt-4">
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
          <FoodPicture foodId={food.id} className="mx-auto h-44 w-44 lg:h-60 lg:w-60" />
          <h1 className={`mt-3 font-heading text-[1.75rem] sm:text-4xl font-extrabold leading-[1.1] text-balance break-words ${style.title}`}>{verdict}</h1>
          <p className="mt-2 text-base text-stone-800 dark:text-stone-200 text-balance">
            {allergic ? (isEn ? `Allergy on record: ${profile.allergies}` : `Alergia registrada: ${profile.allergies}`) : food.dangerLevel}
          </p>
        </header>

        <div className="mt-6 space-y-6 px-1 lg:mt-2">
          {level !== 'superfood' && (
            <section className={level === 'mortal' ? 'border-b border-stone-200 dark:border-stone-800 pb-6' : ''}>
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

          {level !== 'superfood' && !allergic && (
            <section>
              <h2 className={heading}>{isEn ? 'Symptoms' : 'Síntomas'}</h2>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {splitSymptoms(food.symptoms).map(symptom => (
                  <li key={symptom} className="rounded-xl border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm font-semibold text-stone-800 dark:text-stone-200">
                    {symptom}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {!allergic && <section>
            <h2 className={heading}>
              {level === 'superfood'
                ? (isEn ? 'Why it is good' : 'Por qué le hace bien')
                : (isEn ? 'Why it is dangerous' : 'Por qué hace daño')}
            </h2>
            <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{food.why}</p>
          </section>}

          {level === 'superfood' && (
            <section>
              <h2 className={heading}>{isEn ? 'Benefits' : 'Qué le aporta'}</h2>
              <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{food.symptoms}</p>
            </section>
          )}
        </div>
      </div>
    </article>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ChevronRight, Search } from 'lucide-react';
import { POPULAR_BREEDS } from '../data';
import type { BreedInfo, PetProfile, PetType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedBreed, getLocalizedFoodTier, getLocalizedSizeCategory } from '../i18n/breedsEn';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';
import { BTN_LINE, CARD, H2, INPUT, LIST, Segmented } from './salud/ui';

const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const PAGE = 10;

/** Figura de cada punto a vigilar, según el texto en español. Gana la primera que coincida. */
const WATCH: Array<[RegExp, string]> = [
  [/hernia|disco|lumbar|displasia|articula|coxofemoral|ligamento|luxacion patelar|caderas y rodillas|esqueletico/, 'radiografia'],
  [/sarro|dentales/, 'cepillo_dientes'],
  [/bolas de pelo|manto|subpelo/, 'cepillo'],
  [/sobrepeso|obesidad|engordar|sedentarismo|pocas calorias|longevidad|proteina muscular/, 'balanza'],
  [/urinario|urologico|renal|hiperlipidemia|hipoglucemia/, 'examen'],
  [/farmacologica/, 'pastillas'],
  [/calor/, 'agua'],
  [/dermat|cutanea|seborrea|alopecia|piel/, 'champu_medicado'],
  [/apetito|gastric|digestiv|gastrointestinal|intestinal|intolerancia|colorantes|paladar extremadamente|mandibula|aerofagia|estomago|pancreatitis/, 'plato_croquetas'],
  [/metabolismo|gasto|muscular/, 'correa']
];
const watchPicture = (text: string) => WATCH.find(([re]) => re.test(normalize(text)))?.[1] ?? 'estetoscopio';

/** Razas: primero la de la mascota; el resto se busca o se elige de la lista. */
export const BreedEncyclopedia: React.FC<{ profile: PetProfile }> = ({ profile }) => {
  const { lang, isEn } = useLanguage();
  const breeds = useMemo<BreedInfo[]>(() => POPULAR_BREEDS.map(b => getLocalizedBreed(b, lang) || b), [lang]);
  const ownBreed = breeds.find(b => b.id === profile.breedId);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [species, setSpecies] = useState<PetType>(profile.type);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    setSelectedId(null);
    setSpecies(profile.type);
  }, [profile.id, profile.type, profile.breedId]);

  const breed = breeds.find(b => b.id === selectedId) ?? ownBreed;
  const q = normalize(query.trim());
  const list = breeds.filter(b => b.type === species && b.id !== breed?.id && (!q || normalize(b.name).includes(q) || b.predispositions.some(p => normalize(p).includes(q))));

  const open = (id: string | null) => {
    setSelectedId(id);
    setSpecies(breeds.find(b => b.id === id)?.type ?? profile.type);
    window.scrollTo({ top: 0 });
  };

  return (
    <PageSheet
      title={breed ? breed.name : (isEn ? 'Breeds' : 'Razas')}
      subtitle={breed
        ? `${breed.id === ownBreed?.id ? (isEn ? `${profile.name}’s breed` : `La raza de ${profile.name}`) : (isEn ? 'Breed' : 'Raza')} · ${breed.typicalWeight} · ${getLocalizedSizeCategory(breed.sizeCategory, lang)}`
        : (isEn ? `Choose ${profile.name}’s breed in the pet ID, or look one up here` : `Elige la raza de ${profile.name} en su ficha, o busca una aquí`)}
      action={<FoodPicture foodId={species === 'cat' ? 'gato' : 'perro'} className="h-20 w-20 lg:h-28 lg:w-28" />}
    >
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {breed && (
          <div className="min-w-0 space-y-7">
            {ownBreed && breed.id !== ownBreed.id && (
              <button type="button" onClick={() => open(null)} className={BTN_LINE}>
                <ArrowLeft className="h-4 w-4" />
                {isEn ? `${profile.name}’s breed` : `Raza de ${profile.name}`}
              </button>
            )}

            <section>
              <h2 className={`${H2} flex items-center gap-2`}>
                <AlertTriangle className="h-5 w-5 shrink-0 text-[#c0281f] dark:text-[#ffb4ac] lg:h-6 lg:w-6" />
                {isEn ? 'What to watch' : 'Qué vigilar'}
              </h2>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-3 sm:gap-3">
                {breed.predispositions.map((item, i) => (
                  <li key={item} className={`${CARD} flex items-center gap-3 px-3 py-2.5 sm:flex-col sm:px-3 sm:py-4 sm:text-center`}>
                    <FoodPicture foodId={watchPicture(POPULAR_BREEDS.find(b => b.id === breed.id)?.predispositions[i] ?? item)} className="h-14 w-14 shrink-0 sm:h-20 sm:w-20" />
                    <span className="min-w-0 text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={H2}>{isEn ? 'Feeding' : 'Su comida'}</h2>
              <p className="mt-2 text-base leading-relaxed text-stone-800 dark:text-stone-200">{breed.nutritionFocus}</p>
              <ul className={`mt-3 ${LIST}`}>
                {breed.recommendedFoodTypes.map((tier, i) => (
                  <li key={tier.tier + i} className="flex items-start gap-3 py-3">
                    <FoodPicture foodId={tier.tier === 'Económico de Buena Calidad' ? 'bolsa_valor' : tier.tier === 'Veterinario Específico' ? 'estetoscopio' : 'bolsa_super'} className="h-14 w-14 shrink-0" />
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold leading-snug text-stone-900 dark:text-stone-100">{getLocalizedFoodTier(tier.tier, breed.id, i, lang)}</h3>
                      <p className="mt-0.5 text-sm font-semibold text-stone-800 dark:text-stone-200">{tier.brands.join(' · ')}</p>
                      <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{tier.why}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className={H2}>{isEn ? 'Day to day' : 'En el día a día'}</h2>
              <ul className={`mt-2 ${LIST}`}>
                {breed.breedTips.map(tip => (
                  <li key={tip} className="py-2.5 text-base leading-snug text-stone-800 dark:text-stone-200">{tip}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-stone-600 dark:text-stone-400">
                {isEn ? 'General guide. Your vet knows your pet’s case.' : 'Guía general. Tu veterinario conoce el caso de tu mascota.'}
              </p>
            </section>
          </div>
        )}

        <section className={`min-w-0 ${breed ? '' : 'lg:col-span-2'}`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className={H2}>{breed ? (isEn ? 'Other breeds' : 'Otras razas') : (isEn ? 'Look up a breed' : 'Buscar una raza')}</h2>
            {/* En el celular la figura de la cabecera queda fuera de la vista */}
            {breed && <FoodPicture foodId={species === 'cat' ? 'gato' : 'perro'} className="h-14 w-14 lg:hidden" />}
          </div>
          <div className="mt-3 space-y-3">
            <Segmented<PetType>
              value={species}
              onChange={t => { setSpecies(t); setShown(PAGE); }}
              label={isEn ? 'Species' : 'Especie'}
              options={[['dog', isEn ? 'Dogs' : 'Perros'], ['cat', isEn ? 'Cats' : 'Gatos']]}
            />
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
              <input
                type="search"
                value={query}
                onChange={e => { setQuery(e.target.value); setShown(PAGE); }}
                aria-label={isEn ? 'Search breed' : 'Buscar raza'}
                placeholder={isEn ? 'Search breed' : 'Buscar raza'}
                className={`${INPUT} pl-10!`}
              />
            </div>
          </div>
          {list.length === 0 ? (
            <p className="mt-4 text-base text-stone-700 dark:text-stone-300">{isEn ? 'No breed with that name.' : 'No hay ninguna raza con ese nombre.'}</p>
          ) : (
            <ul className={`mt-2 ${LIST}`}>
              {list.slice(0, shown).map(b => (
                <li key={b.id}>
                  <button type="button" onClick={() => open(b.id)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left cursor-pointer">
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{b.name}</span>
                      <span className="block text-sm text-stone-600 dark:text-stone-400">{b.typicalWeight} · {getLocalizedSizeCategory(b.sizeCategory, lang)}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-stone-500" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {list.length > shown && (
            <button type="button" onClick={() => setShown(n => n + PAGE)} className={`${BTN_LINE} mt-3 w-full`}>
              {isEn ? `Show more (${list.length - shown})` : `Ver más (${list.length - shown})`}
            </button>
          )}
        </section>
      </div>
    </PageSheet>
  );
};

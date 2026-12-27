import React, { useEffect, useMemo, useState } from 'react';
import { Check, CircleAlert, Search, X } from 'lucide-react';
import {
  CountryCode,
  PetFoodBrand,
  FoodTier,
  getCountriesByLang,
  getDefaultCountry,
  getCatalogByLang,
  getMixedDietKnowledge,
} from '../data/countryFoodCatalog';
import { calculatePetNutrition } from '../data';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPortion } from '../utils/units';
import { CountryFlag } from './CountryFlag';
import { PageSheet } from './PageSheet';
import { ProFeatureLock } from './ProFeatureLock';

interface Props {
  onOpenSubscriptionModal: () => void;
}

const heading = 'font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100';

export const CountryFoodAdvisor: React.FC<Props> = ({ onOpenSubscriptionModal }) => {
  const { activePet, isProOrTrial } = usePets();
  const { lang, isEn } = useLanguage();

  const availableCountries = useMemo(() => getCountriesByLang(lang), [lang]);
  const catalogForLang = useMemo(() => getCatalogByLang(lang), [lang]);
  const mixedDietKnowledge = useMemo(() => getMixedDietKnowledge(lang), [lang]);

  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(() => getDefaultCountry(lang));
  const [searchQuery, setSearchQuery] = useState('');
  const [view, setView] = useState<'brands' | 'mixing'>('brands');
  const [tierFilter, setTierFilter] = useState<FoodTier | 'all'>('all');

  // Cada idioma tiene su propia lista de países
  useEffect(() => {
    setSelectedCountry(getDefaultCountry(lang));
    setSearchQuery('');
  }, [lang]);

  const pet = activePet || DEMO_PET_PROFILE;

  const effectiveCountry: CountryCode = availableCountries.some((c) => c.code === selectedCountry)
    ? selectedCountry
    : getDefaultCountry(lang);

  const brandsHere = useMemo(
    () =>
      catalogForLang.filter(
        (brand) => (brand.appliesTo === 'both' || brand.appliesTo === pet.type) && brand.countries.includes(effectiveCountry)
      ),
    [catalogForLang, pet.type, effectiveCountry]
  );

  const query = searchQuery.trim().toLowerCase();
  const foundBrands = brandsHere.filter((brand) =>
    [brand.name, brand.proteinSource, brand.pros, brand.notes].some((text) => text.toLowerCase().includes(query))
  );

  if (!isProOrTrial) {
    return (
      <ProFeatureLock
        featureName={isEn ? 'Pet Food Brands by Region & Mixed Feeding Guide' : 'Marcas por País & Guía de Dieta Mixta'}
        description={
          isEn
            ? 'Access our curated pet food directory ranked by veterinary quality, budget, and country—plus a complete step-by-step mixed feeding and transition guide.'
            : 'Accede a nuestro catálogo de marcas clasificadas por calidad, presupuesto y país de origen, junto con la guía completa para transiciones alimentarias sin diarreas.'
        }
        benefits={
          isEn
            ? [
                'Curated dog & cat brands across the US, Canada, UK, Australia, and EU',
                'Clear quality tiers (Vet-Backed Super Premium, Holistic, Best Value, Budget)',
                'Step-by-step 7-day transition & kibble + fresh/BARF mixing schedule',
              ]
            : [
                'Análisis de marcas disponibles en Colombia, México, Argentina, Chile, Perú y España',
                'Clasificación por gama (Súper Premium, Calidad-Precio, Económicas Aceptables)',
                'Cronograma paso a paso para combinar croquetas y BARF de forma segura',
              ]
        }
        onOpenSubscriptionModal={onOpenSubscriptionModal}
      />
    );
  }

  const tiers: Array<{ id: FoodTier; title: string; short: string; description: string }> = [
    {
      id: 'top_recommended',
      title: isEn ? 'Top Vet-Recommended' : 'Súper premium',
      short: isEn ? 'Super premium' : 'Súper premium',
      description: isEn
        ? 'Science-backed clinical formulas with feeding trials and verified mineral balance.'
        : 'Fórmulas científicas con amplia disponibilidad clínica y balance de minerales verificado.',
    },
    {
      id: 'natural_premium',
      title: isEn ? 'Natural Premium & Holistic' : 'Natural premium',
      short: isEn ? 'Natural' : 'Natural',
      description: isEn
        ? 'Fresh or deboned whole meat as the first ingredient, crafted without low-grade fillers.'
        : 'Carne real deshidratada o fresca como primer ingrediente, sin subproductos ni granos genéricos.',
    },
    {
      id: 'excellent_value',
      title: isEn ? 'Best Value & Balanced' : 'Buena calidad por su precio',
      short: isEn ? 'Best value' : 'Calidad-precio',
      description: isEn
        ? 'Strong digestibility and reliable everyday nutrition at an accessible price point.'
        : 'Buena asimilación y digestibilidad a precios razonables para sostenimiento regular.',
    },
    {
      id: 'budget_friendly',
      title: isEn ? 'Budget-Friendly Everyday' : 'Económicas aceptables',
      short: isEn ? 'Budget' : 'Económicas',
      description: isEn
        ? 'Accessible grocery-store options. We recommend upgrading bowls with unsalted bone broth or a cooked egg.'
        : 'Opciones de bajo costo comercial. Recomendamos complementar con caldo de huesos o huevo.',
    },
    {
      id: 'emergency_only',
      title: isEn ? 'Emergency Only' : 'Solo para emergencias',
      short: isEn ? 'Emergency' : 'Emergencia',
      description: isEn
        ? 'Short-term backup options only. Avoid relying on these as a permanent daily diet.'
        : 'Marcas genéricas de emergencia. Evitar su uso continuo como alimento único.',
    },
  ];
  const tiersHere = tiers.filter((tier) => brandsHere.some((brand) => brand.tier === tier.id));
  const activeTier = tiersHere.some((tier) => tier.id === tierFilter) ? tierFilter : 'all';
  const groups = tiersHere
    .filter((tier) => activeTier === 'all' || tier.id === activeTier)
    .map((tier) => ({ ...tier, brands: foundBrands.filter((brand) => brand.tier === tier.id) }))
    .filter((group) => group.brands.length > 0);

  // La misma ración de croquetas que muestra "Porciones"
  const dailyGrams = calculatePetNutrition(pet).kibbleDailyGrams;
  const phases = [
    { days: isEn ? 'Days 1 and 2' : 'Días 1 y 2', pct: 25 },
    { days: isEn ? 'Days 3 and 4' : 'Días 3 y 4', pct: 50 },
    { days: isEn ? 'Days 5 and 6' : 'Días 5 y 6', pct: 75 },
    { days: isEn ? 'Day 7 onward' : 'Día 7 en adelante', pct: 100 },
  ];

  const pill = (active: boolean) =>
    `min-h-10 rounded-full border px-3.5 text-sm font-semibold cursor-pointer transition-colors ${
      active
        ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
        : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-500'
    }`;

  return (
    <PageSheet
      title={isEn ? `Food brands for ${pet.name}` : `Marcas de comida para ${pet.name}`}
      band={
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 p-1 lg:max-w-md" role="group" aria-label={isEn ? 'Sections' : 'Secciones'}>
          {([
            ['brands', isEn ? 'Brands' : 'Marcas'],
            ['mixing', isEn ? 'Mixing and switching' : 'Mezclar y cambiar'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`min-h-11 rounded-xl px-2 text-sm font-bold leading-tight cursor-pointer transition-colors ${
                view === id
                  ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-2xs'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      {view === 'brands' ? (
        <>
          <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-3 lg:space-y-0">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-600 dark:text-stone-400" />
              <input
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={isEn ? 'Search a brand' : 'Buscar una marca'}
                placeholder={isEn ? 'Search a brand or protein' : 'Busca una marca o proteína'}
                className="w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-[#ffffff] dark:bg-[#161e19] py-3.5 pl-12 pr-12 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={isEn ? 'Clear search' : 'Borrar búsqueda'}
                  className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-stone-700 dark:text-stone-300 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            <label className="relative block">
              <span className="sr-only">{isEn ? 'Your country' : 'Tu país'}</span>
              <CountryFlag code={effectiveCountry} className="pointer-events-none absolute left-4 top-1/2 h-4 w-6 -translate-y-1/2" />
              <select
                value={effectiveCountry}
                onChange={(e) => setSelectedCountry(e.target.value as CountryCode)}
                className="w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-[#ffffff] dark:bg-[#161e19] py-3.5 pl-13 pr-4 text-base font-semibold text-stone-900 dark:text-stone-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
              >
                {availableCountries.map((country) => (
                  <option key={country.code} value={country.code}>{country.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={isEn ? 'Filter by type' : 'Filtrar por tipo'}>
            <button type="button" aria-pressed={activeTier === 'all'} onClick={() => setTierFilter('all')} className={pill(activeTier === 'all')}>
              {isEn ? 'All' : 'Todas'}
            </button>
            {tiersHere.map((tier) => (
              <button key={tier.id} type="button" aria-pressed={activeTier === tier.id} onClick={() => setTierFilter(tier.id)} className={pill(activeTier === tier.id)}>
                {tier.short}
              </button>
            ))}
          </div>

          {groups.length > 0 ? (
            <div className="mt-7 space-y-9">
              {groups.map((group) => (
                <section key={group.id}>
                  <h2 className={heading}>{group.title}</h2>
                  <p className="mt-0.5 max-w-3xl text-sm text-stone-600 dark:text-stone-400">{group.description}</p>
                  <ul className="mt-3 divide-y divide-stone-200 dark:divide-stone-800 border-t border-stone-200 dark:border-stone-800 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-4 lg:divide-y-0 lg:border-0">
                    {group.brands.map((brand) => (
                      <BrandItem key={brand.id} brand={brand} isEn={isEn} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <h2 className={heading}>{isEn ? 'No brands matched your search' : 'No encontramos marcas con ese criterio'}</h2>
              <p className="mx-auto mt-1.5 max-w-md text-base text-stone-700 dark:text-stone-300">
                {isEn ? 'Try another name or protein, or choose another country.' : 'Prueba con otro nombre o proteína, o elige otro país.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setTierFilter('all');
                }}
                className="mt-5 min-h-12 rounded-2xl bg-stone-900 dark:bg-stone-100 px-6 text-base font-bold text-white dark:text-stone-900 cursor-pointer"
              >
                {isEn ? 'See all brands' : 'Ver todas las marcas'}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className={heading}>{isEn ? 'Switch foods in 7 days' : 'Cambiar de comida en 7 días'}</h2>
            <p className="mt-0.5 max-w-3xl text-base text-stone-700 dark:text-stone-300">
              {isEn
                ? `Amounts for ${pet.name} when switching kibble (${formatPortion(dailyGrams, lang)} per day).`
                : `Cantidades para ${pet.name} al cambiar de croquetas (${formatPortion(dailyGrams, lang)} al día).`}
            </p>
            <ol className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {phases.map(({ days, pct }) => {
                const fresh = Math.round((dailyGrams * pct) / 100);
                return (
                  <li key={pct} className="rounded-2xl border border-stone-200 dark:border-stone-800 p-4">
                    <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{days}</h3>
                    <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full bg-[#d9c6a5] dark:bg-stone-700" aria-hidden="true">
                      <div className="bg-stone-900 dark:bg-stone-100" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-3 text-base text-stone-800 dark:text-stone-200">
                      <strong className="tabular-nums">{formatPortion(fresh, lang)}</strong> {isEn ? 'of the new food' : 'de la nueva'} ({pct}%)
                    </p>
                    {pct < 100 && (
                      <p className="text-base text-stone-600 dark:text-stone-400">
                        <span className="tabular-nums">{formatPortion(dailyGrams - fresh, lang)}</span> {isEn ? 'of the current food' : 'de la actual'}
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-stone-800 dark:text-stone-200">
              {isEn
                ? 'If you notice soft stools at any stage, do not move to the next ratio—hold the current proportion for 2 extra days until stools firm up.'
                : 'Si notas heces blandas en cualquier fase, no avances a la siguiente: mantén esa misma proporción durante 2 días adicionales hasta que las deposiciones se normalicen.'}
            </p>
          </section>

          <section>
            <h2 className={heading}>{isEn ? 'What can you mix?' : '¿Qué se puede mezclar?'}</h2>
            <ul className="mt-3 grid gap-3 lg:grid-cols-2">
              {mixedDietKnowledge.safeMixtures.map((mix) => {
                const safe = mix.safetyLevel === 'safe';
                const label = safe
                  ? (isEn ? 'You can' : 'Sí se puede')
                  : mix.safetyLevel === 'caution'
                    ? (isEn ? 'With caution' : 'Con precaución')
                    : (isEn ? 'Avoid it' : 'Evítalo');
                const tone = safe
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : mix.safetyLevel === 'caution'
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-[#9f1f18] dark:text-[#ffb4ab]';
                const Icon = safe ? Check : mix.safetyLevel === 'caution' ? CircleAlert : X;
                return (
                  <li
                    key={mix.type}
                    className={`rounded-2xl p-4 ${
                      mix.safetyLevel === 'forbidden' ? 'bg-[#fde8e6] dark:bg-[#3d1916] lg:col-span-2 lg:order-first' : 'border border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <p className={`flex items-center gap-1.5 text-sm font-extrabold ${tone}`}>
                      <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={3} />
                      {label}
                    </p>
                    <h3 className="mt-1 text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{mix.type}</h3>
                    <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{mix.howTo}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">{mix.details}</p>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className={heading}>{isEn ? 'Four rules for mixing' : 'Cuatro reglas para mezclar'}</h2>
            <ol className="mt-4 grid gap-6 lg:grid-cols-2 lg:gap-x-10">
              {mixedDietKnowledge.goldenRules.map((item, idx) => (
                <li key={item.rule} className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-base font-extrabold text-white dark:text-stone-900">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100">
                      {item.rule.replace(/^(REGLA|RULE)\s*#\d+:\s*/i, '')}
                    </h3>
                    <p className="mt-1 text-base leading-relaxed text-stone-700 dark:text-stone-300">{item.explanation}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </PageSheet>
  );
};

const BrandItem: React.FC<{ brand: PetFoodBrand; isEn: boolean }> = ({ brand, isEn }) => (
  <li className="py-4 lg:rounded-2xl lg:border lg:border-stone-200 lg:dark:border-stone-800 lg:p-5">
    <h3 className="text-lg font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{brand.name}</h3>
    <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{brand.pros}</p>
    <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
      <strong className="font-bold text-stone-800 dark:text-stone-200">{isEn ? 'Protein: ' : 'Proteína: '}</strong>
      {brand.proteinSource}
    </p>
    <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
      <strong className="font-bold text-stone-800 dark:text-stone-200">{isEn ? 'With fresh food: ' : 'Con comida natural: '}</strong>
      {brand.mixGuidelines}
    </p>
  </li>
);

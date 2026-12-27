import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, Plus, Search, ShieldAlert, X } from 'lucide-react';
import {
  CountryCode,
  FoodTier,
  PetFoodBrand,
  getCatalogByLang,
  getCountriesByLang,
  getDefaultCountry
} from '../data/countryFoodCatalog';
import { useLanguage } from '../context/LanguageContext';
import type { PetProfile } from '../types';
import { ProteinId, allergyRisk, normalizeText, proteinsOf } from '../utils/brandProteins';
import { CountryFlag } from './CountryFlag';
import { FoodPicture } from './FoodPicture';

const BRAND_PARAM = 'marca';
const COMPARE_PARAM = 'comparar';

const heading = 'font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100';

const TIER_LOOK: Record<FoodTier, { bag: string; tile: string }> = {
  top_recommended: { bag: 'bolsa_super', tile: 'bg-[#e9ebee] dark:bg-[#262b31]' },
  natural_premium: { bag: 'bolsa_natural', tile: 'bg-[#f7e6df] dark:bg-[#38241d]' },
  excellent_value: { bag: 'bolsa_valor', tile: 'bg-[#fbecd3] dark:bg-[#362a16]' },
  budget_friendly: { bag: 'bolsa_economica', tile: 'bg-[#eceae5] dark:bg-[#2a2925]' },
  emergency_only: { bag: 'bolsa_economica', tile: 'bg-[#eceae5] dark:bg-[#2a2925]' }
};

const PROTEIN_IMAGE: Record<ProteinId, string> = {
  poultry: 'prot_pollo',
  lamb: 'prot_cordero',
  fish: 'pescado_salmon',
  red: 'prot_res',
  egg: 'huevo_cocido'
};

const getTiers = (isEn: boolean): Array<{ id: FoodTier; title: string; short: string; description: string }> => [
  {
    id: 'budget_friendly',
    title: isEn ? 'Budget-friendly everyday' : 'Económicas aceptables',
    short: isEn ? 'Budget' : 'Económicas',
    description: isEn
      ? 'Easy to find in stores. They improve with unsalted bone broth or a cooked egg.'
      : 'Fáciles de conseguir. Mejoran si las complementas con caldo de huesos o huevo.'
  },
  {
    id: 'excellent_value',
    title: isEn ? 'Good quality for the price' : 'Buena calidad por su precio',
    short: isEn ? 'Best value' : 'Calidad-precio',
    description: isEn ? 'Good digestibility at a reasonable price.' : 'Buena digestibilidad a un precio razonable.'
  },
  {
    id: 'natural_premium',
    title: isEn ? 'Natural premium' : 'Natural premium',
    short: isEn ? 'Natural premium' : 'Natural premium',
    description: isEn
      ? 'Fresh or dehydrated real meat as the first ingredient.'
      : 'Carne real, fresca o deshidratada, como primer ingrediente.'
  },
  {
    id: 'top_recommended',
    title: isEn ? 'Super premium' : 'Súper premium',
    short: isEn ? 'Super premium' : 'Súper premium',
    description: isEn
      ? 'Science-backed formulas with verified mineral balance.'
      : 'Fórmulas científicas con balance de minerales verificado.'
  },
  {
    id: 'emergency_only',
    title: isEn ? 'Emergency only' : 'Solo para emergencias',
    short: isEn ? 'Emergency' : 'Emergencia',
    description: isEn ? 'Not for daily feeding.' : 'No son para darlas todos los días.'
  }
];

/** "Purina Pro Plan (OptiHealth / LiveClear)" → nombre corto y línea. */
const splitName = (name: string): { short: string; line: string } => {
  const match = name.match(/^(.*?)\s*\((.*)\)\s*$/);
  return match ? { short: match[1], line: match[2] } : { short: name, line: '' };
};

/** Bolsa genérica con el nombre escrito: no usa logos ni empaques reales. */
const BrandBag: React.FC<{ brand: PetFoodBrand; className?: string }> = ({ brand, className = '' }) => {
  const { short } = splitName(brand.name);
  const longest = Math.max(...short.split(/\s+/).map(word => word.length));
  const size = short.length > 24 || longest > 11 ? 'text-[5.4cqw]' : short.length > 13 || longest > 8 ? 'text-[6.8cqw]' : 'text-[8.4cqw]';
  return (
    <span className={`relative block shrink-0 @container ${className}`} aria-hidden="true">
      <FoodPicture foodId={TIER_LOOK[brand.tier].bag} className="h-full w-full" />
      <span className="absolute inset-x-[27%] top-[32%] flex h-[36%] items-center justify-center rounded-[3cqw] bg-[#fbf7ee] px-[2cqw] text-center">
        <span className={`font-heading font-extrabold leading-[1.08] text-[#1c1917] ${size}`}>{short}</span>
      </span>
    </span>
  );
};

interface FoodBrandsProps {
  pet: PetProfile;
  petName: string;
}

export const FoodBrands: React.FC<FoodBrandsProps> = ({ pet, petName }) => {
  const { lang, isEn } = useLanguage();
  const countries = useMemo(() => getCountriesByLang(lang), [lang]);
  const [chosenCountry, setCountry] = useState<CountryCode>(() => getDefaultCountry(lang));
  const country = countries.some(c => c.code === chosenCountry) ? chosenCountry : getDefaultCountry(lang);
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<FoodTier | null>(null);
  const [protein, setProtein] = useState<ProteinId | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  // Marca abierta y comparación van en la dirección: "atrás" vuelve a la lista
  const [params, setParams] = useSearchParams();

  const brands = useMemo(
    () => getCatalogByLang(lang).filter(b => (b.appliesTo === 'both' || b.appliesTo === pet.type) && b.countries.includes(country)),
    [lang, pet.type, country]
  );
  const byId = (id: string | null) => brands.find(b => b.id === id);
  const opened = byId(params.get(BRAND_PARAM));
  const compared = (params.get(COMPARE_PARAM) ?? '').split(',').map(byId).filter((b): b is PetFoodBrand => Boolean(b));
  const comparing = compared.length === 2 && compared[0].id !== compared[1].id;
  const pickedBrands = picked.map(byId).filter((b): b is PetFoodBrand => Boolean(b));

  // Al abrir una ficha se sube al inicio; al volver, a la marca que se estaba mirando
  const topRef = useRef<HTMLDivElement>(null);
  const lastSeen = useRef<string | null>(null);
  const view = opened ? opened.id : comparing ? 'compare' : '';
  useEffect(() => {
    if (view) {
      topRef.current?.scrollIntoView({ block: 'start' });
    } else if (lastSeen.current) {
      document.getElementById(`brand-${lastSeen.current}`)?.scrollIntoView({ block: 'center' });
      lastSeen.current = null;
    }
  }, [view]);

  const open = (id: string) => {
    lastSeen.current = id;
    setParams({ [BRAND_PARAM]: id }, { preventScrollReset: true });
  };
  const backToList = () => setParams({}, { replace: true, preventScrollReset: true });
  const togglePick = (id: string) =>
    setPicked(() => {
      const current = pickedBrands.map(b => b.id);
      return current.includes(id) ? current.filter(x => x !== id) : [...current.slice(0, 1), id];
    });
  const compare = () => {
    lastSeen.current = pickedBrands[0].id;
    setParams({ [COMPARE_PARAM]: pickedBrands.map(b => b.id).join(',') }, { preventScrollReset: true });
  };

  const proteinName: Record<ProteinId, string> = {
    poultry: isEn ? 'Poultry' : 'Pollo y aves',
    lamb: isEn ? 'Lamb' : 'Cordero',
    fish: isEn ? 'Fish' : 'Pescado',
    red: isEn ? 'Red meat' : 'Carnes rojas',
    egg: isEn ? 'Egg' : 'Huevo'
  };
  const allergies = pet.allergies?.trim() ?? '';
  const allTiers = getTiers(isEn);
  const tiersHere = allTiers.filter(t => brands.some(b => b.tier === t.id));
  const activeTier = tiersHere.some(t => t.id === tier) ? tier : null;
  const proteinsHere = (Object.keys(PROTEIN_IMAGE) as ProteinId[]).filter(id => brands.some(b => proteinsOf(b.proteinSource).includes(id)));
  const activeProtein = protein && proteinsHere.includes(protein) ? protein : null;
  const tierTitle = (id: FoodTier) => allTiers.find(t => t.id === id)?.title ?? '';

  const needle = normalizeText(query.trim());
  const found = brands.filter(
    b =>
      (!activeTier || b.tier === activeTier) &&
      (!activeProtein || proteinsOf(b.proteinSource).includes(activeProtein)) &&
      normalizeText(`${b.name} ${b.proteinSource} ${b.pros} ${b.notes}`).includes(needle)
  );
  const groups = [...tiersHere].reverse().map(t => ({ ...t, items: found.filter(b => b.tier === t.id) })).filter(g => g.items.length > 0);

  const allergyNote = (brand: PetFoodBrand) => {
    const risk = allergyRisk(brand.proteinSource, allergies);
    if (!risk) return null;
    return (
      <span className="flex items-start gap-1.5 text-sm font-bold leading-snug text-[#9b1c15] dark:text-[#ffb4ac]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          {risk === 'mentions'
            ? (isEn ? `Allergy on record: ${allergies}` : `Alergia registrada: ${allergies}`)
            : (isEn ? 'Doesn’t say which meats it has' : 'No detalla qué carnes lleva')}
        </span>
      </span>
    );
  };

  const proteinList = (brand: PetFoodBrand, big = false) => {
    const ids = proteinsOf(brand.proteinSource);
    if (ids.length === 0) return <p className={`leading-snug text-stone-700 dark:text-stone-300 ${big ? 'text-base' : 'text-sm'}`}>{brand.proteinSource}</p>;
    return (
      <ul className={`flex flex-wrap ${big ? 'gap-x-4 gap-y-2' : 'gap-x-2.5 gap-y-1'}`}>
        {ids.map(id => (
          <li key={id} className={`flex items-center gap-1 font-semibold text-stone-800 dark:text-stone-200 ${big ? 'text-base' : 'text-sm'}`}>
            <FoodPicture foodId={PROTEIN_IMAGE[id]} className={big ? 'h-11 w-11' : 'h-7 w-7'} />
            {proteinName[id]}
          </li>
        ))}
      </ul>
    );
  };

  const proteinIcons = (brand: PetFoodBrand) =>
    proteinsOf(brand.proteinSource).map(id => (
      <span key={id} title={proteinName[id]} className="shrink-0">
        <FoodPicture foodId={PROTEIN_IMAGE[id]} className="h-7.5 w-7.5 sm:h-8 sm:w-8" />
        <span className="sr-only">{proteinName[id]}</span>
      </span>
    ));

  const backButton = (
    <button type="button" onClick={backToList} className="inline-flex min-h-12 items-center gap-2 pr-4 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer">
      <ArrowLeft className="h-5 w-5" />
      <span>{isEn ? 'All brands' : 'Todas las marcas'}</span>
    </button>
  );

  if (opened) {
    const { short, line } = splitName(opened.name);
    const isPicked = picked.includes(opened.id);
    return (
      <div ref={topRef} className="-mt-3 scroll-mt-20">
        {backButton}
        <div className="mt-1 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-10">
          <header className={`rounded-[2rem] px-5 pt-4 pb-6 text-center ${TIER_LOOK[opened.tier].tile}`}>
            <BrandBag brand={opened} className="mx-auto h-56 w-56 lg:h-72 lg:w-72" />
            <h2 className="mt-1 font-heading text-[1.75rem] font-extrabold leading-[1.1] text-balance break-words text-stone-900 dark:text-stone-100">{short}</h2>
            {line && <p className="mt-1 text-base text-stone-800 dark:text-stone-200">{line}</p>}
            <p className="mt-1 text-sm font-semibold text-stone-700 dark:text-stone-300">{tierTitle(opened.tier)}</p>
          </header>
          <div className="mt-6 space-y-6 lg:mt-1">
            {allergyNote(opened) && (
              <div className="rounded-2xl bg-[#fdeae8] dark:bg-[#3a1a18] px-4 py-3.5">
                {allergyNote(opened)}
                <p className="mt-1 text-sm text-stone-800 dark:text-stone-200">
                  {isEn ? 'Check the full label and ask your veterinarian before giving it.' : 'Revisa la etiqueta completa y pregúntale a tu veterinario antes de dársela.'}
                </p>
              </div>
            )}
            <section>
              <h3 className={heading}>{isEn ? 'What stands out' : 'Lo mejor'}</h3>
              <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{opened.pros}</p>
              <p className="mt-1.5 text-base leading-relaxed text-stone-700 dark:text-stone-300">{opened.notes}</p>
            </section>
            <section>
              <h3 className={heading}>{isEn ? 'Protein' : 'Proteína'}</h3>
              <div className="mt-2">{proteinList(opened, true)}</div>
              {proteinsOf(opened.proteinSource).length > 0 && (
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">{opened.proteinSource}.</p>
              )}
            </section>
            <section>
              <h3 className={heading}>{isEn ? 'With natural food' : 'Con comida natural'}</h3>
              <p className="mt-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{opened.mixGuidelines}</p>
            </section>
            <button
              type="button"
              onClick={() => {
                if (!isPicked) togglePick(opened.id);
                backToList();
              }}
              className="min-h-14 w-full rounded-2xl bg-stone-900 dark:bg-stone-100 px-5 text-base font-bold text-white dark:text-stone-900 cursor-pointer hover:bg-stone-800 dark:hover:bg-white"
            >
              {isEn ? 'Compare with another brand' : 'Comparar con otra marca'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (comparing) {
    const rows: Array<{ title: string; cell: (brand: PetFoodBrand) => React.ReactNode }> = [
      { title: isEn ? 'Type' : 'Tipo', cell: b => tierTitle(b.tier) },
      { title: isEn ? 'Protein' : 'Proteína', cell: b => proteinList(b) },
      { title: isEn ? 'What stands out' : 'Lo mejor', cell: b => b.pros },
      { title: isEn ? 'Good to know' : 'Para tener en cuenta', cell: b => b.notes },
      { title: isEn ? 'With natural food' : 'Con comida natural', cell: b => b.mixGuidelines }
    ];
    return (
      <div ref={topRef} className="-mt-3 scroll-mt-20">
        {backButton}
        <div className="mx-auto max-w-4xl">
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            {compared.map(brand => (
              <div key={brand.id} className={`flex flex-col items-center rounded-3xl px-2 pt-2 pb-4 text-center ${TIER_LOOK[brand.tier].tile}`}>
                <BrandBag brand={brand} className="h-36 w-36 sm:h-52 sm:w-52" />
                <h2 className="font-heading text-lg sm:text-2xl font-extrabold leading-tight break-words text-stone-900 dark:text-stone-100">{splitName(brand.name).short}</h2>
              </div>
            ))}
          </div>
          {compared.some(b => allergyRisk(b.proteinSource, allergies)) && (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-6">
              {compared.map(brand => (
                <div key={brand.id} className={allergyNote(brand) ? 'rounded-2xl bg-[#fdeae8] dark:bg-[#3a1a18] p-3' : ''}>{allergyNote(brand)}</div>
              ))}
            </div>
          )}
          {rows.map(({ title, cell }) => (
            <section key={title} className="mt-5 border-t border-stone-200 dark:border-stone-800 pt-4">
              <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{title}</h3>
              <div className="mt-1.5 grid grid-cols-2 gap-3 sm:gap-6">
                {compared.map(brand => (
                  <div key={brand.id} className="min-w-0 text-[0.9375rem] sm:text-base leading-relaxed text-stone-800 dark:text-stone-200 break-words">{cell(brand)}</div>
                ))}
              </div>
            </section>
          ))}
          <button
            type="button"
            onClick={() => {
              setPicked([]);
              backToList();
            }}
            className="mt-7 min-h-14 w-full rounded-2xl bg-stone-900 dark:bg-stone-100 px-5 text-base font-bold text-white dark:text-stone-900 cursor-pointer hover:bg-stone-800 dark:hover:bg-white"
          >
            {isEn ? 'Compare other brands' : 'Comparar otras marcas'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={pickedBrands.length > 0 ? 'pb-24' : ''}>
      <div className="flex gap-2 lg:gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-600 dark:text-stone-400" />
          <input
            type="text"
            inputMode="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            aria-label={isEn ? 'Search a brand' : 'Buscar una marca'}
            placeholder={isEn ? 'Search a brand' : 'Busca una marca'}
            className="h-14 w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-[#ffffff] dark:bg-[#161e19] pl-12 pr-11 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={isEn ? 'Clear search' : 'Borrar búsqueda'}
              className="absolute right-0.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-stone-700 dark:text-stone-300 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <label className="relative block w-23 shrink-0 sm:w-56">
          <span className="sr-only">{isEn ? 'Your country' : 'Tu país'}</span>
          <CountryFlag code={country} className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-7 -translate-y-1/2" />
          <select
            value={country}
            onChange={e => setCountry(e.target.value as CountryCode)}
            className="h-14 w-full rounded-2xl border border-stone-400 dark:border-stone-600 bg-[#ffffff] dark:bg-[#161e19] appearance-none pl-13 pr-9 text-base font-semibold max-sm:text-transparent dark:max-sm:text-transparent text-stone-900 dark:text-stone-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100"
          >
            {countries.map(c => (
              <option key={c.code} value={c.code} className="text-stone-900 dark:text-stone-100 dark:bg-stone-900">{c.name}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-700 dark:text-stone-300 max-sm:right-2" />
        </label>
      </div>

      <div className="mt-4 grid auto-cols-fr grid-flow-col gap-2 lg:gap-4" role="group" aria-label={isEn ? 'Type of food' : 'Tipo de comida'}>
        {tiersHere.map(t => {
          const active = activeTier === t.id;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => setTier(active ? null : t.id)}
              className={`flex min-w-0 flex-col items-center rounded-2xl px-1 pt-2 pb-2.5 text-center cursor-pointer transition-shadow lg:flex-row lg:gap-2 lg:px-3 lg:py-1.5 lg:text-left ${TIER_LOOK[t.id].tile} ${
                active ? 'ring-2 ring-stone-900 dark:ring-stone-100' : 'hover:ring-1 hover:ring-stone-400'
              }`}
            >
              <FoodPicture foodId={TIER_LOOK[t.id].bag} className="h-16 w-16 lg:h-20 lg:w-20" />
              <span className="mt-1 min-w-0">
                <span className="block font-heading text-[0.8125rem] font-extrabold leading-[1.15] text-stone-900 dark:text-stone-100 sm:text-base">{t.short}</span>
                <span className="block text-xs text-stone-700 dark:text-stone-300 sm:text-sm">{brands.filter(b => b.tier === t.id).length} {isEn ? 'brands' : 'marcas'}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="-mx-5 mt-3.5 flex gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label={isEn ? 'Protein' : 'Proteína'}>
        {proteinsHere.map(id => {
          const active = activeProtein === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setProtein(active ? null : id)}
              className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border py-1 pl-2.5 pr-4 text-sm font-semibold cursor-pointer ${
                active
                  ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                  : 'border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-stone-500'
              }`}
            >
              <FoodPicture foodId={PROTEIN_IMAGE[id]} className="h-8 w-8" />
              {proteinName[id]}
            </button>
          );
        })}
      </div>

      {allergies && brands.some(b => allergyRisk(b.proteinSource, allergies)) && (
        <p className="mt-4 rounded-2xl bg-[#fdeae8] dark:bg-[#3a1a18] px-4 py-3 text-sm leading-relaxed text-stone-900 dark:text-stone-100">
          {isEn
            ? <><strong>{petName} has an allergy on record: {allergies}.</strong> We flag the brands that mention it, but each formula is different: always read the full label.</>
            : <><strong>{petName} tiene una alergia registrada: {allergies}.</strong> Señalamos las marcas que la mencionan, pero cada fórmula es distinta: lee siempre la etiqueta completa.</>}
        </p>
      )}

      {groups.length > 0 ? (
        <div className="mt-6 space-y-8">
          {groups.map(group => (
            <section key={group.id}>
              <h2 className={heading}>{group.title}</h2>
              <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">{group.description}</p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4 xl:grid-cols-4">
                {group.items.map(brand => {
                  const isPicked = pickedBrands.some(b => b.id === brand.id);
                  const { short } = splitName(brand.name);
                  return (
                    <li
                      key={brand.id}
                      id={`brand-${brand.id}`}
                      className={`relative flex flex-col overflow-hidden rounded-3xl border ${
                        isPicked ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100' : 'border-stone-200 dark:border-stone-800 sm:hover:border-stone-400'
                      }`}
                    >
                      <button type="button" onClick={() => open(brand.id)} className="flex flex-1 text-left cursor-pointer sm:flex-col">
                        <span className={`flex w-32 shrink-0 flex-col items-center justify-center gap-1 pb-2 sm:h-48 sm:w-full sm:pb-0 ${TIER_LOOK[brand.tier].tile}`}>
                          <BrandBag brand={brand} className="h-34 w-34 sm:h-46 sm:w-46" />
                          <span className="flex justify-center sm:hidden">{proteinIcons(brand)}</span>
                        </span>
                        <span className="block min-w-0 flex-1 space-y-1.5 px-3.5 pt-3.5 pb-16 sm:px-4">
                          <span className="block font-heading text-lg font-extrabold leading-tight break-words text-stone-900 dark:text-stone-100">{short}</span>
                          <span className="block text-[0.9375rem] leading-snug text-stone-700 dark:text-stone-300">{brand.pros}</span>
                          {allergyNote(brand)}
                          <span className="hidden sm:flex">{proteinIcons(brand)}</span>
                        </span>
                      </button>
                      <div className="pointer-events-none absolute bottom-2 left-[calc(8rem+0.875rem)] right-2.5 flex sm:left-2.5">
                        <button
                          type="button"
                          aria-pressed={isPicked}
                          aria-label={isEn ? `Compare ${short}` : `Comparar ${short}`}
                          onClick={() => togglePick(brand.id)}
                          className={`pointer-events-auto flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold cursor-pointer ${
                            isPicked
                              ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                              : 'bg-[#f4efe6] dark:bg-stone-800 text-stone-900 dark:text-stone-100 hover:bg-[#e6dfd2] dark:hover:bg-stone-700'
                          }`}
                        >
                          {isPicked ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          {isEn ? 'Compare' : 'Comparar'}
                        </button>
                      </div>
                    </li>
                  );
                })}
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
              setQuery('');
              setTier(null);
              setProtein(null);
            }}
            className="mt-5 min-h-12 rounded-2xl bg-stone-900 dark:bg-stone-100 px-6 text-base font-bold text-white dark:text-stone-900 cursor-pointer"
          >
            {isEn ? 'See all brands' : 'Ver todas las marcas'}
          </button>
        </div>
      )}

      {pickedBrands.length > 0 && (
        <div
          data-compare-tray
          role="region"
          aria-label={isEn ? 'Compare brands' : 'Comparar marcas'}
          className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-xl items-center gap-2 rounded-3xl border border-stone-900/10 dark:border-white/15 bg-[#ffffff] dark:bg-[#1c241f] p-2 shadow-[0_12px_32px_-8px_rgba(28,25,23,0.35)] lg:bottom-5 no-print"
        >
          {[0, 1].map(slot => {
            const brand = pickedBrands[slot];
            return brand ? (
              <button
                key={brand.id}
                type="button"
                onClick={() => togglePick(brand.id)}
                aria-label={isEn ? `Remove ${splitName(brand.name).short}` : `Quitar ${splitName(brand.name).short}`}
                className={`relative rounded-2xl cursor-pointer ${TIER_LOOK[brand.tier].tile}`}
              >
                <BrandBag brand={brand} className="h-14 w-14" />
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900"><X className="h-3 w-3" strokeWidth={3} /></span>
              </button>
            ) : (
              <span key="empty" className="h-14 w-14 rounded-2xl border-2 border-dashed border-stone-300 dark:border-stone-600" aria-hidden="true" />
            );
          })}
          {pickedBrands.length === 2 ? (
            <button type="button" onClick={compare} className="min-h-14 flex-1 rounded-2xl bg-stone-900 dark:bg-stone-100 px-4 text-base font-bold text-white dark:text-stone-900 cursor-pointer">
              {isEn ? 'See comparison' : 'Ver comparación'}
            </button>
          ) : (
            <p className="flex-1 px-2 text-sm font-semibold leading-snug text-stone-800 dark:text-stone-200" aria-live="polite">
              {isEn ? 'Now choose another brand' : 'Ahora elige otra marca'}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

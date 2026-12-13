import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ShieldAlert,
  Utensils,
  Lightbulb,
  Star,
  ChevronRight,
  Info,
  BookOpen
} from 'lucide-react';
import { POPULAR_BREEDS } from '../data';
import { BreedInfo } from '../types';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import {
  getLocalizedBreed,
  getLocalizedSizeCategory,
  getLocalizedFoodTier,
} from '../i18n/breedsEn';

const normalizeText = (text: string = '') =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const BreedEncyclopedia: React.FC = () => {
  const { activePet } = usePets();
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const petName = activePet?.name || (isEn ? 'Your Pet' : 'Tu Mascota');

  // Localizar catálogo completo de razas según idioma activo
  const localizedBreeds: BreedInfo[] = useMemo(() => {
    return POPULAR_BREEDS.map((b) => getLocalizedBreed(b, lang) || b);
  }, [lang]);

  // Identificar la raza de la mascota activa
  const activePetBreed = useMemo(() => {
    if (!activePet?.breedId) return localizedBreeds[0];
    return localizedBreeds.find((b) => b.id === activePet.breedId) || localizedBreeds[0];
  }, [activePet?.breedId, localizedBreeds]);

  // Raza actualmente inspeccionada en el panel de detalle
  const [selectedBreedId, setSelectedBreedId] = useState<string>(activePetBreed.id);

  useEffect(() => {
    if (activePetBreed) {
      setSelectedBreedId(activePetBreed.id);
    }
  }, [activePetBreed.id]);

  const [breedSearchQuery, setBreedSearchQuery] = useState<string>('');
  const [breedTypeFilter, setBreedTypeFilter] = useState<'all' | 'dog' | 'cat'>('all');
  const [detailTab, setDetailTab] = useState<'health' | 'brands' | 'tips'>('health');

  // Filtrado de la lista del directorio
  const filteredBreedsList: BreedInfo[] = useMemo(() => {
    return localizedBreeds.filter((breed) => {
      const matchType = breedTypeFilter === 'all' || breed.type === breedTypeFilter;
      const q = normalizeText(breedSearchQuery.trim());
      if (!q) return matchType;

      const localizedSize = getLocalizedSizeCategory(breed.sizeCategory, lang);
      const matchQuery =
        normalizeText(breed.name).includes(q) ||
        breed.predispositions.some((p) => normalizeText(p).includes(q)) ||
        normalizeText(localizedSize).includes(q);

      return matchType && matchQuery;
    });
  }, [breedSearchQuery, breedTypeFilter, localizedBreeds, lang]);

  // Raza actualmente visualizada en detalle
  const currentBreed = useMemo(() => {
    return localizedBreeds.find((b) => b.id === selectedBreedId) || activePetBreed;
  }, [selectedBreedId, activePetBreed, localizedBreeds]);

  const isCurrentActivePet = currentBreed.id === activePet?.breedId;

  return (
    <div className="space-y-6 animate-fade-in pb-12">

      {/* 1. CABECERA EDITORIAL ABIERTA */}
      <header className="pb-5 border-b border-stone-900/10 dark:border-white/10 space-y-1 no-print">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#143826] dark:text-emerald-400 font-bold mb-1">
          <span>🧬</span>
          <span>{isEn ? 'Breed Nutrition Reference' : 'Enciclopedia por Raza'}</span>
          <span className="text-stone-300 dark:text-stone-700">·</span>
          <span className="text-stone-500 dark:text-stone-400">
            {isEn ? `${localizedBreeds.length} breeds` : `${localizedBreeds.length} razas`}
          </span>
        </div>
        <h1 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-tight">
          {isEn ? (
            <>
              Foods &amp; Brands{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">
                by Breed &amp; Frame
              </span>
            </>
          ) : (
            <>
              Alimentos &amp; Marcas{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">
                según Raza y Contextura
              </span>
            </>
          )}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          {isEn
            ? `Genetic predispositions and preventive nutrition guidelines for ${petName}.`
            : `Predisposiciones genéticas y pautas de nutrición preventiva para ${petName}.`}
        </p>
      </header>

      {/* Layout editorial abierto en 2 columnas sin muros de cajas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">

        {/* ======================================================== */}
        {/* COLUMNA IZQUIERDA: DIRECTORIO EDITORIAL DE RAZAS         */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 space-y-3">

          {/* Controles de filtro + buscador */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-bold">
                {isEn
                  ? `Directory (${filteredBreedsList.length})`
                  : `Directorio (${filteredBreedsList.length})`}
              </span>
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setBreedTypeFilter('all')}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    breedTypeFilter === 'all'
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                      : 'text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {isEn ? 'All' : 'Todos'}
                </button>
                <button
                  type="button"
                  onClick={() => setBreedTypeFilter('dog')}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    breedTypeFilter === 'dog'
                      ? 'bg-amber-500 text-white'
                      : 'text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                  aria-label={isEn ? 'Filter dogs' : 'Filtrar perros'}
                >
                  🐶 {isEn ? 'Dogs' : 'Perros'}
                </button>
                <button
                  type="button"
                  onClick={() => setBreedTypeFilter('cat')}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    breedTypeFilter === 'cat'
                      ? 'bg-indigo-600 text-white'
                      : 'text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                  aria-label={isEn ? 'Filter cats' : 'Filtrar gatos'}
                >
                  🐱 {isEn ? 'Cats' : 'Gatos'}
                </button>
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={breedSearchQuery}
                onChange={(e) => setBreedSearchQuery(e.target.value)}
                placeholder={isEn ? 'Search breed or risk...' : 'Buscar raza o predisposición...'}
                className="w-full pl-9 pr-8 py-2 bg-white dark:bg-[#1a231d] text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700/80 rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
              />
              {breedSearchQuery && (
                <button
                  type="button"
                  onClick={() => setBreedSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 text-xs cursor-pointer"
                  aria-label={isEn ? 'Clear search' : 'Limpiar búsqueda'}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Índice scrollable limpio (sin cajas individuales por raza) */}
          <div className="h-[220px] sm:h-[310px] lg:h-[500px] overflow-y-auto divide-y divide-stone-900/6 dark:divide-white/8 pr-1 scrollbar-thin">
            {filteredBreedsList.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 py-8 text-stone-400 space-y-1">
                <Search className="w-5 h-5 text-stone-300 dark:text-stone-600" />
                <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {isEn ? 'No matching breeds found' : 'No se encontraron razas'}
                </p>
                <p className="text-[11px] text-stone-400">
                  {isEn
                    ? 'Try another breed name or clear the filter.'
                    : 'Prueba con otro nombre o limpia el filtro.'}
                </p>
              </div>
            ) : (
              filteredBreedsList.map((b) => {
                const isSelected = b.id === currentBreed.id;
                const isActivePetBreed = b.id === activePet?.breedId;

                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBreedId(b.id)}
                    className={`w-full text-left py-2.5 px-2.5 rounded-xl transition-colors flex items-center justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/90 dark:bg-emerald-950/50'
                        : 'hover:bg-stone-100/70 dark:hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <span
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center text-base shrink-0 ${
                          b.type === 'dog'
                            ? 'bg-amber-50/90 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/50'
                            : 'bg-indigo-50/90 dark:bg-indigo-950/50 border-indigo-200/70 dark:border-indigo-800/50'
                        }`}
                        aria-hidden="true"
                      >
                        {b.type === 'dog' ? '🐕' : '🐈'}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs sm:text-sm font-bold truncate block ${
                            isSelected
                              ? 'text-[#143826] dark:text-emerald-300'
                              : 'text-stone-900 dark:text-stone-100'
                          }`}>
                            {b.name}
                          </span>
                          {isActivePetBreed && (
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                              ★ {petName}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-stone-500 dark:text-stone-400 block truncate">
                          {b.typicalWeight} · {getLocalizedSizeCategory(b.sizeCategory, lang)}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected
                        ? 'text-emerald-600 dark:text-emerald-400 translate-x-0.5'
                        : 'text-stone-300 dark:text-stone-600'
                    }`} />
                  </button>
                );
              })
            )}
          </div>

          <div className="pt-2 border-t border-stone-900/8 dark:border-white/10 text-[11px] text-stone-400 flex items-center justify-between">
            <span>{isEn ? 'Susceptibility reference' : 'Consulta de susceptibilidad'}</span>
            <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">FEDIAF</span>
          </div>

        </div>

        {/* ======================================================== */}
        {/* COLUMNA DERECHA: FICHA CLÍNICA EDITORIAL DE LA RAZA      */}
        {/* ======================================================== */}
        <section className="lg:col-span-7 lg:border-l lg:border-stone-900/10 dark:lg:border-white/10 lg:pl-7 space-y-5">

          {/* Cabecera de la raza seleccionada */}
          <div className="flex items-start gap-3.5">
            <span
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${
                currentBreed.type === 'dog'
                  ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/70 dark:border-amber-800/60'
                  : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/70 dark:border-indigo-800/60'
              }`}
              aria-hidden="true"
            >
              {currentBreed.type === 'dog' ? '🐕' : '🐈'}
            </span>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                {isCurrentActivePet ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300">
                    <Star className="w-3 h-3 fill-current" />
                    {isEn ? `${petName}'s Breed` : `Raza de ${petName}`}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    <BookOpen className="w-3 h-3" />
                    {isEn ? 'Informational Reference' : 'Consulta Informativa'}
                  </span>
                )}
              </div>

              <h2 className="font-heading font-black text-lg sm:text-xl text-stone-900 dark:text-stone-100 leading-snug">
                {currentBreed.name}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isEn ? 'Typical Weight:' : 'Peso Típico:'}{' '}
                <strong className="text-stone-800 dark:text-stone-200">{currentBreed.typicalWeight}</strong>
                <span className="mx-1.5 text-stone-300 dark:text-stone-700">·</span>
                {isEn ? 'Frame:' : 'Contextura:'}{' '}
                <strong className="text-stone-800 dark:text-stone-200">
                  {getLocalizedSizeCategory(currentBreed.sizeCategory, lang)}
                </strong>
              </p>
            </div>
          </div>

          {/* Pestañas editoriales con subrayado (sin barra gris encajonada) */}
          <div className="flex items-center gap-5 border-b border-stone-900/10 dark:border-white/10 overflow-x-auto">
            <button
              type="button"
              onClick={() => setDetailTab('health')}
              className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-px ${
                detailTab === 'health'
                  ? 'border-rose-500 text-stone-900 dark:text-stone-100'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>{isEn ? 'Health Risks' : 'Puntos Débiles'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('brands')}
              className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-px ${
                detailTab === 'brands'
                  ? 'border-emerald-600 text-stone-900 dark:text-stone-100'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Utensils className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isEn ? 'Suggested Formulas' : 'Fórmulas Sugeridas'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailTab('tips')}
              className={`pb-2.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-px ${
                detailTab === 'tips'
                  ? 'border-amber-500 text-stone-900 dark:text-stone-100'
                  : 'border-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>{isEn ? 'Key Advice' : 'Consejo Clave'}</span>
            </button>
          </div>

          {/* Contenido abierto de la Ficha Clínica */}
          <div className="min-h-[240px]">

            {/* 1. PUNTOS DÉBILES */}
            {detailTab === 'health' && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 block mb-2.5">
                    {isEn
                      ? 'Recorded Genetic Susceptibility'
                      : 'Susceptibilidad Genética Registrada'}
                  </span>
                  <ul className="divide-y divide-stone-900/6 dark:divide-white/8">
                    {currentBreed.predispositions.map((item, idx) => (
                      <li key={idx} className="py-2.5 flex items-start gap-3">
                        <span className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200/70 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                          !
                        </span>
                        <span className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-l-2 border-emerald-500 pl-3.5 py-1 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    <Info className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isEn ? 'Recommended Nutritional Focus' : 'Enfoque Nutricional Recomendado'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {currentBreed.nutritionFocus}
                  </p>
                </div>
              </div>
            )}

            {/* 2. FÓRMULAS SUGERIDAS */}
            {detailTab === 'brands' && (
              <div className="divide-y divide-stone-900/8 dark:divide-white/10 animate-fade-in">
                {currentBreed.recommendedFoodTypes.map((tier, idx) => {
                  const localizedTierLabel = getLocalizedFoodTier(
                    tier.tier,
                    currentBreed.id,
                    idx,
                    lang
                  );
                  const isSuperPremium =
                    tier.tier.includes('Súper Premium') ||
                    localizedTierLabel.includes('Super Premium');

                  return (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base" aria-hidden="true">
                          {isSuperPremium ? '🏆' : '✨'}
                        </span>
                        <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          isSuperPremium
                            ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                            : 'bg-amber-50 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                        }`}>
                          {localizedTierLabel}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {tier.brands.map((b, bIdx) => (
                          <span
                            key={bIdx}
                            className="px-2.5 py-1 rounded-lg bg-stone-100/90 dark:bg-stone-800/80 text-xs font-semibold text-stone-900 dark:text-stone-100"
                          >
                            {b}
                          </span>
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                        <span className="mr-1" aria-hidden="true">💡</span>
                        <strong className="text-stone-800 dark:text-stone-100">
                          {isEn ? 'Why it works:' : 'Por qué funciona:'}
                        </strong>{' '}
                        {tier.why}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 3. CONSEJO DEL ESPECIALISTA */}
            {detailTab === 'tips' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/60 flex items-center justify-center text-lg shrink-0" aria-hidden="true">
                    💡
                  </span>
                  <span className="font-heading font-bold text-sm text-stone-900 dark:text-stone-100">
                    {isEn ? 'Key Veterinary Guidelines' : 'Pautas Veterinarias Clave'}
                  </span>
                </div>

                <div className="space-y-3 border-l-2 border-amber-400/80 pl-4">
                  {currentBreed.breedTips.map((tip, idx) => (
                    <p key={idx} className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
                      {tip}
                    </p>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Descargo Médico al Pie (sin caja) */}
          <p className="pt-4 border-t border-stone-900/8 dark:border-white/10 text-[11px] text-stone-500 dark:text-stone-400 italic leading-relaxed">
            📌{' '}
            {isEn
              ? 'Informational sheet based on FEDIAF / NRC standards. Every pet should be evaluated individually during a veterinary consultation.'
              : 'Ficha informativa según estándares FEDIAF. Cada mascota debe ser valorada individualmente en consulta médica.'}
          </p>

        </section>

      </div>
    </div>
  );
};

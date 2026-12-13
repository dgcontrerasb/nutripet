import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  Check,
  CheckCircle2,
  XCircle,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  CountryCode,
  PetFoodBrand,
  FoodTier,
  getCountriesByLang,
  getDefaultCountry,
  getCatalogByLang,
  getMixedDietKnowledge,
} from '../data/countryFoodCatalog';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { formatWeight, formatPortion } from '../utils/units';
import { CountryFlag } from './CountryFlag';
import { ProFeatureLock } from './ProFeatureLock';

interface Props {
  onOpenSubscriptionModal: () => void;
}

// Re-export wrapper around shared SVG CountryFlag (zero broken flag emojis)
export const CountryFlagBadge: React.FC<{ code: CountryCode; className?: string }> = ({
  code,
  className = 'w-5 h-3.5',
}) => <CountryFlag code={code} className={className} />;

export const CountryFoodAdvisor: React.FC<Props> = ({ onOpenSubscriptionModal }) => {
  const { activePet, isProOrTrial } = usePets();
  const { lang, isEn } = useLanguage();

  const availableCountries = useMemo(() => getCountriesByLang(lang), [lang]);
  const catalogForLang = useMemo(() => getCatalogByLang(lang), [lang]);
  const mixedDietKnowledge = useMemo(() => getMixedDietKnowledge(lang), [lang]);

  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(() => getDefaultCountry(lang));
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'brands' | 'mixed_diet'>('brands');
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Strict regional separation: automatically reset country when switching language (ES <-> EN)
  useEffect(() => {
    setSelectedCountry(getDefaultCountry(lang));
    setSearchQuery('');
    setIsCountryDropdownOpen(false);
  }, [lang]);

  // Close country dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsCountryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Accordion state for brands tab
  const [expandedTiers, setExpandedTiers] = useState<Record<FoodTier | 'all', boolean>>({
    top_recommended: true,
    natural_premium: false,
    excellent_value: false,
    budget_friendly: false,
    emergency_only: false,
    all: true,
  });

  // Accordion state for mixed diet tab
  const [expandedMixed, setExpandedMixed] = useState<{
    rules: boolean;
    trafficLight: boolean;
    transition: boolean;
    all: boolean;
  }>({
    rules: true,
    trafficLight: true,
    transition: false,
    all: true,
  });

  const currentPetType = activePet?.type || 'dog';
  const petName = activePet?.name || (isEn ? 'your pet' : 'tu mascota');

  // Ensure active country always belongs to the current language's region list
  const effectiveCountry: CountryCode = availableCountries.some((c) => c.code === selectedCountry)
    ? selectedCountry
    : getDefaultCountry(lang);

  const currentCountryObj =
    availableCountries.find((c) => c.code === effectiveCountry) || availableCountries[0];

  // Filter brands strictly within the current language catalog & selected market
  const filteredBrands = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return catalogForLang.filter((brand) => {
      const matchPet = brand.appliesTo === 'both' || brand.appliesTo === currentPetType;
      const matchCountry = brand.countries.includes(effectiveCountry);
      const matchSearch =
        query === '' ||
        brand.name.toLowerCase().includes(query) ||
        brand.proteinSource.toLowerCase().includes(query) ||
        brand.pros.toLowerCase().includes(query) ||
        brand.notes.toLowerCase().includes(query);

      return matchPet && matchCountry && matchSearch;
    });
  }, [catalogForLang, currentPetType, effectiveCountry, searchQuery]);

  // Group brands by tier
  const brandsByTier = useMemo(() => {
    return {
      top_recommended: filteredBrands.filter((b) => b.tier === 'top_recommended'),
      natural_premium: filteredBrands.filter((b) => b.tier === 'natural_premium'),
      excellent_value: filteredBrands.filter((b) => b.tier === 'excellent_value'),
      budget_friendly: filteredBrands.filter((b) => b.tier === 'budget_friendly'),
      emergency_only: filteredBrands.filter((b) => b.tier === 'emergency_only'),
    };
  }, [filteredBrands]);

  // Sample daily portion reference for the 7-day transition guide (unit-aware: oz in EN, g in ES)
  const referenceDailyGrams = useMemo(() => {
    const kg = activePet?.weightKg && activePet.weightKg > 0 ? activePet.weightKg : 10;
    return Math.max(60, Math.round(kg * 25));
  }, [activePet?.weightKg]);

  // Toggle brand tier accordions
  const toggleTier = (tier: FoodTier | 'all') => {
    if (tier === 'all') {
      const newState = !expandedTiers.all;
      setExpandedTiers({
        top_recommended: newState,
        natural_premium: newState,
        excellent_value: newState,
        budget_friendly: newState,
        emergency_only: newState,
        all: newState,
      });
    } else {
      setExpandedTiers((prev) => ({
        ...prev,
        [tier]: !prev[tier],
      }));
    }
  };

  // Toggle mixed diet accordions
  const toggleMixedAccordion = (section: 'rules' | 'trafficLight' | 'transition' | 'all') => {
    if (section === 'all') {
      const newState = !expandedMixed.all;
      setExpandedMixed({
        rules: newState,
        trafficLight: newState,
        transition: newState,
        all: newState,
      });
    } else {
      setExpandedMixed((prev) => ({
        ...prev,
        [section]: !prev[section],
      }));
    }
  };

  if (!isProOrTrial) {
    return (
      <div className="space-y-6 pb-28 sm:pb-8">
        <ProFeatureLock
          featureName={
            isEn
              ? 'Pet Food Brands by Region & Mixed Feeding Guide'
              : 'Marcas por País & Guía de Dieta Mixta'
          }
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
      </div>
    );
  }

  return (
    <div className="space-y-3.5 sm:space-y-5 pb-28 sm:pb-10 animate-fade-in">
      {/* 1. CABECERA EDITORIAL LIMPIA */}
      <header className="space-y-0.5 no-print">
        <h1 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-tight">
          {isEn ? (
            <>
              Recommended Brands &amp;{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">Mixed Feeding</span>
            </>
          ) : (
            <>
              Marcas Recomendadas &amp;{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">Dieta Mixta</span>
            </>
          )}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          {isEn
            ? `${petName}${
                activePet?.weightKg ? ` (${formatWeight(activePet.weightKg, lang)})` : ''
              } · ${currentCountryObj.name} (${currentCountryObj.currency}) · AAFCO, FEDIAF & NRC.`
            : `${petName}${
                activePet?.weightKg ? ` (${formatWeight(activePet.weightKg, lang)})` : ''
              } · ${currentCountryObj.name} (${currentCountryObj.currency}) · FEDIAF & NRC.`}
        </p>
      </header>

      {/* 2. BARRA DE CONTROL COMPACTA Y ABIERTA (2 FILAS EN MÓVIL Y DESKTOP) */}
      <div className="space-y-2.5 pb-3 border-b border-stone-900/8 dark:border-white/10 no-print">
        {/* Fila 1: Tabs editoriales + Selector de país alineados en la misma línea */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            <button
              type="button"
              onClick={() => setActiveSubTab('brands')}
              className={`pb-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeSubTab === 'brands'
                  ? 'border-emerald-600 text-stone-900 dark:text-stone-100'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <span>🏷️</span>
              <span className="sm:hidden">
                {isEn ? `Brands (${filteredBrands.length})` : `Marcas (${filteredBrands.length})`}
              </span>
              <span className="hidden sm:inline">
                {isEn
                  ? `Brand Directory (${filteredBrands.length})`
                  : `Directorio de Marcas (${filteredBrands.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('mixed_diet')}
              className={`pb-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 border-b-2 whitespace-nowrap ${
                activeSubTab === 'mixed_diet'
                  ? 'border-emerald-600 text-stone-900 dark:text-stone-100'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <span>🥩</span>
              <span className="sm:hidden">{isEn ? 'Mixed Diet' : 'Dieta Mixta'}</span>
              <span className="hidden sm:inline">
                {isEn ? 'Mixed Feeding Guide & Rules' : 'Guía de Dieta Mixta & Reglas'}
              </span>
            </button>
          </div>

          {/* Selector de país compacto a la derecha con dropdown flotante y banderas SVG */}
          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
              className="bg-white/80 hover:bg-white dark:bg-stone-900/70 dark:hover:bg-stone-800 border border-stone-200/90 dark:border-stone-700/80 rounded-xl px-2.5 sm:px-3 py-1.5 text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-all"
              aria-expanded={isCountryDropdownOpen}
              aria-haspopup="listbox"
              title={isEn ? 'Select your country or region' : 'Selecciona tu país'}
            >
              <CountryFlag code={effectiveCountry} />
              <span className="sm:hidden font-mono text-[11px]">{effectiveCountry}</span>
              <span className="hidden sm:inline truncate max-w-[160px]">{currentCountryObj.name}</span>
              <span className="hidden sm:inline text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                {currentCountryObj.currency}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
                  isCountryDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isCountryDropdownOpen && (
              <div
                className="absolute right-0 top-full mt-1.5 w-60 sm:w-64 bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-700 rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto"
                role="listbox"
              >
                <div className="px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 border-b border-stone-100 dark:border-stone-800 mb-1">
                  {isEn ? 'Select your region' : 'Selecciona tu país'}
                </div>
                {availableCountries.map((country) => {
                  const isSelected = effectiveCountry === country.code;
                  return (
                    <button
                      key={country.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setSelectedCountry(country.code);
                        setIsCountryDropdownOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#143826] text-white'
                          : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <CountryFlag code={country.code} />
                        <span className="truncate">{country.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            isSelected
                              ? 'bg-white/15 text-emerald-100'
                              : 'bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400'
                          }`}
                        >
                          {country.currency}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-white" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Fila 2: Buscador + Expandir/Colapsar en una sola línea en móvil y desktop */}
        {activeSubTab === 'brands' ? (
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search brand or protein...'
                    : 'Buscar marca o proteína...'
                }
                className="w-full h-9 pl-8 pr-7 bg-white/80 dark:bg-stone-900/70 border border-stone-200/90 dark:border-stone-700/80 rounded-xl text-xs font-medium text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:bg-white dark:focus:bg-stone-900 focus:ring-1 focus:ring-emerald-500 focus:outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-xs font-bold p-1 cursor-pointer"
                  title={isEn ? 'Clear search' : 'Limpiar búsqueda'}
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleTier('all')}
              className="h-9 px-2.5 sm:px-3 rounded-xl border border-stone-200/90 dark:border-stone-700/80 bg-transparent hover:bg-stone-100/80 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-1 shrink-0 transition-all cursor-pointer"
              title={expandedTiers.all ? (isEn ? 'Collapse all' : 'Colapsar todo') : (isEn ? 'Expand all' : 'Expandir todo')}
            >
              {expandedTiers.all ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Collapse all' : 'Colapsar todo'}</span>
                  <span className="sm:hidden">{isEn ? 'Close' : 'Cerrar'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Expand all' : 'Expandir todo'}</span>
                  <span className="sm:hidden">{isEn ? 'All' : 'Todo'}</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400 leading-snug">
              {isEn
                ? 'Clinical protocol for safely combining dry kibble with fresh/BARF food.'
                : 'Protocolo clínico para combinar croquetas con comida natural o BARF.'}
            </span>

            <button
              type="button"
              onClick={() => toggleMixedAccordion('all')}
              className="h-8 px-2.5 sm:px-3 rounded-xl border border-stone-200/90 dark:border-stone-700/80 bg-transparent hover:bg-stone-100/80 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-1 shrink-0 transition-all cursor-pointer"
            >
              {expandedMixed.all ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Collapse all' : 'Colapsar todo'}</span>
                  <span className="sm:hidden">{isEn ? 'Close' : 'Cerrar'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Expand all' : 'Expandir todo'}</span>
                  <span className="sm:hidden">{isEn ? 'All' : 'Todo'}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 3. DIRECTORIO EDITORIAL DE MARCAS POR GAMA (FILAS ABIERTAS SIN TRUNCAR) */}
      {activeSubTab === 'brands' && (
        <div>
          {filteredBrands.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="text-3xl">🔍</div>
              <h3 className="font-heading font-extrabold text-sm text-stone-800 dark:text-stone-200">
                {isEn
                  ? 'No brands matched your search'
                  : 'No encontramos marcas con ese criterio'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                {isEn
                  ? 'Try a different brand or protein keyword, or switch to another market from the region selector.'
                  : 'Prueba buscando por otro nombre o proteína, o selecciona otro país en el selector superior.'}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-1.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  {isEn ? 'Clear search' : 'Limpiar búsqueda'}
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-stone-900/10 dark:divide-white/12">
              <TierAccordion
                title={isEn ? 'Top Vet-Recommended' : 'Top Recomendadas'}
                badgeText={isEn ? '★ Vet-Backed Super Premium' : '★ Súper Premium'}
                description={
                  isEn
                    ? 'Science-backed clinical formulas with feeding trials and verified mineral balance.'
                    : 'Fórmulas científicas con amplia disponibilidad clínica y balance de minerales verificado.'
                }
                emoji="🏆"
                accent="amber"
                brands={brandsByTier.top_recommended}
                isExpanded={expandedTiers.top_recommended}
                onToggle={() => toggleTier('top_recommended')}
                isEn={isEn}
              />

              <TierAccordion
                title={isEn ? 'Natural Premium & Holistic' : 'Natural Premium'}
                badgeText={isEn ? '★ Holistic & High Protein' : '★ Natural Grain-Free'}
                description={
                  isEn
                    ? 'Fresh or deboned whole meat as the first ingredient, crafted without low-grade fillers.'
                    : 'Carne real deshidratada o fresca como primer ingrediente, sin subproductos ni granos genéricos.'
                }
                emoji="🌿"
                accent="emerald"
                brands={brandsByTier.natural_premium}
                isExpanded={expandedTiers.natural_premium}
                onToggle={() => toggleTier('natural_premium')}
                isEn={isEn}
              />

              <TierAccordion
                title={isEn ? 'Best Value & Balanced' : 'Excelente Valor'}
                badgeText={isEn ? '⚖ Quality / Price Balance' : '⚖ Calidad-Precio'}
                description={
                  isEn
                    ? 'Strong digestibility and reliable everyday nutrition at an accessible price point.'
                    : 'Buena asimilación y digestibilidad a precios razonables para sostenimiento regular.'
                }
                emoji="⚖️"
                accent="blue"
                brands={brandsByTier.excellent_value}
                isExpanded={expandedTiers.excellent_value}
                onToggle={() => toggleTier('excellent_value')}
                isEn={isEn}
              />

              <TierAccordion
                title={isEn ? 'Budget-Friendly Everyday' : 'Económicas Aceptables'}
                badgeText={isEn ? '💰 Budget-Friendly' : '💰 Económica Aceptable'}
                description={
                  isEn
                    ? 'Accessible grocery-store options. We recommend upgrading bowls with unsalted bone broth or a cooked egg.'
                    : 'Opciones de bajo costo comercial. Recomendamos complementar con caldo de huesos o huevo.'
                }
                emoji="💰"
                accent="stone"
                brands={brandsByTier.budget_friendly}
                isExpanded={expandedTiers.budget_friendly}
                onToggle={() => toggleTier('budget_friendly')}
                isEn={isEn}
              />

              {brandsByTier.emergency_only.length > 0 && (
                <TierAccordion
                  title={isEn ? 'Emergency Only' : 'Solo Emergencias'}
                  badgeText={isEn ? '⚠️ Emergency Only' : '⚠️ Solo Emergencia'}
                  description={
                    isEn
                      ? 'Short-term backup options only. Avoid relying on these as a permanent daily diet.'
                      : 'Marcas genéricas de emergencia. Evitar su uso continuo como alimento único.'
                  }
                  emoji="⚠️"
                  accent="red"
                  brands={brandsByTier.emergency_only}
                  isExpanded={expandedTiers.emergency_only}
                  onToggle={() => toggleTier('emergency_only')}
                  isEn={isEn}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. VISTA DE DIETA MIXTA (SECCIONES EDITORIALES ABIERTAS SIN CAJAS ANIDADAS) */}
      {activeSubTab === 'mixed_diet' && (
        <div className="divide-y divide-stone-900/10 dark:divide-white/12">
          {/* SECCIÓN 1: LAS 4 REGLAS CLÍNICAS DE ORO */}
          <section className="py-4 first:pt-1">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('rules')}
              className="w-full flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-stone-100/70 dark:hover:bg-stone-800/40 transition-colors text-left cursor-pointer"
              aria-expanded={expandedMixed.rules}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-lg shrink-0 mt-0.5">
                  📜
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center flex-wrap gap-2">
                    <h2 className="text-sm sm:text-base font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                      {isEn ? 'The 4 Clinical Golden Rules' : 'Las 4 Reglas Clínicas de Oro'}
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60">
                      {isEn ? 'Timing, Ratios & Toppers' : 'Horarios, Proporciones & Mezclas'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {isEn
                      ? 'Gastric pH and digestion-time fundamentals to prevent bloating, gas, and upset stomachs.'
                      : 'Fundamentos de pH y tiempos gástricos para evitar fermentación, gases y disbiosis.'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 dark:text-stone-400 shrink-0">
                {expandedMixed.rules ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {expandedMixed.rules && (
              <div className="mt-4 sm:pl-13 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 animate-fade-in">
                {mixedDietKnowledge.goldenRules.map((gr, idx) => (
                  <div key={idx} className="flex items-start gap-3 pb-4 border-b border-stone-900/6 dark:border-white/8">
                    <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200/70 dark:border-stone-700 flex items-center justify-center text-lg shrink-0 mt-0.5">
                      {gr.icon}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <span className="font-mono text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                        {isEn ? `Rule #${idx + 1}` : `Regla #${idx + 1}`}
                      </span>
                      <h3 className="font-heading font-extrabold text-xs sm:text-sm text-stone-900 dark:text-stone-100 leading-snug">
                        {gr.rule.replace(/^(REGLA|RULE)\s*#\d+:\s*/i, '')}
                      </h3>
                      <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                        {gr.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECCIÓN 2: SEMÁFORO DE MEZCLAS SEGURAS */}
          <section className="py-4">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('trafficLight')}
              className="w-full flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-stone-100/70 dark:hover:bg-stone-800/40 transition-colors text-left cursor-pointer"
              aria-expanded={expandedMixed.trafficLight}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/60 flex items-center justify-center text-lg shrink-0 mt-0.5">
                  🚦
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center flex-wrap gap-2">
                    <h2 className="text-sm sm:text-base font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                      {isEn ? 'Safe Mixing Traffic Light' : 'Semáforo de Mezclas Seguras'}
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                      {isEn ? 'Gastric Compatibility' : 'Compatibilidad Gástrica'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {isEn
                      ? 'See which combinations boost nutrient absorption and which ones trigger indigestion.'
                      : 'Identifica qué combinaciones potencian la absorción y cuáles producen indigestión.'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 dark:text-stone-400 shrink-0">
                {expandedMixed.trafficLight ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {expandedMixed.trafficLight && (
              <div className="mt-4 sm:pl-13 divide-y divide-stone-900/8 dark:divide-white/10 animate-fade-in">
                {mixedDietKnowledge.safeMixtures.map((mix, idx) => {
                  const isSafe = mix.safetyLevel === 'safe';
                  const isCaution = mix.safetyLevel === 'caution';
                  const isForbidden = mix.safetyLevel === 'forbidden';

                  return (
                    <div
                      key={idx}
                      className={`py-3.5 first:pt-1 last:pb-1 pl-3.5 border-l-2 space-y-1.5 ${
                        isSafe
                          ? 'border-emerald-500'
                          : isCaution
                          ? 'border-amber-500'
                          : 'border-rose-500'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {isSafe && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                          {isCaution && (
                            <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                          )}
                          {isForbidden && (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          )}
                          <h3 className="font-heading font-extrabold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
                            {mix.type}
                          </h3>
                        </div>

                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${
                            isSafe
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                              : isCaution
                              ? 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                              : 'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                          }`}
                        >
                          {isSafe
                            ? isEn
                              ? 'SAFE'
                              : 'APTA'
                            : isCaution
                            ? isEn
                              ? 'CAUTION'
                              : 'CON PRECAUCIÓN'
                            : isEn
                            ? 'AVOID'
                            : 'EVITAR'}
                        </span>
                      </div>

                      <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                        <strong className="font-bold text-stone-900 dark:text-stone-100">
                          {isEn ? 'How to serve: ' : 'Cómo servir: '}
                        </strong>
                        {mix.howTo}
                      </p>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed">
                        {mix.details}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SECCIÓN 3: PROTOCOLO DE TRANSICIÓN GRADUAL (7 DÍAS) */}
          <section className="py-4">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('transition')}
              className="w-full flex items-center justify-between gap-3 py-1.5 px-2 -mx-2 rounded-xl hover:bg-stone-100/70 dark:hover:bg-stone-800/40 transition-colors text-left cursor-pointer"
              aria-expanded={expandedMixed.transition}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/60 flex items-center justify-center text-lg shrink-0 mt-0.5">
                  ⏱️
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center flex-wrap gap-2">
                    <h2 className="text-sm sm:text-base font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                      {isEn ? '7-Day Gradual Transition Protocol' : 'Protocolo de Transición (7 Días)'}
                    </h2>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60">
                      {isEn ? 'Step by Step' : 'Paso a Paso'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {isEn
                      ? 'Official schedule to switch brands or introduce fresh food without digestive upset.'
                      : 'Cronograma oficial para cambiar de marca o introducir comida fresca sin diarreas.'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-bold text-stone-500 dark:text-stone-400 shrink-0">
                {expandedMixed.transition ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {expandedMixed.transition && (
              <div className="mt-4 sm:pl-13 space-y-5 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x divide-stone-900/8 dark:divide-white/10">
                  {[
                    {
                      days: isEn ? 'Days 1 & 2' : 'Días 1 y 2',
                      pct: 25,
                      text: isEn
                        ? `75% current food (${formatPortion(referenceDailyGrams * 0.75, lang)}) + 25% new food (${formatPortion(referenceDailyGrams * 0.25, lang)}).`
                        : `75% alimento habitual (${formatPortion(referenceDailyGrams * 0.75, lang)}) + 25% alimento nuevo (${formatPortion(referenceDailyGrams * 0.25, lang)}).`,
                    },
                    {
                      days: isEn ? 'Days 3 & 4' : 'Días 3 y 4',
                      pct: 50,
                      text: isEn
                        ? `50% current food (${formatPortion(referenceDailyGrams * 0.5, lang)}) + 50% new food (${formatPortion(referenceDailyGrams * 0.5, lang)}).`
                        : `50% alimento habitual (${formatPortion(referenceDailyGrams * 0.5, lang)}) + 50% alimento nuevo (${formatPortion(referenceDailyGrams * 0.5, lang)}).`,
                    },
                    {
                      days: isEn ? 'Days 5 & 6' : 'Días 5 y 6',
                      pct: 75,
                      text: isEn
                        ? `25% current food (${formatPortion(referenceDailyGrams * 0.25, lang)}) + 75% new food (${formatPortion(referenceDailyGrams * 0.75, lang)}).`
                        : `25% alimento habitual (${formatPortion(referenceDailyGrams * 0.25, lang)}) + 75% alimento nuevo (${formatPortion(referenceDailyGrams * 0.75, lang)}).`,
                    },
                    {
                      days: isEn ? 'Day 7+' : 'Día 7 en adelante',
                      pct: 100,
                      text: isEn
                        ? `100% new diet (${formatPortion(referenceDailyGrams, lang)}/day est.). Gut flora fully adapted.`
                        : `100% alimento nuevo (${formatPortion(referenceDailyGrams, lang)}/día ref.). Flora intestinal adaptada.`,
                    },
                  ].map((phase, idx) => (
                    <div
                      key={phase.pct}
                      className={`space-y-2 ${
                        idx === 0
                          ? 'lg:pr-4'
                          : idx === 3
                          ? 'lg:pl-4'
                          : 'lg:px-4'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10.5px] font-mono font-bold text-stone-500 dark:text-stone-400">
                          {phase.days}
                        </span>
                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 font-tabular">
                          {phase.pct}% {isEn ? 'New' : 'Nuevo'}
                        </span>
                      </div>
                      <div className="w-full bg-stone-200/80 dark:bg-stone-800 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-emerald-600 h-1.5 rounded-full" style={{ width: `${phase.pct}%` }} />
                      </div>
                      <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed font-tabular">
                        {phase.text}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-l-2 border-emerald-500 pl-3.5 py-1 text-xs text-stone-700 dark:text-stone-300 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong className="text-stone-900 dark:text-stone-100">
                      {isEn ? 'Veterinary Tip:' : 'Pauta Veterinaria:'}
                    </strong>{' '}
                    {isEn
                      ? 'If you notice soft stools at any stage, do not move to the next ratio—hold the current proportion for 2 extra days until stools firm up.'
                      : 'Si notas heces blandas en cualquier fase, no avances a la siguiente: mantén esa misma proporción durante 2 días adicionales hasta que las deposiciones se normalicen.'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

// Sección Acordeón Editorial por Gama de Marcas
interface TierAccordionProps {
  title: string;
  badgeText: string;
  description: string;
  emoji: string;
  accent: 'amber' | 'emerald' | 'blue' | 'stone' | 'red';
  brands: PetFoodBrand[];
  isExpanded: boolean;
  onToggle: () => void;
  isEn: boolean;
}

const TierAccordion: React.FC<TierAccordionProps> = ({
  title,
  badgeText,
  description,
  emoji,
  accent,
  brands,
  isExpanded,
  onToggle,
  isEn,
}) => {
  if (brands.length === 0) return null;

  const medallionStyles = {
    amber: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60',
    blue: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/60',
    stone: 'bg-stone-100 dark:bg-stone-800/80 border-stone-200/80 dark:border-stone-700',
    red: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/60',
  };

  const badgeStyles = {
    amber: 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60',
    blue: 'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60',
    stone: 'bg-stone-100 text-stone-700 border-stone-200/80 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
    red: 'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60',
  };

  const countLabel = isEn
    ? `${brands.length} ${brands.length === 1 ? 'brand' : 'brands'}`
    : `${brands.length} ${brands.length === 1 ? 'marca' : 'marcas'}`;

  return (
    <section className="py-3 sm:py-4 first:pt-0.5">
      {/* Cabecera del acordeón */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full py-1 px-2 -mx-2 rounded-xl flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 hover:bg-stone-100/70 dark:hover:bg-stone-800/40 transition-colors text-left cursor-pointer group"
        aria-expanded={isExpanded}
      >
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl border flex items-center justify-center text-base sm:text-lg shrink-0 mt-0.5 ${medallionStyles[accent]}`}
            aria-hidden="true"
          >
            {emoji}
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center flex-wrap gap-1.5 sm:gap-2">
              <h2 className="text-sm sm:text-base font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition-colors">
                {title}
              </h2>
              <span
                className={`text-[9.5px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-md border shrink-0 ${badgeStyles[accent]}`}
              >
                {badgeText}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400 leading-snug">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pt-1 sm:pt-0">
          <span className="text-[11px] font-mono font-bold text-stone-500 dark:text-stone-400 font-tabular">
            <span className="sm:hidden">{brands.length}</span>
            <span className="hidden sm:inline">{countLabel}</span>
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-stone-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-stone-500" />
          )}
        </div>
      </button>

      {/* Filas editoriales legibles sin truncar */}
      {isExpanded && (
        <div className="mt-2.5 sm:mt-3 sm:pl-13 divide-y divide-stone-900/8 dark:divide-white/10 border-t border-stone-900/8 dark:border-white/10 animate-fade-in">
          {brands.map((brand) => (
            <BrandRow key={brand.id} brand={brand} isEn={isEn} />
          ))}
        </div>
      )}
    </section>
  );
};

// Fila Editorial de Marca (100% legible, sin cajas anidadas ni texto cortado)
const BrandRow: React.FC<{ brand: PetFoodBrand; isEn: boolean }> = ({ brand, isEn }) => {
  const petBadgeLabel =
    brand.appliesTo === 'both'
      ? isEn
        ? 'Dogs & Cats'
        : 'Perros y Gatos'
      : brand.appliesTo === 'dog'
      ? isEn
        ? 'Dogs'
        : 'Perros'
      : isEn
      ? 'Cats'
      : 'Gatos';

  return (
    <article className="py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-5 items-start">
      {/* Marca + Especie + Proteína */}
      <div className="md:col-span-3 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-heading font-extrabold text-sm text-stone-900 dark:text-stone-100 leading-snug">
            {brand.name}
          </h3>
          <span
            className="text-[11px] text-stone-500 dark:text-stone-400 shrink-0"
            title={petBadgeLabel}
          >
            {brand.appliesTo === 'both' ? '🐶🐱' : brand.appliesTo === 'dog' ? '🐶' : '🐱'}
          </span>
        </div>
        <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">
          <span className="font-semibold text-stone-700 dark:text-stone-300">
            {isEn ? 'Protein:' : 'Proteína:'}
          </span>{' '}
          {brand.proteinSource}
        </p>
      </div>

      {/* Ventajas Clínicas completas */}
      <div className="md:col-span-5 space-y-0.5">
        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
          {isEn ? 'Clinical Highlights' : 'Ventajas Clínicas'}
        </span>
        <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
          {brand.pros}
        </p>
      </div>

      {/* Mix con Alimento Natural */}
      <div className="md:col-span-4 border-l-2 border-emerald-500/45 pl-3 space-y-0.5">
        <span className="text-[10px] font-bold text-stone-700 dark:text-stone-300 block">
          {isEn ? '🥩 Fresh / BARF Mixing' : '🥩 Mix con Alimento Natural'}
        </span>
        <p className="text-[11.5px] text-stone-600 dark:text-stone-400 leading-relaxed">
          {brand.mixGuidelines}
        </p>
      </div>
    </article>
  );
};

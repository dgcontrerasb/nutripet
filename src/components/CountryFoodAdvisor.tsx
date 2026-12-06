import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  Award,
  Leaf,
  TrendingUp,
  Wallet,
  AlertTriangle,
  Check,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Utensils,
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
import { formatWeight, formatPortion, weightUnit, portionUnit } from '../utils/units';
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
    <div className="space-y-4 pb-28 sm:pb-8">
      {/* 1. HERO VERDE OFICIAL */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-4 py-3.5 sm:px-6 sm:py-4 border border-[#2a5940] shadow-xs text-center flex flex-col items-center justify-center no-print mb-4">
        <div className="relative z-10 space-y-1 max-w-lg mx-auto">
          <div className="inline-flex items-center justify-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-widest text-emerald-200/90 bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <Award className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{isEn ? 'Official Nutrition Guide' : 'Fórmula Nutricional Oficial'}</span>
          </div>
          <h1 className="text-sm sm:text-lg font-editorial font-semibold tracking-tight text-white leading-tight">
            {isEn ? (
              <>
                Recommended Brands &{' '}
                <span className="font-editorial italic font-normal text-amber-300">Mixed Feeding</span>
              </>
            ) : (
              <>
                Marcas Recomendadas &{' '}
                <span className="font-editorial italic font-normal text-amber-300">Dieta Mixta</span>
              </>
            )}
          </h1>
          <p className="text-[10px] sm:text-xs text-emerald-100/80 leading-relaxed font-normal">
            {isEn
              ? `Certified clinical profile for ${petName}${
                  activePet?.weightKg ? ` (${formatWeight(activePet.weightKg, lang)})` : ''
                } · ${currentCountryObj.name} (${currentCountryObj.currency}) · ${weightUnit(lang)} / ${portionUnit(lang)} · AAFCO, FEDIAF & NRC.`
              : `Perfil clínico certificado para ${petName}${
                  activePet?.weightKg ? ` (${formatWeight(activePet.weightKg, lang)})` : ''
                } · ${currentCountryObj.name} (${currentCountryObj.currency}) · ${weightUnit(lang)} / ${portionUnit(lang)} · FEDIAF & NRC.`}
          </p>
        </div>
      </div>

      {/* 2. TARJETA BLANCA DE CONTROL BENTO */}
      <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-3.5 sm:p-4 shadow-2xs space-y-3 mb-4">
        {/* Fila 1 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Conmutador simétrico 50/50 */}
          <div className="grid grid-cols-2 p-1 bg-stone-100 dark:bg-stone-800/80 rounded-xl gap-1 w-full sm:w-auto sm:min-w-[340px]">
            <button
              type="button"
              onClick={() => setActiveSubTab('brands')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 min-w-0 ${
                activeSubTab === 'brands'
                  ? 'bg-white dark:bg-stone-900 text-[#143826] dark:text-emerald-300 font-bold shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span className="shrink-0">🏷️</span>
              <span className="sm:hidden">
                {isEn ? `Brands (${filteredBrands.length})` : `Marcas (${filteredBrands.length})`}
              </span>
              <span className="hidden sm:inline truncate">
                {isEn
                  ? `Brand Directory (${filteredBrands.length})`
                  : `Directorio de Marcas (${filteredBrands.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('mixed_diet')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 min-w-0 ${
                activeSubTab === 'mixed_diet'
                  ? 'bg-white dark:bg-stone-900 text-[#143826] dark:text-emerald-300 font-bold shadow-2xs'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span className="shrink-0">🥩</span>
              <span className="sm:hidden">{isEn ? 'Mixed Diet' : 'Dieta Mixta'}</span>
              <span className="hidden sm:inline truncate">
                {isEn ? 'Mixed Feeding Guide & Rules' : 'Guía de Dieta Mixta & Reglas'}
              </span>
            </button>
          </div>

          {/* Selector de país a la derecha con dropdown flotante y banderas SVG */}
          <div className="relative shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setIsCountryDropdownOpen(!isCountryDropdownOpen)}
              className="w-full sm:w-auto bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-750 border border-stone-200 dark:border-stone-700 rounded-xl px-3 py-2 text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center justify-between gap-2.5 cursor-pointer shadow-2xs transition-all active:scale-98"
              aria-expanded={isCountryDropdownOpen}
              aria-haspopup="listbox"
              title={isEn ? 'Select your country or region' : 'Selecciona tu país'}
            >
              <div className="flex items-center gap-2">
                <CountryFlag code={effectiveCountry} />
                <span className="truncate max-w-[140px] sm:max-w-[170px]">{currentCountryObj.name}</span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-200/70 dark:bg-stone-700 text-stone-600 dark:text-stone-300">
                  {currentCountryObj.currency}
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-stone-500 transition-transform duration-200 ${
                  isCountryDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Menú Desplegable Flotante */}
            {isCountryDropdownOpen && (
              <div
                className="absolute right-0 left-0 sm:left-auto top-full mt-1.5 w-full sm:w-64 bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-700 rounded-2xl shadow-xl z-50 p-1.5 space-y-0.5 animate-in fade-in zoom-in-95 duration-100 max-h-72 overflow-y-auto"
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
                          ? 'bg-[#143826] text-white shadow-2xs'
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

        {/* Fila 2 */}
        {activeSubTab === 'brands' ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t border-stone-100 dark:border-stone-850">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isEn
                    ? 'Search by brand, protein, or benefit...'
                    : 'Buscar por marca o proteína...'
                }
                className="w-full h-[38px] sm:h-[40px] pl-9 pr-8 bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-medium text-stone-800 dark:text-stone-200 placeholder:text-stone-400 focus:bg-white dark:focus:bg-stone-900 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-xs font-bold p-1 cursor-pointer"
                  title={isEn ? 'Clear search' : 'Limpiar búsqueda'}
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleTier('all')}
              className="h-[38px] sm:h-[40px] px-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-2xs"
            >
              {expandedTiers.all ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Collapse all' : 'Colapsar todo'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Expand all' : 'Expandir todo'}</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2.5 pt-2 border-t border-stone-100 dark:border-stone-850">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                <Utensils className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-heading font-extrabold text-stone-800 dark:text-stone-200">
                {isEn
                  ? 'Mixed Feeding & Digestive Health Protocol'
                  : 'Protocolo de Combinación & Salud Digestiva'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleMixedAccordion('all')}
              className="h-[36px] px-3.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
            >
              {expandedMixed.all ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Collapse all' : 'Colapsar todo'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Expand all' : 'Expandir todo'}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* 3. VISTA DE MARCAS EN ACORDEONES */}
      {activeSubTab === 'brands' && (
        <div className="space-y-4">
          {filteredBrands.length === 0 ? (
            <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-8 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center mx-auto text-stone-400">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-extrabold text-sm text-stone-800 dark:text-stone-200">
                {isEn
                  ? 'No brands matched your search'
                  : 'No encontramos marcas con ese criterio'}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                {isEn
                  ? `Try a different brand or protein keyword, or switch to another market from the region selector.`
                  : `Prueba buscando por otro nombre o proteína, o selecciona otro país en el selector superior.`}
              </p>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-700 dark:text-stone-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  {isEn ? 'Clear search' : 'Limpiar búsqueda'}
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ACORDEÓN 1: TOP RECOMENDADAS / VET-BACKED */}
              <TierAccordion
                title={isEn ? 'Top Vet-Recommended' : 'Top Recomendadas'}
                badgeText={isEn ? '★ Vet-Backed Super Premium' : '★ Súper Premium'}
                description={
                  isEn
                    ? 'Science-backed clinical formulas with feeding trials and verified mineral balance.'
                    : 'Fórmulas científicas con amplia disponibilidad clínica y balance de minerales verificado.'
                }
                icon={<Award className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />}
                accent="amber"
                brands={brandsByTier.top_recommended}
                isExpanded={expandedTiers.top_recommended}
                onToggle={() => toggleTier('top_recommended')}
                isEn={isEn}
              />

              {/* ACORDEÓN 2: NATURAL PREMIUM / HOLISTIC */}
              <TierAccordion
                title={isEn ? 'Natural Premium & Holistic' : 'Natural Premium'}
                badgeText={isEn ? '★ Holistic & High Protein' : '★ Natural Grain-Free'}
                description={
                  isEn
                    ? 'Fresh or deboned whole meat as the first ingredient, crafted without low-grade fillers.'
                    : 'Carne real deshidratada o fresca como primer ingrediente, sin subproductos ni granos genéricos.'
                }
                icon={<Leaf className="w-4 h-4 text-teal-700 dark:text-teal-400" />}
                accent="emerald"
                brands={brandsByTier.natural_premium}
                isExpanded={expandedTiers.natural_premium}
                onToggle={() => toggleTier('natural_premium')}
                isEn={isEn}
              />

              {/* ACORDEÓN 3: EXCELENTE VALOR / BEST VALUE */}
              <TierAccordion
                title={isEn ? 'Best Value & Balanced' : 'Excelente Valor'}
                badgeText={isEn ? '⚖ Quality / Price Balance' : '⚖ Calidad-Precio'}
                description={
                  isEn
                    ? 'Strong digestibility and reliable everyday nutrition at an accessible price point.'
                    : 'Buena asimilación y digestibilidad a precios razonables para sostenimiento regular.'
                }
                icon={<TrendingUp className="w-4 h-4 text-amber-700 dark:text-amber-400" />}
                accent="blue"
                brands={brandsByTier.excellent_value}
                isExpanded={expandedTiers.excellent_value}
                onToggle={() => toggleTier('excellent_value')}
                isEn={isEn}
              />

              {/* ACORDEÓN 4: ECONÓMICAS ACEPTABLES / BUDGET-FRIENDLY */}
              <TierAccordion
                title={isEn ? 'Budget-Friendly Everyday' : 'Económicas Aceptables'}
                badgeText={isEn ? '💰 Budget-Friendly' : '💰 Económica Aceptable'}
                description={
                  isEn
                    ? 'Accessible grocery-store options. We recommend upgrading bowls with unsalted bone broth or a cooked egg.'
                    : 'Opciones de bajo costo comercial. Recomendamos complementar con caldo de huesos o huevo.'
                }
                icon={<Wallet className="w-4 h-4 text-stone-700 dark:text-stone-300" />}
                accent="stone"
                brands={brandsByTier.budget_friendly}
                isExpanded={expandedTiers.budget_friendly}
                onToggle={() => toggleTier('budget_friendly')}
                isEn={isEn}
              />

              {/* ACORDEÓN 5: SOLO EMERGENCIAS */}
              {brandsByTier.emergency_only.length > 0 && (
                <TierAccordion
                  title={isEn ? 'Emergency Only' : 'Solo Emergencias'}
                  badgeText={isEn ? '⚠️ Emergency Only' : '⚠️ Solo Emergencia'}
                  description={
                    isEn
                      ? 'Short-term backup options only. Avoid relying on these as a permanent daily diet.'
                      : 'Marcas genéricas de emergencia. Evitar su uso continuo como alimento único.'
                  }
                  icon={<AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400" />}
                  accent="red"
                  brands={brandsByTier.emergency_only}
                  isExpanded={expandedTiers.emergency_only}
                  onToggle={() => toggleTier('emergency_only')}
                  isEn={isEn}
                />
              )}
            </>
          )}
        </div>
      )}

      {/* 4. VISTA DE DIETA MIXTA EN ACORDEONES */}
      {activeSubTab === 'mixed_diet' && (
        <div className="space-y-3">
          {/* ACORDEÓN 1: LAS 4 REGLAS CLÍNICAS DE ORO */}
          <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-3 mb-3 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('rules')}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
              aria-expanded={expandedMixed.rules}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 shrink-0 text-base">
                  📜
                </span>
                <div className="min-w-0 flex-1 flex flex-col items-start gap-1">
                  <h3 className="text-xs sm:text-sm font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                    {isEn ? 'The 4 Clinical Golden Rules' : 'Las 4 Reglas Clínicas de Oro'}
                  </h3>
                  <span className="text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 w-fit bg-emerald-700 text-white shadow-2xs border-emerald-800">
                    {isEn ? 'Timing, Ratios & Toppers' : 'Horarios, Proporciones & Mezclas'}
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 truncate hidden sm:block">
                    {isEn
                      ? 'Gastric pH and digestion-time fundamentals to prevent bloating, gas, and upset stomachs.'
                      : 'Fundamentos de pH y tiempos gástricos para evitar fermentación, gases y disbiosis.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  {expandedMixed.rules
                    ? isEn
                      ? 'HIDE'
                      : 'OCULTAR'
                    : isEn
                    ? 'SHOW'
                    : 'MOSTRAR'}
                </span>
                <div className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500">
                  {expandedMixed.rules ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </div>
            </button>

            {expandedMixed.rules && (
              <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-3">
                <p className="text-xs text-stone-600 dark:text-stone-400 sm:hidden">
                  {isEn
                    ? 'Gastric pH and digestion-time fundamentals to prevent bloating, gas, and upset stomachs.'
                    : 'Fundamentos de pH y tiempos gástricos para evitar fermentación, gases y disbiosis.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {mixedDietKnowledge.goldenRules.map((gr, idx) => (
                    <div
                      key={idx}
                      className="bg-[#FAF7F2] dark:bg-stone-900 border border-[#EDE5D8] dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-2 flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xl p-1.5 rounded-xl bg-white dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 shrink-0 shadow-3xs">
                            {gr.icon}
                          </span>
                          <span className="font-mono text-[11px] font-black text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800">
                            {isEn ? `RULE #${idx + 1}` : `REGLA #${idx + 1}`}
                          </span>
                        </div>

                        <h4 className="font-heading font-extrabold text-xs sm:text-sm text-stone-900 dark:text-stone-100 leading-snug">
                          {gr.rule.replace(/^(REGLA|RULE)\s*#\d+:\s*/i, '')}
                        </h4>

                        <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                          {gr.explanation}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ACORDEÓN 2: SEMÁFORO DE MEZCLAS SEGURAS */}
          <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-3 mb-3 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('trafficLight')}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
              aria-expanded={expandedMixed.trafficLight}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800 text-amber-800 dark:text-amber-300 shrink-0 text-base">
                  🚦
                </span>
                <div className="min-w-0 flex-1 flex flex-col items-start gap-1">
                  <h3 className="text-xs sm:text-sm font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                    {isEn ? 'Safe Mixing Traffic Light' : 'Semáforo de Mezclas Seguras'}
                  </h3>
                  <span className="text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 w-fit bg-amber-600 text-white shadow-2xs border-amber-700">
                    {isEn ? 'Gastric Compatibility' : 'Compatibilidad Gástrica'}
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 truncate hidden sm:block">
                    {isEn
                      ? 'See which combinations boost nutrient absorption and which ones trigger indigestion.'
                      : 'Identifica qué combinaciones potencian la absorción y cuáles producen indigestión.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  {expandedMixed.trafficLight
                    ? isEn
                      ? 'HIDE'
                      : 'OCULTAR'
                    : isEn
                    ? 'SHOW'
                    : 'MOSTRAR'}
                </span>
                <div className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500">
                  {expandedMixed.trafficLight ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </div>
            </button>

            {expandedMixed.trafficLight && (
              <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-3">
                <p className="text-xs text-stone-600 dark:text-stone-400 sm:hidden">
                  {isEn
                    ? 'See which combinations boost nutrient absorption and which ones trigger indigestion.'
                    : 'Identifica qué combinaciones potencian la absorción y cuáles producen indigestión.'}
                </p>

                <div className="space-y-3">
                  {mixedDietKnowledge.safeMixtures.map((mix, idx) => {
                    const isSafe = mix.safetyLevel === 'safe';
                    const isCaution = mix.safetyLevel === 'caution';
                    const isForbidden = mix.safetyLevel === 'forbidden';

                    return (
                      <div
                        key={idx}
                        className={`p-3.5 sm:p-4 rounded-xl border transition-all space-y-2 bg-[#FAF7F2] dark:bg-stone-900 ${
                          isSafe
                            ? 'border-emerald-300 dark:border-emerald-800/80'
                            : isCaution
                            ? 'border-amber-300 dark:border-amber-800/80'
                            : 'border-red-300 dark:border-red-800/80'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div className="flex items-center gap-2">
                            {isSafe && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                            )}
                            {isCaution && (
                              <HelpCircle className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                            )}
                            {isForbidden && (
                              <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                            )}
                            <h4 className="font-heading font-extrabold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
                              {mix.type}
                            </h4>
                          </div>

                          <span
                            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider self-start sm:self-auto border ${
                              isSafe
                                ? 'bg-emerald-700 text-white shadow-2xs border-emerald-800'
                                : isCaution
                                ? 'bg-amber-600 text-white shadow-2xs border-amber-700'
                                : 'bg-red-600 text-white shadow-2xs border-red-700'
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

                        <div className="text-xs text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-850 p-2.5 rounded-lg border border-stone-200/70 dark:border-stone-750 space-y-1">
                          <p>
                            <strong className="font-bold text-stone-900 dark:text-stone-100">
                              {isEn ? 'How to serve: ' : 'Cómo servir: '}
                            </strong>
                            {mix.howTo}
                          </p>
                          <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                            {mix.details}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ACORDEÓN 3: PROTOCOLO DE TRANSICIÓN GRADUAL (7 DÍAS) */}
          <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-3 mb-3 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => toggleMixedAccordion('transition')}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
              aria-expanded={expandedMixed.transition}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800 text-blue-800 dark:text-blue-300 shrink-0 text-base">
                  ⏱️
                </span>
                <div className="min-w-0 flex-1 flex flex-col items-start gap-1">
                  <h3 className="text-xs sm:text-sm font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
                    {isEn ? '7-Day Gradual Transition Protocol' : 'Protocolo de Transición (7 Días)'}
                  </h3>
                  <span className="text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 w-fit bg-blue-700 text-white shadow-2xs border-blue-800">
                    {isEn ? 'Step by Step' : 'Paso a Paso'}
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 truncate hidden sm:block">
                    {isEn
                      ? 'Official schedule to switch brands or introduce fresh food without digestive upset.'
                      : 'Cronograma oficial para cambiar de marca o introducir comida fresca sin diarreas.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  {expandedMixed.transition
                    ? isEn
                      ? 'HIDE'
                      : 'OCULTAR'
                    : isEn
                    ? 'SHOW'
                    : 'MOSTRAR'}
                </span>
                <div className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500">
                  {expandedMixed.transition ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </div>
              </div>
            </button>

            {expandedMixed.transition && (
              <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-3.5">
                <p className="text-xs text-stone-600 dark:text-stone-400 sm:hidden">
                  {isEn
                    ? 'Official schedule to switch brands or introduce fresh food without digestive upset.'
                    : 'Cronograma oficial para cambiar de marca o introducir comida fresca sin diarreas.'}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {/* Fase 1 */}
                  <div className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-750 bg-[#FAF7F2] dark:bg-stone-900 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                        {isEn ? 'Days 1 & 2' : 'Días 1 y 2'}
                      </span>
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                        {isEn ? '25% New' : '25% Nuevo'}
                      </span>
                    </div>
                    <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '25%' }} />
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400">
                      {isEn
                        ? `75% current food (${formatPortion(referenceDailyGrams * 0.75, lang)}) + 25% new food (${formatPortion(referenceDailyGrams * 0.25, lang)}).`
                        : `75% alimento habitual (${formatPortion(referenceDailyGrams * 0.75, lang)}) + 25% alimento nuevo (${formatPortion(referenceDailyGrams * 0.25, lang)}).`}
                    </p>
                  </div>

                  {/* Fase 2 */}
                  <div className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-750 bg-[#FAF7F2] dark:bg-stone-900 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                        {isEn ? 'Days 3 & 4' : 'Días 3 y 4'}
                      </span>
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                        {isEn ? '50% New' : '50% Nuevo'}
                      </span>
                    </div>
                    <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '50%' }} />
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400">
                      {isEn
                        ? `50% current food (${formatPortion(referenceDailyGrams * 0.5, lang)}) + 50% new food (${formatPortion(referenceDailyGrams * 0.5, lang)}).`
                        : `50% alimento habitual (${formatPortion(referenceDailyGrams * 0.5, lang)}) + 50% alimento nuevo (${formatPortion(referenceDailyGrams * 0.5, lang)}).`}
                    </p>
                  </div>

                  {/* Fase 3 */}
                  <div className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-750 bg-[#FAF7F2] dark:bg-stone-900 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                        {isEn ? 'Days 5 & 6' : 'Días 5 y 6'}
                      </span>
                      <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                        {isEn ? '75% New' : '75% Nuevo'}
                      </span>
                    </div>
                    <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '75%' }} />
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400">
                      {isEn
                        ? `25% current food (${formatPortion(referenceDailyGrams * 0.25, lang)}) + 75% new food (${formatPortion(referenceDailyGrams * 0.75, lang)}).`
                        : `25% alimento habitual (${formatPortion(referenceDailyGrams * 0.25, lang)}) + 75% alimento nuevo (${formatPortion(referenceDailyGrams * 0.75, lang)}).`}
                    </p>
                  </div>

                  {/* Fase 4 */}
                  <div className="p-3.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/30 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200">
                        {isEn ? 'Day 7+' : 'Día 7 en adelante'}
                      </span>
                      <span className="text-xs font-black text-emerald-800 dark:text-emerald-300">
                        {isEn ? '100% New' : '100% Nuevo'}
                      </span>
                    </div>
                    <div className="w-full bg-emerald-200 dark:bg-emerald-900 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '100%' }} />
                    </div>
                    <p className="text-[11px] text-emerald-950 dark:text-emerald-200 font-medium">
                      {isEn
                        ? `100% new diet (${formatPortion(referenceDailyGrams, lang)}/day est.). Gut flora fully adapted.`
                        : `100% alimento nuevo (${formatPortion(referenceDailyGrams, lang)}/día ref.). Flora intestinal adaptada.`}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF7F2] dark:bg-stone-850 border border-stone-200/80 dark:border-stone-750 text-xs text-stone-700 dark:text-stone-300 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>{isEn ? 'Veterinary Tip:' : 'Pauta Veterinaria:'}</strong>{' '}
                    {isEn
                      ? 'If you notice soft stools at any stage, do not move to the next ratio—hold the current proportion for 2 extra days until stools firm up.'
                      : 'Si notas heces blandas en cualquier fase, no avances a la siguiente: mantén esa misma proporción durante 2 días adicionales hasta que las deposiciones se normalicen.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Componente Acordeón Bento por Categoría de Marcas
interface TierAccordionProps {
  title: string;
  badgeText: string;
  description: string;
  icon: React.ReactNode;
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
  icon,
  accent,
  brands,
  isExpanded,
  onToggle,
  isEn,
}) => {
  if (brands.length === 0) return null;

  const headerBorders = {
    amber: 'border-amber-200/90 dark:border-amber-900/70',
    emerald: 'border-emerald-200/90 dark:border-emerald-900/70',
    blue: 'border-blue-200/90 dark:border-blue-900/70',
    stone: 'border-stone-200/90 dark:border-stone-800',
    red: 'border-red-200/90 dark:border-red-900/70',
  };

  const badgeStyles = {
    amber: 'bg-emerald-700 text-white shadow-2xs border-emerald-800',
    emerald: 'bg-teal-700 text-white shadow-2xs border-teal-800',
    blue: 'bg-amber-600 text-white shadow-2xs border-amber-700',
    stone: 'bg-stone-600 text-white shadow-2xs border-stone-700',
    red: 'bg-red-600 text-white shadow-2xs border-red-700',
  };

  const countLabel = isEn
    ? `${brands.length} ${brands.length === 1 ? 'brand' : 'brands'}`
    : `${brands.length} ${brands.length === 1 ? 'marca' : 'marcas'}`;

  return (
    <div
      className={`rounded-2xl border bg-white dark:bg-[#1a231d] shadow-2xs overflow-hidden transition-all ${headerBorders[accent]}`}
    >
      {/* Cabecera del acordeón */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-stone-50/70 dark:hover:bg-stone-800/50 transition-colors text-left cursor-pointer"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="p-2 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200/70 dark:border-stone-700 shrink-0">
            {icon}
          </span>
          <div className="min-w-0 flex-1 flex flex-col items-start gap-1">
            <h3 className="text-xs sm:text-base font-heading font-extrabold text-stone-900 dark:text-stone-100 leading-snug">
              {title}
            </h3>
            <span
              className={`text-[9.5px] sm:text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 w-fit ${badgeStyles[accent]}`}
            >
              {badgeText}
            </span>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 truncate hidden sm:block">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 shrink-0">
            <span className="sm:hidden">{brands.length}</span>
            <span className="hidden sm:inline">{countLabel}</span>
          </span>
          <div className="p-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* Contenido Desplegable */}
      {isExpanded && (
        <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-stone-100 dark:border-stone-800 space-y-3.5">
          <p className="text-xs text-stone-600 dark:text-stone-400 sm:hidden pt-2">{description}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-2">
            {brands.map((brand) => (
              <BrandCard key={brand.id} brand={brand} isEn={isEn} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Tarjeta Individual de Marca Bento
const BrandCard: React.FC<{ brand: PetFoodBrand; isEn: boolean }> = ({ brand, isEn }) => {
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
    <div className="bg-[#FAF7F2] dark:bg-stone-900 border border-[#EDE5D8] dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-3 hover:border-stone-300 dark:hover:border-stone-700 transition-all flex flex-col justify-between">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-heading font-extrabold text-xs sm:text-sm text-stone-900 dark:text-stone-100 leading-snug">
            {brand.name}
          </h4>
          <span
            className="text-[9px] font-mono font-extrabold px-1.5 py-0.5 rounded-md bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 shrink-0"
            title={petBadgeLabel}
          >
            {brand.appliesTo === 'both' ? '🐶🐱' : brand.appliesTo === 'dog' ? '🐶' : '🐱'}
          </span>
        </div>

        {/* Proteína */}
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
            {isEn ? 'Primary Protein Source' : 'Fuente de Proteína'}
          </span>
          <p className="text-xs text-stone-800 dark:text-stone-200 font-medium leading-snug line-clamp-2">
            {brand.proteinSource}
          </p>
        </div>

        {/* Ventajas */}
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
            {isEn ? 'Clinical Highlights' : 'Ventajas Clínicas'}
          </span>
          <p className="text-xs text-stone-600 dark:text-stone-300 leading-snug line-clamp-2">
            {brand.pros}
          </p>
        </div>
      </div>

      {/* Pauta Dieta Mixta con BARF */}
      <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 space-y-0.5 bg-white dark:bg-stone-850 p-2.5 rounded-xl border border-stone-200/60 dark:border-stone-750">
        <span className="text-[10px] font-bold text-stone-700 dark:text-stone-300 flex items-center gap-1">
          {isEn ? '🥩 Fresh / BARF Mixing Guide:' : '🥩 Mix con Alimento Natural:'}
        </span>
        <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
          {brand.mixGuidelines}
        </p>
      </div>
    </div>
  );
};

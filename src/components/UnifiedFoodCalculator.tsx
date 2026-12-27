import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  Activity,
  Calendar,
  CheckCircle2,
  Droplets,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { CountryFlag, FlagCode } from './CountryFlag';
import { useLanguage } from '../context/LanguageContext';
import { displayPortionValue, portionUnit, weightUnit, KG_TO_LB } from '../utils/units';

interface Props {
  dailyGrams?: number;
  kibbleDailyGrams?: number;
  barfDailyGrams?: number;
  petName: string;
  petType?: 'dog' | 'cat';
  selectedDiet?: 'kibble' | 'mixed' | 'barf';
  onDietChange?: (diet: 'kibble' | 'mixed' | 'barf') => void;
  /** Distilled layout: zero card-in-card, omits redundant ration hero when shown above. */
  distilled?: boolean;
}

interface CurrencyConfig {
  code: string;
  symbol: string;
  flagCode: FlagCode;
  defaultKibblePrice: number;
  defaultFreshPricePerUnit: number;
}

const CURRENCIES_ES: Record<string, CurrencyConfig> = {
  COP: { code: 'COP', symbol: '$', flagCode: 'CO', defaultKibblePrice: 180000, defaultFreshPricePerUnit: 12000 },
  MXN: { code: 'MXN', symbol: '$', flagCode: 'MX', defaultKibblePrice: 850, defaultFreshPricePerUnit: 95 },
  ARS: { code: 'ARS', symbol: '$', flagCode: 'AR', defaultKibblePrice: 45000, defaultFreshPricePerUnit: 4800 },
  CLP: { code: 'CLP', symbol: '$', flagCode: 'CL', defaultKibblePrice: 42000, defaultFreshPricePerUnit: 4500 },
  PEN: { code: 'PEN', symbol: 'S/', flagCode: 'PE', defaultKibblePrice: 160, defaultFreshPricePerUnit: 18 },
  PLN: { code: 'PLN', symbol: 'zł', flagCode: 'PL', defaultKibblePrice: 180, defaultFreshPricePerUnit: 24 },
  EUR: { code: 'EUR', symbol: '€', flagCode: 'EU', defaultKibblePrice: 42, defaultFreshPricePerUnit: 5.5 },
  USD: { code: 'USD', symbol: '$', flagCode: 'US', defaultKibblePrice: 45, defaultFreshPricePerUnit: 6 },
};

const CURRENCIES_EN: Record<string, CurrencyConfig> = {
  USD: { code: 'USD', symbol: '$', flagCode: 'US', defaultKibblePrice: 65, defaultFreshPricePerUnit: 3.5 },
  EUR: { code: 'EUR', symbol: '€', flagCode: 'EU', defaultKibblePrice: 58, defaultFreshPricePerUnit: 3.2 },
  PLN: { code: 'PLN', symbol: 'zł', flagCode: 'PL', defaultKibblePrice: 180, defaultFreshPricePerUnit: 12 },
  GBP: { code: 'GBP', symbol: '£', flagCode: 'GB', defaultKibblePrice: 52, defaultFreshPricePerUnit: 3.0 },
  CAD: { code: 'CAD', symbol: '$', flagCode: 'CA', defaultKibblePrice: 85, defaultFreshPricePerUnit: 4.5 },
  AUD: { code: 'AUD', symbol: '$', flagCode: 'AU', defaultKibblePrice: 95, defaultFreshPricePerUnit: 5.0 },
  COP: { code: 'COP', symbol: '$', flagCode: 'CO', defaultKibblePrice: 180000, defaultFreshPricePerUnit: 5500 },
};

// Formato de números habitual de cada moneda (en inglés siempre se usa en-US)
const CURRENCY_LOCALE_ES: Record<string, string> = {
  COP: 'es-CO', MXN: 'es-MX', ARS: 'es-AR', CLP: 'es-CL', PEN: 'es-PE', PLN: 'pl-PL', EUR: 'es-ES', USD: 'en-US',
};

const CURRENCY_STORAGE_KEY = 'nutripet_preferred_currency_v1';

const EUROZONE_TIMEZONES = new Set([
  'Europe/Madrid', 'Europe/Berlin', 'Europe/Paris', 'Europe/Rome',
  'Europe/Amsterdam', 'Europe/Brussels', 'Europe/Vienna', 'Europe/Lisbon',
  'Europe/Dublin', 'Europe/Helsinki', 'Europe/Athens', 'Europe/Luxembourg',
  'Europe/Bratislava', 'Europe/Ljubljana', 'Europe/Tallinn', 'Europe/Riga',
  'Europe/Vilnius', 'Europe/Zagreb', 'Europe/Malta', 'Europe/Nicosia',
]);

const EUROZONE_REGIONS = new Set([
  'ES', 'DE', 'FR', 'IT', 'NL', 'BE', 'AT', 'PT', 'IE', 'FI', 'GR',
  'LU', 'SK', 'SI', 'EE', 'LV', 'LT', 'HR', 'MT', 'CY',
]);

function detectRegionCurrency(available: Record<string, CurrencyConfig>, fallback: string): string {
  try {
    const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (saved && available[saved]) return saved;
  } catch {
    // ignore storage access issues
  }

  let detected: string | null = null;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Europe/Warsaw') detected = 'PLN';
    else if (tz === 'Europe/London') detected = 'GBP';
    else if (EUROZONE_TIMEZONES.has(tz)) detected = 'EUR';
    else if (tz === 'America/Bogota') detected = 'COP';
    else if (tz.startsWith('America/Mexico') || tz === 'America/Monterrey' || tz === 'America/Cancun' || tz === 'America/Tijuana') detected = 'MXN';
    else if (tz.startsWith('America/Argentina')) detected = 'ARS';
    else if (tz === 'America/Santiago') detected = 'CLP';
    else if (tz === 'America/Lima') detected = 'PEN';
    else if (tz.startsWith('Australia/')) detected = 'AUD';
    else if (tz === 'America/Toronto' || tz === 'America/Vancouver' || tz === 'America/Edmonton' || tz === 'America/Winnipeg' || tz === 'America/Halifax') detected = 'CAD';
    else if (tz.startsWith('America/New_York') || tz.startsWith('America/Chicago') || tz.startsWith('America/Denver') || tz.startsWith('America/Los_Angeles') || tz === 'America/Phoenix') detected = 'USD';

    if (!detected && typeof navigator !== 'undefined') {
      const locales = [...(navigator.languages || []), navigator.language].filter(Boolean);
      for (const loc of locales) {
        const upper = loc.toUpperCase();
        const region = upper.split(/[-_]/)[1] || '';
        if (upper === 'PL' || region === 'PL') { detected = 'PLN'; break; }
        if (region === 'GB') { detected = 'GBP'; break; }
        if (EUROZONE_REGIONS.has(region)) { detected = 'EUR'; break; }
        if (region === 'CO') { detected = 'COP'; break; }
        if (region === 'MX') { detected = 'MXN'; break; }
        if (region === 'AR') { detected = 'ARS'; break; }
        if (region === 'CL') { detected = 'CLP'; break; }
        if (region === 'PE') { detected = 'PEN'; break; }
        if (region === 'CA') { detected = 'CAD'; break; }
        if (region === 'AU') { detected = 'AUD'; break; }
        if (region === 'US') { detected = 'USD'; break; }
      }
    }
  } catch {
    // fallback safely
  }

  if (detected && available[detected]) return detected;
  return fallback;
}

const BAG_SIZES_ES = [3, 8, 12, 15, 18, 20];
const BAG_SIZES_EN = [6, 15, 25, 30, 35, 40];
const BATCH_SIZES_ES = [2, 5, 10, 15, 20];
const BATCH_SIZES_EN = [5, 10, 20, 30, 40];

export const UnifiedFoodCalculator: React.FC<Props> = ({
  dailyGrams,
  kibbleDailyGrams,
  barfDailyGrams,
  petName,
  selectedDiet = 'kibble',
  onDietChange,
  distilled = false
}) => {
  const { lang, isEn } = useLanguage();
  const currencies = isEn ? CURRENCIES_EN : CURRENCIES_ES;
  const fallbackCurrencyCode = isEn ? 'USD' : 'COP';
  const initialCurrencyCode = useMemo(
    () => detectRegionCurrency(currencies, fallbackCurrencyCode),
    [currencies, fallbackCurrencyCode]
  );

  const [activeView, setActiveView] = useState<'report' | 'settings'>('report');
  const [showMoistureTip, setShowMoistureTip] = useState<boolean>(false);
  const [selectedCurrency, setSelectedCurrency] = useState<string>(initialCurrencyCode);
  const [isCurrencyMenuOpen, setIsCurrencyMenuOpen] = useState<boolean>(false);
  const currencyMenuRef = useRef<HTMLDivElement>(null);
  const curr = currencies[selectedCurrency] || currencies[initialCurrencyCode] || currencies[fallbackCurrencyCode];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(e.target as Node)) {
        setIsCurrencyMenuOpen(false);
      }
    };
    if (isCurrencyMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCurrencyMenuOpen]);

  // Dieta activa
  const [currentDiet, setCurrentDiet] = useState<'kibble' | 'mixed' | 'barf'>(selectedDiet);

  useEffect(() => {
    if (selectedDiet) {
      setCurrentDiet(selectedDiet);
    }
  }, [selectedDiet]);

  // Factor de actividad clínica que sí altera el cálculo calórico
  const [activityFactor, setActivityFactor] = useState<'calm' | 'moderate' | 'active'>('moderate');

  // Parámetros de compra editables en la unidad del idioma activo (kg en ES, lb en EN)
  const [bagWeightUnitVal, setBagWeightUnitVal] = useState<number>(isEn ? 30 : 15);
  const [bagPrice, setBagPrice] = useState<number>(curr.defaultKibblePrice);
  const [freshPricePerUnit, setFreshPricePerUnit] = useState<number>(curr.defaultFreshPricePerUnit);
  const [freshBatchUnitVal, setFreshBatchUnitVal] = useState<number>(isEn ? 20 : 10);

  useEffect(() => {
    const nextCurrencies = isEn ? CURRENCIES_EN : CURRENCIES_ES;
    const nextFallback = isEn ? 'USD' : 'COP';
    const nextCode = nextCurrencies[selectedCurrency]
      ? selectedCurrency
      : detectRegionCurrency(nextCurrencies, nextFallback);
    const nextCurr = nextCurrencies[nextCode] || nextCurrencies[nextFallback];
    setSelectedCurrency(nextCode);
    setBagWeightUnitVal(isEn ? 30 : 15);
    setFreshBatchUnitVal(isEn ? 20 : 10);
    setBagPrice(nextCurr.defaultKibblePrice);
    setFreshPricePerUnit(nextCurr.defaultFreshPricePerUnit);
  }, [isEn]);

  const handleCurrencyChange = (newCode: string) => {
    setSelectedCurrency(newCode);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, newCode);
    } catch {
      // ignore storage access issues
    }
    const target = currencies[newCode];
    if (target) {
      setBagPrice(target.defaultKibblePrice);
      setFreshPricePerUnit(target.defaultFreshPricePerUnit);
    }
  };

  // Cálculo reactivo según la actividad física seleccionada (FEDIAF Factor)
  const multiplier = useMemo(() => {
    if (activityFactor === 'calm') return 0.88;
    if (activityFactor === 'active') return 1.15;
    return 1.0;
  }, [activityFactor]);

  const baseKibble = Math.max(1, Number(kibbleDailyGrams || dailyGrams || 178));
  const baseBarf = Math.max(1, Number(barfDailyGrams || Math.round(baseKibble * 2.1)));

  const calculatedKibbleGrams = Math.round(baseKibble * multiplier);
  const calculatedBarfGrams = Math.round(baseBarf * multiplier);

  const mixedKibbleGrams = Math.round(calculatedKibbleGrams * 0.5);
  const mixedFreshGrams = Math.round(calculatedBarfGrams * 0.5);

  const activeDailyKibble = currentDiet === 'kibble' ? calculatedKibbleGrams : currentDiet === 'mixed' ? mixedKibbleGrams : 0;
  const activeDailyFresh = currentDiet === 'barf' ? calculatedBarfGrams : currentDiet === 'mixed' ? mixedFreshGrams : 0;

  const gramsPerDisplayUnit = isEn ? 453.59237 : 1000;
  const freshPricePerKg = isEn ? freshPricePerUnit * KG_TO_LB : freshPricePerUnit;

  let durationDaysInt = 0;
  let durationMonths = 0;
  let costPerDay = 0;
  let monthlyBudget = 0;

  if (currentDiet === 'kibble') {
    const totalGramsInBag = Math.max(1, bagWeightUnitVal) * gramsPerDisplayUnit;
    durationDaysInt = Math.max(1, Math.floor(totalGramsInBag / activeDailyKibble));
    durationMonths = Number((durationDaysInt / 30.4).toFixed(1));
    costPerDay = Number((bagPrice / durationDaysInt).toFixed(2));
    monthlyBudget = Number((costPerDay * 30.4).toFixed(2));
  } else if (currentDiet === 'mixed') {
    const totalGramsInBag = Math.max(1, bagWeightUnitVal) * gramsPerDisplayUnit;
    durationDaysInt = Math.max(1, Math.floor(totalGramsInBag / activeDailyKibble));
    durationMonths = Number((durationDaysInt / 30.4).toFixed(1));

    const kibbleCostDay = bagPrice / durationDaysInt;
    const freshCostDay = (activeDailyFresh / 1000) * freshPricePerKg;

    costPerDay = Number((kibbleCostDay + freshCostDay).toFixed(2));
    monthlyBudget = Number((costPerDay * 30.4).toFixed(2));
  } else {
    const totalFreshGrams = Math.max(1, freshBatchUnitVal) * gramsPerDisplayUnit;
    durationDaysInt = Math.max(1, Math.floor(totalFreshGrams / activeDailyFresh));
    durationMonths = Number((durationDaysInt / 30.4).toFixed(1));

    costPerDay = Number(((activeDailyFresh / 1000) * freshPricePerKg).toFixed(2));
    monthlyBudget = Number((costPerDay * 30.4).toFixed(2));
  }

  const today = new Date();
  const finishDate = new Date();
  finishDate.setDate(today.getDate() + durationDaysInt);

  const formattedFinishDate = finishDate.toLocaleDateString(isEn ? 'en-US' : 'es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handleDietSelect = (diet: 'kibble' | 'mixed' | 'barf') => {
    setCurrentDiet(diet);
    if (typeof onDietChange === 'function') {
      onDietChange(diet);
    }
  };

  const pUnit = portionUnit(lang);
  const wUnit = weightUnit(lang);
  const bagSizes = isEn ? BAG_SIZES_EN : BAG_SIZES_ES;
  const batchSizes = isEn ? BATCH_SIZES_EN : BATCH_SIZES_ES;
  const costDecimals = ['USD', 'CAD', 'GBP', 'AUD', 'EUR', 'PLN'].includes(curr.code) ? 2 : 0;
  const priceLocale = isEn ? 'en-US' : (CURRENCY_LOCALE_ES[curr.code] || 'es-CO');

  return (
    <div
      className={
        distilled
          ? 'bg-white/95 dark:bg-stone-900/90 border border-stone-900/10 dark:border-white/10 rounded-2xl p-4 sm:p-6 space-y-5 transition-all'
          : 'bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4 transition-all'
      }
    >

      {/* Cabecera sin textos cortados */}
      <div className="flex flex-wrap items-center justify-between pb-3.5 border-b border-stone-900/8 dark:border-white/10 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {!distilled && (
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-heading font-extrabold text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-tight">
              {distilled
                ? (isEn ? 'Bag Duration & Budget' : 'Duración del Saco y Presupuesto')
                : (isEn ? 'Nutrition & Budget' : 'Diagnóstico Nutricional')}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {isEn ? `Food yield & real cost for ${petName}` : `Rendimiento y costo real de comida para ${petName}`}
            </p>
          </div>
        </div>

        {/* Selector de Moneda con banderas vectoriales SVG */}
        <div ref={currencyMenuRef} className="relative self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setIsCurrencyMenuOpen((prev) => !prev)}
            aria-expanded={isCurrencyMenuOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-750 px-2.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 transition-colors cursor-pointer"
          >
            <CountryFlag code={curr.flagCode} className="w-4 h-3" />
            <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase hidden xs:inline">
              {isEn ? 'Currency:' : 'Moneda:'}
            </span>
            <span className="text-[11px] font-extrabold text-stone-800 dark:text-stone-200">
              {curr.code} ({curr.symbol})
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${isCurrencyMenuOpen ? 'rotate-180' : ''}`} />
          </button>

          {isCurrencyMenuOpen && (
            <div
              role="listbox"
              className="absolute right-0 top-full mt-1.5 w-36 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-xl z-40 p-1 space-y-0.5"
            >
              {Object.entries(currencies).map(([code, c]) => {
                const isSelected = code === selectedCurrency;
                return (
                  <button
                    key={code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      handleCurrencyChange(code);
                      setIsCurrencyMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-extrabold'
                        : 'text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    <CountryFlag code={c.flagCode} className="w-4 h-3" />
                    <span>{c.code} ({c.symbol})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Selector de Esquema de Alimentación (en modo distilled ya vive arriba en la banda protagonista) */}
      {!distilled && (
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-stone-100/80 dark:bg-stone-800/80 rounded-xl text-[11px] font-bold">
          <button
            type="button"
            onClick={() => handleDietSelect('kibble')}
            className={`py-2 px-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
              currentDiet === 'kibble'
                ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-2xs font-extrabold border border-stone-200/80 dark:border-stone-700'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            {isEn ? '🥣 Dry Kibble' : '🥣 Croquetas'}
          </button>
          <button
            type="button"
            onClick={() => handleDietSelect('mixed')}
            className={`py-2 px-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
              currentDiet === 'mixed'
                ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-2xs font-extrabold border border-stone-200/80 dark:border-stone-700'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            {isEn ? '🥩 Mixed Diet' : '🥩 Dieta Mixta'}
          </button>
          <button
            type="button"
            onClick={() => handleDietSelect('barf')}
            className={`py-2 px-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
              currentDiet === 'barf'
                ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-2xs font-extrabold border border-stone-200/80 dark:border-stone-700'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
            }`}
          >
            {isEn ? '🥗 100% Raw/BARF' : '🥗 100% BARF'}
          </button>
        </div>
      )}
{/* VISTA 1: REPORTE PRINCIPAL */}
      {activeView === 'report' ? (
        <div className="space-y-4 animate-fade-in">

          {/* Ración Diaria: 100% Croquetas */}
          {!distilled && currentDiet === 'kibble' && (
            <div className="py-2.5 px-3 sm:p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between">
              <div>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300 block">
                  {isEn ? 'Total Daily Portion' : 'Ración Diaria Total'}
                </span>
                <div className="text-lg sm:text-2xl font-black text-emerald-950 dark:text-emerald-200 font-tabular leading-tight">
                  <AnimatedCounter value={displayPortionValue(activeDailyKibble, lang)} decimals={isEn ? 1 : 0} />{' '}
                  <span className="text-[11px] sm:text-xs font-normal text-stone-500 font-sans">
                    {isEn
                      ? `${pUnit} / day (2 meals of ${displayPortionValue(activeDailyKibble / 2, lang)} ${pUnit})`
                      : `${pUnit} / día (2 tomas de ${Math.round(activeDailyKibble / 2)}${pUnit})`}
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[9px] sm:text-[10px] text-stone-400 block">{isEn ? 'Bag size' : 'Saco comprado'}</span>
                <span className="text-xs sm:text-sm font-bold font-tabular text-stone-800 dark:text-stone-200">{bagWeightUnitVal} {wUnit}</span>
              </div>
            </div>
          )}

          {/* Ración Diaria: Dieta Mixta Compacta (Ahorro del 50% de alto en móvil) */}
          {!distilled && currentDiet === 'mixed' && (
            <div className="grid grid-cols-2 gap-2">
              <div className="py-2 px-2.5 sm:p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 text-center flex flex-col justify-center">
                <span className="text-[9px] sm:text-[10px] font-bold text-emerald-800 dark:text-emerald-300 block uppercase tracking-tight">
                  {isEn ? '🥣 Kibble (50%)' : '🥣 Croquetas (50%)'}
                </span>
                <div className="my-0.5 leading-none">
                  <span className="text-base sm:text-xl font-black text-stone-900 dark:text-stone-100 font-tabular">
                    <AnimatedCounter value={displayPortionValue(activeDailyKibble, lang)} decimals={isEn ? 1 : 0} />
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-stone-600 dark:text-stone-300 ml-1">
                    {pUnit} / {isEn ? 'day' : 'día'}
                  </span>
                </div>
                <span className="text-[8.5px] sm:text-[9px] text-stone-500 leading-none">{isEn ? 'Dry food' : 'Pienso seco'}</span>
              </div>

              <div className="py-2 px-2.5 sm:p-3 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-center flex flex-col justify-center">
                <span className="text-[9px] sm:text-[10px] font-bold text-stone-700 dark:text-stone-300 block uppercase tracking-tight">
                  {isEn ? '🥩 Fresh Meat (50%)' : '🥩 Carne Fresca (50%)'}
                </span>
                <div className="my-0.5 leading-none">
                  <span className="text-base sm:text-xl font-black text-stone-900 dark:text-stone-100 font-tabular">
                    <AnimatedCounter value={displayPortionValue(activeDailyFresh, lang)} decimals={isEn ? 1 : 0} />
                  </span>
                  <span className="text-[10px] sm:text-xs font-bold text-stone-600 dark:text-stone-300 ml-1">
                    {pUnit} / {isEn ? 'day' : 'día'}
                  </span>
                </div>
                <span className="text-[8.5px] sm:text-[9px] text-stone-500 leading-none">{isEn ? 'Whole food' : 'Comida natural'}</span>
              </div>
            </div>
          )}

          {/* Ración Diaria: 100% BARF */}
          {!distilled && currentDiet === 'barf' && (
            <div className="py-2.5 px-3 sm:p-3.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
              <div>
                <span className="text-[9px] sm:text-[10px] uppercase font-bold text-stone-700 dark:text-stone-300 block">
                  {isEn ? 'Daily Fresh Portion' : 'Ración Diaria Fresca'}
                </span>
                <div className="text-lg sm:text-2xl font-black text-stone-900 dark:text-stone-100 font-tabular leading-tight">
                  <AnimatedCounter value={displayPortionValue(activeDailyFresh, lang)} decimals={isEn ? 1 : 0} />{' '}
                  <span className="text-[11px] sm:text-xs font-normal text-stone-500 font-sans">
                    {isEn
                      ? `${pUnit} / day (2 meals of ${displayPortionValue(activeDailyFresh / 2, lang)} ${pUnit})`
                      : `${pUnit} / día (2 tomas de ${Math.round(activeDailyFresh / 2)}${pUnit})`}
                  </span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[9px] sm:text-[10px] text-stone-400 block">{isEn ? 'Batch size' : 'Lote preparado'}</span>
                <span className="text-xs sm:text-sm font-bold font-tabular text-stone-800 dark:text-stone-200">{freshBatchUnitVal} {wUnit}</span>
              </div>
            </div>
          )}

          {/* Selector Rápido del Tamaño de Saco Real */}
          {currentDiet !== 'barf' ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-stone-400 font-semibold shrink-0">{isEn ? 'Your bag:' : 'Tu saco:'}</span>
              {bagSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setBagWeightUnitVal(size)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0 ${
                    bagWeightUnitVal === size
                      ? 'bg-[#143826] text-white shadow-2xs'
                      : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {size} {wUnit}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-stone-400 font-semibold shrink-0">{isEn ? 'Your batch:' : 'Tu lote:'}</span>
              {batchSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setFreshBatchUnitVal(size)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0 ${
                    freshBatchUnitVal === size
                      ? 'bg-[#143826] text-white shadow-2xs'
                      : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {size} {wUnit}
                </button>
              ))}
            </div>
          )}

          {/* Métricas de Presupuesto (en modo distilled: fila tipográfica abierta sin card-in-card) */}
          <div
            className={
              distilled
                ? 'grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-stone-900/10 dark:divide-white/10 py-3 border-y border-stone-900/8 dark:border-white/10'
                : 'grid grid-cols-3 gap-2'
            }
          >
            <div
              className={
                distilled
                  ? 'sm:pr-5 flex sm:block items-baseline justify-between'
                  : 'p-2.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 text-center'
              }
            >
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block sm:mb-1">
                {isEn ? 'Bag Duration' : 'Duración del Saco'}
              </span>
              <div className="text-right sm:text-left">
                <span className={`${distilled ? 'text-xl sm:text-2xl' : 'text-base'} font-extrabold text-stone-900 dark:text-stone-100 font-tabular block leading-tight`}>
                  <AnimatedCounter value={durationDaysInt} /> {isEn ? 'days' : 'días'}
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">~{durationMonths} {isEn ? 'months' : 'meses'}</span>
              </div>
            </div>

            <div
              className={
                distilled
                  ? 'sm:px-5 flex sm:block items-baseline justify-between border-t sm:border-t-0 border-stone-900/8 dark:border-white/10 pt-3 sm:pt-0'
                  : 'p-2.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 text-center'
              }
            >
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block sm:mb-1">
                {isEn ? 'Daily Cost' : 'Costo Diario'}
              </span>
              <div className="text-right sm:text-left">
                <span className={`${distilled ? 'text-xl sm:text-2xl text-emerald-700 dark:text-emerald-400' : 'text-base text-stone-900 dark:text-stone-100'} font-extrabold font-tabular block leading-tight`}>
                  {curr.symbol}<AnimatedCounter value={costDecimals > 0 ? costPerDay : Math.round(costPerDay)} decimals={costDecimals} locale={priceLocale} />
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">{isEn ? 'Est. spend' : 'Gasto diario'}</span>
              </div>
            </div>

            <div
              className={
                distilled
                  ? 'sm:pl-5 flex sm:block items-baseline justify-between border-t sm:border-t-0 border-stone-900/8 dark:border-white/10 pt-3 sm:pt-0'
                  : 'p-2.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 text-center'
              }
            >
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block sm:mb-1">
                {isEn ? 'Monthly Budget' : 'Presupuesto Mensual'}
              </span>
              <div className="text-right sm:text-left">
                <span className={`${distilled ? 'text-xl sm:text-2xl' : 'text-base'} font-extrabold text-stone-900 dark:text-stone-100 font-tabular block leading-tight`}>
                  {curr.symbol}<AnimatedCounter value={costDecimals > 0 ? monthlyBudget : Math.round(monthlyBudget)} decimals={costDecimals} locale={priceLocale} />
                </span>
                <span className="text-[11px] text-stone-500 dark:text-stone-400">{isEn ? '30.4 days' : '30.4 días'}</span>
              </div>
            </div>
          </div>

          {/* Fecha Estimada */}
          <div className={distilled ? 'text-xs text-stone-600 dark:text-stone-300 flex items-start sm:items-center gap-2' : 'p-2.5 rounded-xl bg-stone-50 dark:bg-stone-850 border border-stone-200/80 dark:border-stone-800 text-[11px] text-stone-700 dark:text-stone-300 flex items-center gap-2'}>
            <Calendar className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              {isEn ? (
                <>
                  Your {currentDiet === 'barf' ? `${freshBatchUnitVal} ${wUnit} batch` : `${bagWeightUnitVal} ${wUnit} bag`} will run out around <strong>{formattedFinishDate}</strong>.
                </>
              ) : (
                <>
                  {currentDiet === 'barf' ? `El lote de ${freshBatchUnitVal}${wUnit}` : `El saco de ${bagWeightUnitVal}${wUnit}`} se terminará aprox. el <strong>{formattedFinishDate}</strong>.
                </>
              )}
            </span>
          </div>

          {/* BOTÓN PARA AJUSTAR ACTIVIDAD Y PRECIOS */}
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            className="w-full py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isEn ? 'Adjust Activity Level & Food Prices' : 'Ajustar Actividad Física y Precios de Compra'}</span>
          </button>
        </div>
      ) : (

        /* VISTA 2: PANEL DE AJUSTES CLÍNICOS Y PRECIOS */
        <div className="space-y-4 animate-fade-in">
          {/* Actividad Física que sí cambia los gramos */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {isEn ? `${petName}’s Daily Activity Level` : `Nivel de Actividad Diaria de ${petName}`}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setActivityFactor('calm')}
                className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                  activityFactor === 'calm'
                    ? 'border-[#143826] dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold'
                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-stone-300 dark:hover:border-stone-600'
                }`}
              >
                <div className="text-sm mb-0.5">🛋️</div>
                <div className="text-xs font-bold">{isEn ? 'Low / Calm' : 'Sedentario'}</div>
                <div className="text-[9px] text-stone-500 dark:text-stone-400">{isEn ? '-12% calories' : '-12% calorías'}</div>
              </button>

              <button
                type="button"
                onClick={() => setActivityFactor('moderate')}
                className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                  activityFactor === 'moderate'
                    ? 'border-[#143826] dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold'
                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-stone-300 dark:hover:border-stone-600'
                }`}
              >
                <div className="text-sm mb-0.5">🐕</div>
                <div className="text-xs font-bold">{isEn ? 'Moderate' : 'Moderado'}</div>
                <div className="text-[9px] text-stone-500 dark:text-stone-400">{isEn ? 'Standard ration' : 'Ración normal'}</div>
              </button>

              <button
                type="button"
                onClick={() => setActivityFactor('active')}
                className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                  activityFactor === 'active'
                    ? 'border-[#143826] dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold'
                    : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-stone-300 dark:hover:border-stone-600'
                }`}
              >
                <div className="text-sm mb-0.5">⚡</div>
                <div className="text-xs font-bold">{isEn ? 'Very Active' : 'Muy Activo'}</div>
                <div className="text-[9px] text-stone-500 dark:text-stone-400">{isEn ? '+15% calories' : '+15% calorías'}</div>
              </button>
            </div>
          </div>

          {/* Precios de Compra */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isEn ? `Kibble Bag Price (${curr.code})` : `Precio Saco Croquetas (${curr.code})`}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">{curr.symbol}</span>
                <input
                  type="number"
                  value={bagPrice || ''}
                  onChange={(e) => setBagPrice(Math.max(0, Number(e.target.value)))}
                  className="w-full h-10 pl-7 pr-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold font-tabular text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {isEn ? `Fresh Meat per lb (${curr.code})` : `Precio x Kilo Carne Fresca (${curr.code})`}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">{curr.symbol}</span>
                <input
                  type="number"
                  step={isEn ? '0.1' : '1'}
                  value={freshPricePerUnit || ''}
                  onChange={(e) => setFreshPricePerUnit(Math.max(0, Number(e.target.value)))}
                  className="w-full h-10 pl-7 pr-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 font-bold font-tabular text-xs"
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveView('report')}
            className="w-full py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-black text-xs shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isEn ? 'Apply Changes & View Report' : 'Aplicar Cambios y Ver Reporte'}</span>
          </button>
        </div>
      )}

      {/* Nota didáctica bajo demanda (revelación progresiva, sin caja anidada) */}
      <div className="pt-3 border-t border-stone-900/8 dark:border-white/10">
        <button
          type="button"
          onClick={() => setShowMoistureTip((prev) => !prev)}
          aria-expanded={showMoistureTip}
          className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {isEn ? 'Why do kibble and BARF weights differ?' : '¿Por qué varían los gramos entre croquetas y BARF?'}
            </span>
          </span>
          <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${showMoistureTip ? 'rotate-180' : ''}`} />
        </button>
        {showMoistureTip && (
          <p className="mt-2 text-xs text-stone-600 dark:text-stone-400 leading-relaxed pl-5 animate-fade-in">
            {isEn ? (
              <>
                Dry kibble holds only <strong>8–10% moisture</strong> (concentrated calories), while fresh raw/cooked food is <strong>70–75% natural moisture</strong>. That’s why a fresh meal weighs more to deliver the exact same energy.
              </>
            ) : (
              <>
                Las croquetas contienen <strong>8–10% de agua</strong> (energía deshidratada), mientras que la comida natural tiene <strong>70–75% de agua biológica</strong>. Por eso el plato fresco pesa más para aportar la misma energía.
              </>
            )}
          </p>
        )}
      </div>

    </div>
  );
};
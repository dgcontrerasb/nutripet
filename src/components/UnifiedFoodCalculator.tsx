import React, { useEffect, useMemo, useRef, useState } from 'react';
import { meatAllergies, suggestFoods } from '../utils/ingredientSafety';
import { ChevronDown } from 'lucide-react';
import { CountryFlag, FlagCode } from './CountryFlag';
import { FoodPicture } from './FoodPicture';
import { CARD, LIST } from './salud/ui';
import { useLanguage } from '../context/LanguageContext';
import type { CalculationResult } from '../types';
import { getDailyTotals, type DietKind } from '../utils/mealPlan';
import { FRESH_PARTS, FreshBreakdown, FreshPart, FreshSource, daysOfFood, homeCostPerDay, packCostPerDay } from '../utils/foodCost';
import { KG_TO_LB, formatPortion, weightUnit } from '../utils/units';

interface Props {
  petName: string;
  petType: 'dog' | 'cat';
  result: CalculationResult;
  diet: DietKind;
  /** Alergias registradas: los ejemplos nunca las incluyen. */
  allergies?: string;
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
const PACK_SIZES_ES = [0.5, 1, 2, 5];
const PACK_SIZES_EN = [1, 2, 5, 10];
const DAYS_PER_MONTH = 30.4;
const PRICES_STORAGE_KEY = 'nutripet_food_prices_v1';
const SHOPPING_DAYS = [7, 15, 30];

/** Precio de ejemplo de cada parte frente al precio de ejemplo de la comida lista. */
const EXAMPLE_PART_FACTOR: FreshBreakdown = { bones: 0.6, muscle: 1.4, organs: 0.7, veggies: 0.5 };

/** Lo que la persona escribe. Se guarda solo en su dispositivo, por moneda y unidad. */
interface SavedPrices {
  bagSize?: number;
  bagPrices?: Record<string, number>;
  source?: FreshSource;
  packSize?: number;
  packPrices?: Record<string, number>;
  partPrices?: Partial<FreshBreakdown>;
}

function loadPrices(key: string): SavedPrices {
  try {
    const saved = JSON.parse(localStorage.getItem(PRICES_STORAGE_KEY) || '{}')?.[key];
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}

function savePrices(key: string, prices: SavedPrices) {
  try {
    const all = JSON.parse(localStorage.getItem(PRICES_STORAGE_KEY) || '{}') || {};
    localStorage.setItem(PRICES_STORAGE_KEY, JSON.stringify({ ...all, [key]: prices }));
  } catch {
    // Sin almacenamiento, los precios duran lo que dure la visita
  }
}

/** Entiende "180.000", "12,50" o "1,250.75"; sin decimales, todo separador es de miles. */
function parseAmount(text: string, decimals: number): number {
  const clean = text.replace(/[^\d.,]/g, '');
  if (decimals === 0) return Number(clean.replace(/[.,]/g, '')) || 0;
  const cut = Math.max(clean.lastIndexOf('.'), clean.lastIndexOf(','));
  if (cut < 0 || clean.length - cut - 1 > 2) return Number(clean.replace(/[.,]/g, '')) || 0;
  return Number(`${clean.slice(0, cut).replace(/[.,]/g, '')}.${clean.slice(cut + 1)}`) || 0;
}

const inputClass =
  'w-full rounded-xl border border-stone-400 dark:border-stone-600 bg-transparent py-2.5 text-base font-bold tabular-nums text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100';

interface AmountInputProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  placeholder?: string;
  symbol?: string;
  suffix?: string;
  decimals: number;
  locale: string;
  className?: string;
}

const AmountInput: React.FC<AmountInputProps> = ({ value, onChange, label, placeholder, symbol, suffix, decimals, locale, className = '' }) => {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = value > 0 ? value.toLocaleString(locale, { maximumFractionDigits: decimals }) : '';
  return (
    <div className={`relative ${className}`}>
      {symbol && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base text-stone-600 dark:text-stone-400">{symbol}</span>}
      <input
        type="text"
        inputMode={decimals ? 'decimal' : 'numeric'}
        aria-label={label}
        placeholder={placeholder}
        value={draft ?? shown}
        onFocus={e => {
          setDraft(shown);
          e.currentTarget.select();
        }}
        onChange={e => {
          setDraft(e.target.value);
          onChange(parseAmount(e.target.value, decimals));
        }}
        onBlur={() => setDraft(null)}
        onKeyDown={e => {
          if (e.key === 'Enter') e.currentTarget.blur();
        }}
        className={`${inputClass} ${symbol ? 'pl-9' : 'pl-3'} ${suffix ? 'pr-10' : 'pr-3'}`}
      />
      {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-stone-600 dark:text-stone-400">{suffix}</span>}
    </div>
  );
};

const pill = (active: boolean) =>
  `min-h-10 rounded-full border px-3.5 text-sm font-semibold tabular-nums cursor-pointer transition-colors ${
    active
      ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
      : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-500'
  }`;

interface PurchaseProps {
  sizes: number[];
  size: number;
  unit: string;
  price: number;
  sizeLabel: string;
  priceLabel: string;
  otherLabel: string;
  symbol: string;
  decimals: number;
  locale: string;
  onSize: (size: number) => void;
  onPrice: (price: number) => void;
}

/** Tamaño y precio de algo que se compra por paquete: un saco de croquetas o comida lista. */
const Purchase: React.FC<PurchaseProps> = ({ sizes, size, unit, price, sizeLabel, priceLabel, otherLabel, symbol, decimals, locale, onSize, onPrice }) => (
  <div className="space-y-3">
    <div role="group" aria-label={sizeLabel}>
      <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">{sizeLabel}</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {sizes.map(option => (
          <button key={option} type="button" aria-pressed={size === option} onClick={() => onSize(option)} className={pill(size === option)}>
            {option.toLocaleString(locale)} {unit}
          </button>
        ))}
        <AmountInput
          value={sizes.includes(size) ? 0 : size}
          onChange={value => value > 0 && onSize(value)}
          label={otherLabel}
          suffix={unit}
          decimals={2}
          locale={locale}
          placeholder={otherLabel}
          className="w-28"
        />
      </div>
    </div>
    <label className="block">
      <span className="text-sm font-semibold text-stone-800 dark:text-stone-200">{priceLabel}</span>
      <AmountInput value={price} onChange={onPrice} label={priceLabel} symbol={symbol} decimals={decimals} locale={locale} className="mt-1.5 max-w-56" />
    </label>
  </div>
);

const heading = 'font-heading text-lg font-extrabold text-stone-900 dark:text-stone-100';

export const UnifiedFoodCalculator: React.FC<Props> = ({ petName, petType, allergies, result, diet }) => {
  const { lang, isEn } = useLanguage();
  const currencies = isEn ? CURRENCIES_EN : CURRENCIES_ES;
  const fallbackCurrencyCode = isEn ? 'USD' : 'COP';
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => detectRegionCurrency(currencies, fallbackCurrencyCode));
  const [isCurrencyMenuOpen, setIsCurrencyMenuOpen] = useState(false);
  const currencyMenuRef = useRef<HTMLDivElement>(null);
  const [shoppingDays, setShoppingDays] = useState(SHOPPING_DAYS[0]);

  // Cada idioma tiene su lista: si la moneda elegida no está, se vuelve a detectar
  const code = currencies[selectedCurrency] ? selectedCurrency : detectRegionCurrency(currencies, fallbackCurrencyCode);
  const curr = currencies[code];
  const unit = weightUnit(lang);
  const pricesKey = `${code}_${unit}`;
  const [draftPrices, setDraftPrices] = useState<{ key: string; prices: SavedPrices } | null>(null);
  const stored = useMemo(() => loadPrices(pricesKey), [pricesKey]);
  const prices = draftPrices?.key === pricesKey ? draftPrices.prices : stored;
  const update = (patch: Partial<SavedPrices>) => {
    const next = { ...prices, ...patch };
    setDraftPrices({ key: pricesKey, prices: next });
    savePrices(pricesKey, next);
  };

  useEffect(() => {
    if (!isCurrencyMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!currencyMenuRef.current?.contains(e.target as Node)) setIsCurrencyMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isCurrencyMenuOpen]);

  const handleCurrencyChange = (newCode: string) => {
    setSelectedCurrency(newCode);
    setIsCurrencyMenuOpen(false);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, newCode);
    } catch {
      // ignore storage access issues
    }
  };

  const decimals = ['USD', 'CAD', 'GBP', 'AUD', 'EUR', 'PLN'].includes(code) ? 2 : 0;
  const locale = isEn ? 'en-US' : CURRENCY_LOCALE_ES[code] || 'es-CO';
  const round = (value: number) => Number(value.toFixed(decimals));
  const gramsPerUnit = isEn ? 1000 / KG_TO_LB : 1000;
  const money = (value: number) =>
    `${curr.symbol}${value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;

  const totals = getDailyTotals(result, diet);
  const kibbleGrams = totals.find(item => item.food === 'kibble')?.grams ?? 0;
  const freshGrams = totals.find(item => item.food === 'natural')?.grams ?? 0;
  const usesKibble = diet !== 'barf';
  const usesFresh = diet !== 'kibble';

  // Croquetas
  const defaultBag = isEn ? 30 : 15;
  const bagSize = prices.bagSize ?? defaultBag;
  const bagPrice = prices.bagPrices?.[bagSize] ?? round((curr.defaultKibblePrice / defaultBag) * bagSize);
  const bagDays = Math.max(1, Math.floor(daysOfFood(bagSize * gramsPerUnit, kibbleGrams)));

  // Comida natural
  const source = prices.source ?? 'ready';
  const packSize = prices.packSize ?? 1;
  const packPrice = prices.packPrices?.[packSize] ?? round(curr.defaultFreshPricePerUnit * packSize);
  const packDays = daysOfFood(packSize * gramsPerUnit, freshGrams);
  const packsPerMonth = Math.ceil((freshGrams * DAYS_PER_MONTH) / (packSize * gramsPerUnit));
  const partPrice = (part: FreshPart) =>
    prices.partPrices?.[part] ?? round(curr.defaultFreshPricePerUnit * EXAMPLE_PART_FACTOR[part]);

  const breakdown = result.barfBreakdown;
  const share = breakdown && breakdown.totalGrams > 0 ? freshGrams / breakdown.totalGrams : 0;
  const parts: FreshBreakdown = {
    bones: (breakdown?.meatyBonesGrams ?? 0) * share,
    muscle: (breakdown?.muscleMeatGrams ?? 0) * share,
    organs: (breakdown?.organsGrams ?? 0) * share,
    veggies: (breakdown?.vegetablesFruitsGrams ?? 0) * share
  };
  const percent = (part: FreshPart) => (freshGrams > 0 ? Math.round((parts[part] / freshGrams) * 100) : 0);

  const pricePerKg = Object.fromEntries(FRESH_PARTS.map(part => [part, (partPrice(part) * 1000) / gramsPerUnit])) as FreshBreakdown;
  const kibbleCost = usesKibble ? packCostPerDay(bagPrice, bagSize * gramsPerUnit, kibbleGrams) : 0;
  const freshCost = !usesFresh
    ? 0
    : source === 'ready'
      ? packCostPerDay(packPrice, packSize * gramsPerUnit, freshGrams)
      : homeCostPerDay(parts, pricePerKg, freshGrams);
  const costPerDay = kibbleCost + freshCost;

  const kibbleIsExample = usesKibble && prices.bagPrices?.[bagSize] === undefined;
  const freshIsExample =
    usesFresh &&
    (source === 'ready' ? prices.packPrices?.[packSize] === undefined : FRESH_PARTS.some(part => prices.partPrices?.[part] === undefined));
  const missingPrice =
    (usesKibble && bagPrice <= 0) || (usesFresh && (source === 'ready' ? packPrice <= 0 : FRESH_PARTS.some(part => partPrice(part) <= 0)));

  const finishDate = new Date();
  finishDate.setDate(finishDate.getDate() + bagDays);
  const finishText = finishDate.toLocaleDateString(isEn ? 'en-US' : 'es-ES', { day: 'numeric', month: 'long' });
  const days = (value: number) => {
    const shown = value >= 10 ? Math.floor(value) : Number(value.toFixed(1));
    return `${shown.toLocaleString(locale)} ${shown === 1 ? (isEn ? 'day' : 'día') : isEn ? 'days' : 'días'}`;
  };
  const bulk = (grams: number) => {
    if (grams < gramsPerUnit) return formatPortion(grams, lang);
    return `${(grams / gramsPerUnit).toLocaleString(locale, { maximumFractionDigits: 1 })} ${unit}`;
  };

  const meatsToAvoid = meatAllergies(allergies).join(', ');
  const avoid = meatsToAvoid && (isEn ? ` Avoid: ${meatsToAvoid} (allergy).` : ` Evita: ${meatsToAvoid} (alergia).`);
  const examplesOf = (text: string) => (text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}` : isEn ? 'One with no allergy on record' : 'Una que no le cause alergia');

  const partInfo: Record<FreshPart, { image: string; name: string; examples: string }> = {
    bones: {
      image: 'barf_huesos',
      name: isEn ? 'Raw meaty bones' : 'Huesos carnosos',
      examples: meatsToAvoid
        ? (isEn ? `From a meat that is safe for ${petName}. Always raw, never cooked.${avoid}` : `De una carne segura para ${petName}. Siempre crudos, nunca cocidos.${avoid}`)
        : (isEn ? 'Chicken necks or wings. Always raw, never cooked.' : 'Cuellos o alas de pollo. Siempre crudos, nunca cocidos.')
    },
    muscle: {
      image: 'barf_carne',
      name: isEn ? 'Boneless meat' : 'Carne sin hueso',
      examples: `${examplesOf(suggestFoods('protein', petType, allergies, lang, 3))}.`
    },
    organs: {
      image: 'barf_visceras',
      name: isEn ? 'Organs' : 'Vísceras',
      examples: `${isEn ? 'Half liver, half heart or gizzard.' : 'Mitad hígado, mitad corazón o molleja.'}${avoid}`
    },
    veggies: {
      image: 'barf_vegetales',
      name: isEn ? 'Vegetables and fruit' : 'Verduras y fruta',
      examples: `${examplesOf(suggestFoods('veg', petType, allergies, lang, 3))}${isEn ? ', blended.' : ', en puré.'}`
    }
  };

  const thirdMetric = usesKibble
    ? { label: isEn ? 'Your bag lasts' : 'El saco dura', value: days(bagDays), note: isEn ? `Until ${finishText}` : `Hasta el ${finishText}` }
    : source === 'ready'
      ? {
          label: isEn ? 'Packs per month' : 'Paquetes al mes',
          value: packsPerMonth.toLocaleString(locale),
          note: isEn ? `Each lasts ${days(packDays)}` : `Cada uno dura ${days(packDays)}`
        }
      : { label: isEn ? 'Food per month' : 'Comida al mes', value: bulk(freshGrams * DAYS_PER_MONTH), note: isEn ? `${formatPortion(freshGrams, lang)} per day` : `${formatPortion(freshGrams, lang)} al día` };

  const metrics = [
    { label: isEn ? 'Per month' : 'Al mes', value: money(round(costPerDay * DAYS_PER_MONTH)), note: '' },
    { label: isEn ? 'Per day' : 'Al día', value: money(round(costPerDay)), note: '' },
    thirdMetric
  ];
  const purchase = { unit, symbol: curr.symbol, decimals, locale, otherLabel: isEn ? 'Other' : 'Otro' };

  return (
    <section>
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-heading text-xl font-extrabold leading-tight text-stone-900 dark:text-stone-100">
          {isEn ? `What ${petName}’s food costs` : `Lo que cuesta la comida de ${petName}`}
        </h2>
        <div ref={currencyMenuRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setIsCurrencyMenuOpen(prev => !prev)}
            aria-expanded={isCurrencyMenuOpen}
            aria-haspopup="listbox"
            aria-label={isEn ? `Currency: ${code}` : `Moneda: ${code}`}
            className="flex min-h-10 items-center gap-1.5 rounded-xl border border-stone-300 dark:border-stone-700 px-2.5 text-sm font-bold text-stone-800 dark:text-stone-200 cursor-pointer hover:border-stone-500"
          >
            <CountryFlag code={curr.flagCode} className="w-5 h-3.5" />
            <span>{code}</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${isCurrencyMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          {isCurrencyMenuOpen && (
            <div role="listbox" className="absolute right-0 top-full z-40 mt-1.5 w-36 rounded-xl border border-stone-200 dark:border-stone-700 bg-[#ffffff] dark:bg-stone-900 p-1 shadow-xl">
              {Object.values(currencies).map(option => (
                <button
                  key={option.code}
                  type="button"
                  role="option"
                  aria-selected={option.code === code}
                  onClick={() => handleCurrencyChange(option.code)}
                  className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-sm font-semibold text-stone-800 dark:text-stone-200 cursor-pointer ${
                    option.code === code ? 'bg-stone-100 dark:bg-stone-800' : 'hover:bg-stone-50 dark:hover:bg-stone-800/60'
                  }`}
                >
                  <CountryFlag code={option.flagCode} className="w-5 h-3.5" />
                  <span>{option.code} ({option.symbol})</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <dl className={`mt-4 grid grid-cols-2 gap-x-4 gap-y-3 p-4 sm:grid-cols-3 ${CARD}`} aria-live="polite">
        {metrics.map(({ label, value, note }, index) => (
          <div key={label} className={index === 2 ? 'col-span-2 border-t border-stone-900/10 dark:border-white/10 pt-3 sm:col-span-1 sm:border-0 sm:pt-0' : ''}>
            <dt className="text-sm text-stone-700 dark:text-stone-300">{label}</dt>
            <dd className="font-heading text-2xl font-extrabold leading-tight tabular-nums text-stone-900 dark:text-stone-100">{value}</dd>
            {note && <dd className="text-sm text-stone-700 dark:text-stone-300">{note}</dd>}
          </div>
        ))}
      </dl>

      {(missingPrice || kibbleIsExample || freshIsExample) && (
        <p className="mt-3 border-l-2 border-amber-500 pl-3 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
          {missingPrice
            ? (isEn ? 'A price is missing, so the real cost is higher.' : 'Falta un precio, así que el costo real es mayor.')
            : (isEn ? 'These are sample prices. Enter what you pay to see your real cost.' : 'Son precios de ejemplo. Escribe lo que pagas tú para ver tu costo real.')}
        </p>
      )}

      {usesKibble && (
        <div className="mt-6">
          <h3 className={heading}>{isEn ? 'Kibble' : 'Croquetas'}{diet === 'mixed' && <span className="font-sans text-sm font-normal text-stone-600 dark:text-stone-400"> · {formatPortion(kibbleGrams, lang)} {isEn ? 'per day' : 'al día'}</span>}</h3>
          <div className="mt-2">
            <Purchase
              {...purchase}
              sizes={isEn ? BAG_SIZES_EN : BAG_SIZES_ES}
              size={bagSize}
              price={bagPrice}
              sizeLabel={isEn ? 'Which bag do you buy?' : '¿Qué saco compras?'}
              priceLabel={isEn ? `Price of the ${bagSize} ${unit} bag` : `Precio del saco de ${bagSize.toLocaleString(locale)} ${unit}`}
              onSize={size => update({ bagSize: size })}
              onPrice={price => update({ bagPrices: { ...prices.bagPrices, [bagSize]: price } })}
            />
          </div>
        </div>
      )}

      {usesFresh && (
        <div className={`mt-6 ${usesKibble ? 'border-t border-stone-900/10 dark:border-white/10 pt-6' : ''}`}>
          <h3 className={heading}>{diet === 'barf' ? (isEn ? 'Raw food (BARF)' : 'Comida cruda (BARF)') : isEn ? 'Natural food' : 'Comida natural'}<span className="font-sans text-sm font-normal text-stone-600 dark:text-stone-400"> · {formatPortion(freshGrams, lang)} {isEn ? 'per day' : 'al día'}</span></h3>
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 p-1" role="group" aria-label={isEn ? 'How do you get it?' : '¿Cómo la consigues?'}>
            {([
              ['ready', isEn ? 'I buy it ready' : 'La compro lista'],
              ['home', isEn ? 'I make it at home' : 'La preparo en casa']
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={source === id}
                onClick={() => update({ source: id })}
                className={`min-h-11 rounded-xl px-2 text-sm font-bold leading-tight cursor-pointer transition-colors ${
                  source === id
                    ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-[0_2px_6px_rgba(68,48,20,0.22)]'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {source === 'ready' && (
            <div className="mt-4">
              <Purchase
                {...purchase}
                sizes={isEn ? PACK_SIZES_EN : PACK_SIZES_ES}
                size={packSize}
                price={packPrice}
                sizeLabel={isEn ? 'How much is in each pack?' : '¿De cuánto es cada paquete?'}
                priceLabel={isEn ? `Price of the ${packSize} ${unit} pack` : `Precio del paquete de ${packSize.toLocaleString(locale)} ${unit}`}
                onSize={size => update({ packSize: size })}
                onPrice={price => update({ packPrices: { ...prices.packPrices, [packSize]: price } })}
              />
              <p className="mt-3 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {usesKibble && (isEn ? `You need about ${packsPerMonth} packs per month. ` : `Necesitas unos ${packsPerMonth} paquetes al mes. `)}
                {isEn
                  ? 'Look for “complete food” on the label. If it says “complementary”, it does not cover everything on its own.'
                  : 'Busca “alimento completo” en la etiqueta. Si dice “complementario”, no cubre todo por sí solo.'}
              </p>
            </div>
          )}

          <div className="mt-6">
            <h4 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{isEn ? 'It is not just meat' : 'No es solo carne'}</h4>
            <p className="mt-0.5 text-sm text-stone-700 dark:text-stone-300">
              {source === 'ready'
                ? (isEn ? `This is what a day of ${petName}’s BARF food contains.` : `Esto lleva un día de comida BARF de ${petName}.`)
                : (isEn ? `Enter what you pay per ${unit} for each part.` : 'Escribe lo que pagas por kilo de cada parte.')}
            </p>
            <ul className={`mt-3 px-4 ${CARD} ${LIST}`}>
              {FRESH_PARTS.map(part => (
                <li key={part} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 sm:flex-nowrap">
                  <FoodPicture foodId={partInfo[part].image} className="h-14 w-14 shrink-0" />
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{partInfo[part].name}</p>
                    <p className="text-sm font-semibold tabular-nums text-stone-800 dark:text-stone-200">
                      {formatPortion(parts[part], lang)} {isEn ? 'per day' : 'al día'} · {percent(part)}%
                    </p>
                    <p className="text-sm leading-snug text-stone-600 dark:text-stone-400">{partInfo[part].examples}</p>
                  </div>
                  {source === 'home' && (
                    <AmountInput
                      value={partPrice(part)}
                      onChange={price => update({ partPrices: { ...prices.partPrices, [part]: price } })}
                      label={isEn ? `Price per ${unit}: ${partInfo[part].name}` : `Precio por kilo: ${partInfo[part].name}`}
                      symbol={curr.symbol}
                      suffix={`/${unit}`}
                      decimals={decimals}
                      locale={locale}
                      className="ml-17 w-40 sm:ml-0"
                    />
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
              {petType === 'cat' && (
                <p>
                  <strong>{isEn ? 'Cats also need taurine. ' : 'Los gatos necesitan además taurina. '}</strong>
                  {isEn
                    ? 'Without it they can lose their sight or get heart disease. These parts do not guarantee enough: do not feed only this without a complete supplement for cats.'
                    : 'Sin ella pueden perder la vista o enfermar del corazón. Estas partes no aseguran la cantidad: no les des solo esto sin un suplemento completo para gatos.'}
                </p>
              )}
              {diet === 'barf' && (
                <p>
                  <strong>{isEn ? 'Raw food can carry bacteria. ' : 'La comida cruda puede llevar bacterias. '}</strong>
                  {isEn
                    ? 'Freezing does not kill them. Wash your hands, the bowl and surfaces, and avoid it if there are young children, pregnant women, older adults or anyone with low defenses at home.'
                    : 'Congelarla no las elimina. Lava manos, plato y superficies, y evítala si en casa hay niños pequeños, embarazadas, adultos mayores o personas con defensas bajas.'}
                </p>
              )}
            </div>
          </div>

          {source === 'home' && (
            <div className={`mt-5 p-4 ${CARD}`}>
              <h4 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{isEn ? 'Shopping list' : 'Lista de compras'}</h4>
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={isEn ? 'For how many days' : 'Para cuántos días'}>
                {SHOPPING_DAYS.map(option => (
                  <button key={option} type="button" aria-pressed={shoppingDays === option} onClick={() => setShoppingDays(option)} className={pill(shoppingDays === option)}>
                    {option} {isEn ? 'days' : 'días'}
                  </button>
                ))}
              </div>
              <ul className="mt-3 space-y-1.5 text-base text-stone-800 dark:text-stone-200">
                {FRESH_PARTS.map(part => (
                  <li key={part} className="flex justify-between gap-4">
                    <span>{partInfo[part].name}</span>
                    <strong className="shrink-0 tabular-nums">{bulk(parts[part] * shoppingDays)}</strong>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex justify-between gap-4 border-t border-stone-900/10 dark:border-white/10 pt-3 text-base font-extrabold text-stone-900 dark:text-stone-100">
                <span>{isEn ? 'Approximate cost' : 'Costo aproximado'}</span>
                <span className="tabular-nums">{money(round(freshCost * shoppingDays))}</span>
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

import { Language } from '../context/LanguageContext';

export const KG_TO_LB = 2.20462262;
export const G_TO_OZ = 0.03527396;
export const ML_TO_FL_OZ = 0.03381402;

export function kgToLb(kg: number): number {
  return Number((kg * KG_TO_LB).toFixed(1));
}

export function lbToKg(lb: number): number {
  return Number((lb / KG_TO_LB).toFixed(2));
}

export function gToOz(grams: number): number {
  return Number((grams * G_TO_OZ).toFixed(1));
}

export function mlToFlOz(ml: number): number {
  return Math.round(ml * ML_TO_FL_OZ);
}

export function weightUnit(lang: Language): 'kg' | 'lb' {
  return lang === 'en' ? 'lb' : 'kg';
}

export function portionUnit(lang: Language): 'g' | 'oz' {
  return lang === 'en' ? 'oz' : 'g';
}

export function waterUnit(lang: Language): 'ml' | 'fl oz' {
  return lang === 'en' ? 'fl oz' : 'ml';
}

export function displayWeightValue(weightKg: number, lang: Language): number {
  if (!weightKg || weightKg <= 0) return 0;
  return lang === 'en' ? kgToLb(weightKg) : Number(weightKg.toFixed(1));
}

export function formatWeight(weightKg: number, lang: Language): string {
  const val = displayWeightValue(weightKg, lang);
  return `${val} ${weightUnit(lang)}`;
}

export function displayPortionValue(grams: number, lang: Language): number {
  if (!grams || grams <= 0) return 0;
  return lang === 'en' ? gToOz(grams) : Math.round(grams);
}

export function formatPortion(grams: number, lang: Language): string {
  return `${displayPortionValue(grams, lang)} ${portionUnit(lang)}`;
}

export function formatWaterRange(minMl: number, maxMl: number, lang: Language): { text: string; unit: string } {
  if (lang === 'en') {
    return {
      text: `${mlToFlOz(minMl)}-${mlToFlOz(maxMl)}`,
      unit: 'fl oz',
    };
  }
  return {
    text: `${minMl}-${maxMl}`,
    unit: 'ml',
  };
}

/**
 * Converts a breed typicalWeight string like "25 - 36 kg" into "55 - 79 lb" in English.
 */
export function formatWeightRangeString(typicalWeightKgStr: string, lang: Language): string {
  if (lang !== 'en') return typicalWeightKgStr;
  const match = typicalWeightKgStr.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
  if (!match) return typicalWeightKgStr;
  const minLb = Math.round(parseFloat(match[1]) * KG_TO_LB);
  const maxLb = Math.round(parseFloat(match[2]) * KG_TO_LB);
  return `${minLb} - ${maxLb} lb`;
}

/**
 * Realistic clinical weight limits (in kg) by species.
 */
export const WEIGHT_LIMITS_KG: Record<'dog' | 'cat', { min: number; max: number }> = {
  cat: { min: 0.3, max: 18 },
  dog: { min: 0.5, max: 110 },
};

/**
 * Sanitizes raw decimal text allowing digits plus a single '.' or ',' separator.
 * Keeps intermediate typing states like "4." or "4," intact so the user never gets "45".
 */
export function sanitizeDecimalInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.,]/g, '');
  const firstSepIdx = cleaned.search(/[.,]/);
  if (firstSepIdx === -1) return cleaned;
  const intPart = cleaned.slice(0, firstSepIdx);
  const sep = cleaned[firstSepIdx];
  const decPart = cleaned.slice(firstSepIdx + 1).replace(/[.,]/g, '').slice(0, 2);
  return `${intPart}${sep}${decPart}`;
}

/**
 * Parses a decimal string accepting both '.' and ',' into a finite number (or null if empty/incomplete).
 */
export function parseDecimalInput(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.');
  if (!normalized || normalized === '.') return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

/**
 * Validates a weight (in kg) against realistic species bounds.
 * Returns a localized error message if out of range, or null if valid.
 */
export function validateWeightBySpecies(
  weightKg: number | null,
  type: 'dog' | 'cat',
  lang: Language
): string | null {
  const { min, max } = WEIGHT_LIMITS_KG[type];
  const minDisplay = lang === 'en' ? kgToLb(min) : min;
  const maxDisplay = lang === 'en' ? kgToLb(max) : max;
  const unit = weightUnit(lang);
  const speciesLabel =
    type === 'cat'
      ? lang === 'en'
        ? 'cats'
        : 'gatos'
      : lang === 'en'
        ? 'dogs'
        : 'perros';

  if (weightKg === null || weightKg <= 0) {
    return lang === 'en'
      ? `Enter a valid weight (${minDisplay}–${maxDisplay} ${unit}).`
      : `Ingresa un peso válido (${minDisplay}–${maxDisplay} ${unit}).`;
  }
  if (weightKg < min || weightKg > max) {
    return lang === 'en'
      ? `Realistic weight for ${speciesLabel}: ${minDisplay}–${maxDisplay} ${unit}.`
      : `Peso realista para ${speciesLabel}: ${minDisplay}–${maxDisplay} ${unit}.`;
  }
  return null;
}

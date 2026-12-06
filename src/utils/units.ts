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

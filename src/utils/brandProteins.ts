export type ProteinId = 'poultry' | 'lamb' | 'fish' | 'red' | 'egg';

export const normalizeText = (text: string): string =>
  text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const PROTEINS: Array<[ProteinId, RegExp]> = [
  ['poultry', /\b(pollos?|aves?|pavos?|patos?|faisan|gallina|chicken|poultry|turkey|duck|pheasant)\b/],
  ['lamb', /\b(corderos?|oveja|lamb)\b/],
  ['fish', /\b(pescados?|salmon|bacalao|trucha|atun|fish|whitefish|cod|trout|tuna)\b/],
  ['red', /\b(res|ternera|vaca|bufalo|venado|jabali|cerdo|reno|beef|veal|bison|venison|boar|pork|reindeer|kangaroo)\b/],
  ['egg', /\b(huevos?|eggs?)\b/]
];

/** Proteínas que la marca menciona en sus ingredientes. Vacío si no las detalla. */
export function proteinsOf(proteinSource: string): ProteinId[] {
  const text = normalizeText(proteinSource);
  return PROTEINS.filter(([, words]) => words.test(text)).map(([id]) => id);
}

/** Palabras que nombran el mismo alérgeno, tanto en la ficha como en los ingredientes. */
const ALLERGENS: Array<{ words: RegExp; meat: boolean }> = [
  { words: PROTEINS[0][1], meat: true },
  { words: PROTEINS[1][1], meat: true },
  { words: PROTEINS[2][1], meat: true },
  { words: /\b(res|ternera|vaca|beef|veal)\b/, meat: true },
  { words: /\b(cerdo|jabali|pork|boar)\b/, meat: true },
  { words: PROTEINS[4][1], meat: false },
  { words: /\b(maiz|corn)\b/, meat: false },
  { words: /\b(trigo|wheat|gluten)\b/, meat: false },
  { words: /\b(soya|soja|soy|soybean)\b/, meat: false },
  { words: /\b(arroz|rice)\b/, meat: false },
  { words: /\b(lacteos?|leche|queso|dairy|milk|cheese)\b/, meat: false }
];

export type AllergyRisk = 'mentions' | 'unspecified' | null;

/**
 * 'mentions': los ingredientes nombran algo a lo que la mascota es alérgica.
 * 'unspecified': tiene alergia a una carne y la marca no dice qué carnes lleva.
 */
export function allergyRisk(proteinSource: string, allergies?: string): AllergyRisk {
  const noted = normalizeText(allergies ?? '');
  const matching = ALLERGENS.filter(({ words }) => words.test(noted));
  if (matching.length === 0) return null;
  const text = normalizeText(proteinSource);
  if (matching.some(({ words }) => words.test(text))) return 'mentions';
  return matching.some(({ meat }) => meat) && proteinsOf(proteinSource).length === 0 ? 'unspecified' : null;
}

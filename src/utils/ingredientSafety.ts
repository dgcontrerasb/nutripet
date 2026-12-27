import type { PetType } from '../types';
import type { Language } from '../context/LanguageContext';
import { FOODS, foodLevel, type Food } from '../data/foodCatalog';

export interface EvaluatedBlockedItem {
  raw: string;
  food: Food;
  severity: 'mortal' | 'danger';
  /** No coincide exactamente: solo se parece a un alimento peligroso. */
  similar?: boolean;
  /** El alimento se permite cocido, pero lo escribieron crudo. */
  rawState?: boolean;
  /** Lo que quizá quiso escribir, si también se parece a un alimento permitido. */
  suggestion?: string;
}

export interface EvaluatedAllergyItem {
  raw: string;
  matchedAllergy: string;
}

export interface EvaluatedSafeItem {
  raw: string;
  ingredient: Food;
  /** Se reconoció por el sonido ("viseras"), no por la escritura exacta. */
  corrected?: boolean;
}

export interface UnknownItem {
  raw: string;
  suggestion?: string;
}

export interface IngredientSafetyReport {
  tokens: string[];
  blocked: EvaluatedBlockedItem[];
  allergies: EvaluatedAllergyItem[];
  safe: EvaluatedSafeItem[];
  unknown: UnknownItem[];
  proteins: EvaluatedSafeItem[];
  vegCarbs: EvaluatedSafeItem[];
  fatAddons: EvaluatedSafeItem[];
  /** Complementos que solo van en poca cantidad: vísceras, frutas, yogur… */
  small: EvaluatedSafeItem[];
  /** True only when there are zero blocked/allergy items and at least one verified safe ingredient. */
  canGenerate: boolean;
  /** True when user entered at least one blocked toxic item or registered allergen. */
  hasCriticalRisk: boolean;
  /** True when user entered safe ingredients but no main protein source. */
  missingProtein: boolean;
}

const isBlocked = (food: Food, petType: PetType): boolean => {
  const level = foodLevel(food, petType);
  return level === 'mortal' || level === 'danger';
};

export function normalizeText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Deja la palabra como suena: "viseras" y "vísceras", o "sanaoria" y "zanahoria", quedan iguales. */
function soundOf(word: string): string {
  return word
    .replace(/ph/g, 'f')
    .replace(/ch/g, '0')
    .replace(/sc(?=[ei])/g, 's')
    .replace(/c(?=[ei])/g, 's')
    .replace(/[zx]/g, 's')
    .replace(/qu/g, 'k')
    .replace(/[cq]/g, 'k')
    .replace(/v/g, 'b')
    .replace(/ll/g, 'y')
    .replace(/gu(?=[ei])/g, '1')
    .replace(/g(?=[ei])/g, 'j')
    .replace(/1/g, 'g')
    .replace(/h/g, '')
    .replace(/0/g, 'ch')
    .replace(/(.)\1+/g, '$1');
}

const isPluralOf = (word: string, singular: string): boolean => word === singular || word === `${singular}s` || word === `${singular}es`;

/** "uvitas" → "uva", "pollito" → "pollo". */
const withoutDiminutive = (word: string): string[] => {
  const match = word.match(/^(.{2,}?)c?it([oa])s?$/);
  return match ? [`${match[1]}${match[2]}`] : [];
};

interface Word {
  text: string;
  sounds: string[];
}

const toWord = (text: string): Word => ({ text, sounds: [text, ...withoutDiminutive(text)].map(soundOf) });

interface AliasEntry {
  food: Food;
  alias: string;
  words: Array<{ text: string; sound: string }>;
}

const ALIASES: AliasEntry[] = FOODS.flatMap((food) =>
  food.aliases.map((alias) => ({
    food,
    alias,
    words: alias.split(' ').map((text) => ({ text, sound: soundOf(text) })),
  }))
);

interface FoodMatch {
  food: Food;
  alias: string;
  start: number;
  length: number;
  exact: boolean;
  /** Solo coincide quitando el diminutivo ("zapallito" → "zapallo"). */
  shortened: boolean;
}

/** Alimentos nombrados en el texto. Una frase larga ("leche de coco") manda sobre la palabra suelta que contiene. */
function findFoods(words: Word[]): FoodMatch[] {
  const matches: FoodMatch[] = [];
  for (const { food, alias, words: aliasWords } of ALIASES) {
    for (let start = 0; start + aliasWords.length <= words.length; start++) {
      const slice = words.slice(start, start + aliasWords.length);
      if (!aliasWords.every((target, i) => slice[i].sounds.some((sound) => isPluralOf(sound, target.sound)))) continue;
      const exact = aliasWords.every(
        (target, i) => isPluralOf(slice[i].text, target.text) || slice[i].text === `${target.text.slice(0, -1)}ces`
      );
      const shortened = !aliasWords.every((target, i) => isPluralOf(slice[i].sounds[0], target.sound));
      matches.push({ food, alias, start, length: aliasWords.length, exact, shortened });
    }
  }
  return matches.filter(
    (a) =>
      !matches.some(
        (b) =>
          b.start <= a.start &&
          b.start + b.length >= a.start + a.length &&
          (b.length > a.length || (a.shortened && !b.shortened))
      )
  );
}

const NEGATIONS = new Set(['sin', 'no', 'ni', 'without']);
const AFTER_NEGATION = new Set(['la', 'el', 'los', 'las', 'de', 'any', 'added', 'agregar', 'nada']);
const RAW_WORD = /^(krud[oa]s?|raw)$/;

/** Palabras que describen la preparación o la cantidad y no cambian qué alimento es. */
const NEUTRAL_WORDS = new Set(
  (
    'de del la el los las un una unos unas en con al a y e o por para poco poquito poca algo muy mi su solo tengo quiero usar usando ' +
    'fresco fresca frescos frescas natural naturales organico organica casero casera cocido cocida cocidos cocidas cocinado cocinada ' +
    'hervido hervida hervidos hervidas vapor plancha horno horneado horneada asado asada tibio tibia frio fria congelado congelada ' +
    'magro magra magros magras limpio limpia lavado lavada pelado pelada pelados peladas deshuesado deshuesada desmenuzado desmenuzada ' +
    'molido molida picado picada picados picadas rallado rallada triturado triturada machacado machacada pure trozo trozos pedazo pedazos rodaja rodajas ' +
    'lomo filete filetes maduro madura entero entera agua supermercado crudo cruda crudos crudas ' +
    'gramo gramos g gr kg kilo kilos libra libras taza tazas cucharada cucharadas cucharadita cucharaditas media medio porcion ' +
    'the of with in and or some only using i have fresh cooked boiled steamed baked roasted plain lean ground homemade chopped diced grated ' +
    'mashed shredded minced boneless skinless seedless pitted peeled frozen raw cup cups piece pieces slice slices tablespoon teaspoon lb lbs oz organic unsalted free fillet'
  ).split(' ')
);

/** Alimentos conocidos sin respaldo veterinario claro: no se aprueban, pero tampoco se confunden con un tóxico parecido. */
const UNRATED_FOODS = [
  'yuca', 'mandioca', 'arracacha', 'frijol', 'frejol', 'poroto', 'judia', 'alubia', 'lenteja', 'garbanzo', 'haba', 'soya', 'soja', 'tofu',
  'pasta', 'fideo', 'espagueti', 'arepa', 'cebada', 'trigo', 'centeno', 'mijo', 'berenjena', 'pimenton', 'pimiento', 'pimento', 'perejil', 'cilantro',
  'albahaca', 'oregano', 'romero', 'nabo', 'rabano', 'alcachofa', 'guayaba', 'maracuya', 'granadilla', 'lulo', 'uchuva', 'mora', 'kiwi', 'higo',
  'granada', 'guanabana', 'pitahaya', 'curuba', 'curcuma', 'jengibre', 'canela', 'vinagre', 'carnoso', 'cassava', 'bean', 'lentil', 'chickpea', 'noodle',
  'barley', 'wheat', 'eggplant', 'parsley', 'ginger', 'cinnamon', 'fig', 'guava', 'turmeric',
].map(soundOf);

const isUnrated = (word: Word): boolean => UNRATED_FOODS.some((food) => word.sounds.some((sound) => isPluralOf(sound, food)));

/** Cambios de letra necesarios para pasar de una palabra a otra; intercambiar dos letras seguidas cuenta como uno. */
function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
      }
    }
  }
  return rows[a.length][b.length];
}

interface SimilarFood {
  food: Food;
  alias: string;
  distance: number;
}

/** Alimentos cuyo nombre de una sola palabra se parece a la escrita, del más al menos parecido. */
function findSimilar(word: Word): SimilarFood[] {
  if (NEUTRAL_WORDS.has(word.text) || isUnrated(word)) return [];
  const best = new Map<string, SimilarFood>();
  for (const { food, alias, words } of ALIASES) {
    if (words.length !== 1) continue;
    const target = words[0].sound;
    for (const sound of word.sounds) {
      const shortest = Math.min(sound.length, target.length);
      const allowed = shortest >= 7 ? 2 : shortest >= 4 ? 1 : 0;
      let distance = Math.min(editDistance(sound, target), editDistance(sound, `${target}s`));
      // Palabras pegadas o derivadas: "cebollaenpolvo", "chocolatada"
      if (distance > allowed && target.length >= 5 && sound.includes(target)) distance = allowed;
      if (allowed === 0 ? distance > 0 : distance > allowed) continue;
      const previous = best.get(food.id);
      if (!previous || distance < previous.distance) best.set(food.id, { food, alias, distance });
    }
  }
  return [...best.values()].sort((a, b) => a.distance - b.distance);
}

const LEADING_FILLER_REGEX =
  /^(?:tengo|con|solo|quiero|usar|usando|un poco de|algo de|i have|with|only|using|some)\s+/i;

export function tokenizeIngredientsInput(input: string): string[] {
  if (!input.trim()) return [];

  // Split by common list delimiters (commas, semicolons, newlines, slashes, plus, " y ", " e ", " and ", " & ")
  const roughParts = input
    .replace(/[\n\r;+|/]/g, ',')
    .split(',')
    .flatMap((part) => part.split(/\s+(?:y|e|and)\s+|\s*&\s*/i));

  const seen = new Set<string>();
  const tokens: string[] = [];

  for (const part of roughParts) {
    const cleaned = part.trim().replace(LEADING_FILLER_REGEX, '').trim();
    if (!cleaned) continue;
    const norm = normalizeText(cleaned) || cleaned;
    if (seen.has(norm)) continue;
    seen.add(norm);
    tokens.push(cleaned);
  }

  return tokens;
}

const toWords = (text: string): Word[] => normalizeText(text).split(' ').filter(Boolean).map(toWord);

const NO_ALLERGY = new Set(['ninguna', 'ninguno', 'no', 'none', 'n a', 'na', 'sin alergias', 'no tiene', 'no allergies', '']);

const ALLERGY_FAMILIES: Array<{ family: NonNullable<Food['allergen']>; words: string[] }> = [
  { family: 'fish', words: ['pescado', 'pez', 'fish'] },
  { family: 'poultry', words: ['ave', 'aves', 'poultry'] },
  { family: 'dairy', words: ['lacteo', 'lacteos', 'leche', 'lactosa', 'dairy', 'milk', 'lactose'] },
  { family: 'shellfish', words: ['marisco', 'mariscos', 'shellfish', 'seafood'] },
];

/** Alimentos que pueden venir de cualquier animal, según quien los compre: "caldo de pollo", "hígado de pollo", "pato". */
const FAMILY_PHRASES: Partial<Record<NonNullable<Food['allergen']>, string[]>> = {
  poultry: ['pollo', 'gallina', 'pavo', 'pato', 'chicken', 'hen', 'turkey', 'duck'],
  fish: ['pescado', 'salmon', 'fish'],
};

interface ParsedAllergy {
  raw: string;
  phrases: string[];
  foodIds: Set<string>;
  families: Set<string>;
}

function parsePetAllergies(allergiesText?: string): ParsedAllergy[] {
  if (NO_ALLERGY.has(normalizeText(allergiesText ?? ''))) return [];
  return tokenizeIngredientsInput(allergiesText ?? '')
    .filter((raw) => !NO_ALLERGY.has(normalizeText(raw)))
    .map((raw) => {
      const words = toWords(raw);
      const matches = findFoods(words);
      // Una alergia mal escrita ("poyo", "zalmon") también cuenta: aquí es mejor avisar de más
      const similar = matches.length > 0 ? [] : words.flatMap(findSimilar);
      const sounds = words.flatMap((word) => word.sounds);
      const families = ALLERGY_FAMILIES.filter(({ words: names }) => names.some((name) => sounds.includes(soundOf(name)))).map(({ family }) => family);
      return {
        raw,
        phrases: [normalizeText(raw), ...matches.map((match) => match.alias), ...families.flatMap((family) => FAMILY_PHRASES[family] ?? [])],
        foodIds: new Set([...matches, ...similar].map((match) => match.food.id)),
        families: new Set<string>(families),
      };
    });
}

const matchesAllergy = (allergy: ParsedAllergy, food: Food): boolean =>
  allergy.foodIds.has(food.id) || (food.allergen !== undefined && allergy.families.has(food.allergen));

/** La mascota tiene anotada una alergia a este alimento. */
export function foodHasAllergy(food: Food, allergiesText?: string): boolean {
  return parsePetAllergies(allergiesText).some((allergy) => matchesAllergy(allergy, food));
}

const MEATS = new Set(['pollo', 'pavo', 'res', 'cerdo', 'cordero_conejo_pato']);

/** Alergias a carnes, tal como se escribieron. Importan en lo que no dice de qué animal es: caldo, vísceras, huesos. */
export function meatAllergies(allergiesText?: string): string[] {
  const meats = FOODS.filter((food) => MEATS.has(food.id));
  return parsePetAllergies(allergiesText)
    .filter((allergy) => meats.some((food) => matchesAllergy(allergy, food)))
    .map((allergy) => allergy.raw);
}

/** No dice de qué animal es, así que puede llevar la carne a la que es alérgica. */
export const isMixedOrigin = (food: Food): boolean => food.id === 'caldo_casero' || food.id === 'visceras_higado' || food.id === 'corazon_molleja';

const SUGGESTIONS: Record<'protein' | 'veg' | 'oil', Array<[id: string, es: string, en: string]>> = {
  protein: [
    ['pollo', 'pechuga de pollo', 'chicken breast'],
    ['pavo', 'pavo', 'turkey'],
    ['res', 'carne magra de res', 'lean beef'],
    ['cordero_conejo_pato', 'cordero', 'lamb'],
    ['pescado_blanco', 'pescado blanco sin espinas', 'boneless white fish'],
    ['cerdo', 'cerdo magro bien cocido', 'fully cooked lean pork'],
  ],
  veg: [
    ['ahuyama_calabaza', 'auyama', 'pumpkin'],
    ['zanahoria', 'zanahoria', 'carrot'],
    ['calabacin', 'calabacín', 'zucchini'],
    ['pepino', 'pepino', 'cucumber'],
  ],
  oil: [
    ['aceite_oliva', 'aceite de oliva virgen', 'extra-virgin olive oil'],
    ['aceite_salmon', 'aceite de salmón', 'salmon oil'],
    ['aceite_coco', 'aceite de coco', 'coconut oil'],
  ],
};

/**
 * Lo que la app propone por su cuenta. Nunca incluye una alergia registrada ni un alimento de la misma
 * familia: con alergia al pollo tampoco propone pavo, porque pueden causar la misma reacción.
 * Devuelve '' si no queda nada seguro que proponer.
 */
export function suggestFoods(kind: keyof typeof SUGGESTIONS, petType: PetType, allergiesText: string | undefined, lang: Language, max: number): string {
  const allergies = parsePetAllergies(allergiesText);
  const allergic = (food: Food) => allergies.some((allergy) => matchesAllergy(allergy, food));
  const families = new Set(FOODS.filter((food) => food.allergen && allergic(food)).map((food) => food.allergen));
  const names = SUGGESTIONS[kind]
    .filter(([id]) => {
      const food = FOODS.find((item) => item.id === id);
      return food && foodLevel(food, petType) && !isBlocked(food, petType) && !allergic(food) && !(food.allergen && families.has(food.allergen));
    })
    .slice(0, max)
    .map(([, es, en]) => (lang === 'en' ? en : es));
  return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} ${lang === 'en' ? 'or' : 'o'} ${names[names.length - 1]}`;
}

export function evaluateCustomIngredients(
  input: string,
  petType: PetType,
  petAllergies?: string
): IngredientSafetyReport {
  const tokens = tokenizeIngredientsInput(input);
  const parsedAllergies = parsePetAllergies(petAllergies);

  const blocked: EvaluatedBlockedItem[] = [];
  const allergies: EvaluatedAllergyItem[] = [];
  const safe: EvaluatedSafeItem[] = [];
  const unknown: UnknownItem[] = [];

  for (const raw of tokens) {
    const words = toWords(raw);

    // "sin cebolla", "ni ajo", "onion free": la palabra negada no cuenta como ingrediente
    const negated = new Set<number>();
    words.forEach((word, i) => {
      if (NEGATIONS.has(word.text)) {
        negated.add(i);
        let next = i + 1;
        while (next < words.length && AFTER_NEGATION.has(words[next].text)) negated.add(next++);
        if (next < words.length) negated.add(next);
      } else if (word.text === 'free' && i > 0) {
        negated.add(i - 1);
      }
    });

    const isRaw = words.some((word, i) => !negated.has(i) && word.sounds.some((sound) => RAW_WORD.test(sound)));
    const matches = findFoods(words).filter(
      (match) => !negated.has(match.start) && !(match.food.unlessRaw && isRaw)
    );

    // 1. Lo tóxico va primero, siempre
    const toxic =
      matches.find((match) => foodLevel(match.food, petType) === 'mortal') ??
      matches.find((match) => isBlocked(match.food, petType));
    if (toxic) {
      blocked.push({ raw, food: toxic.food, severity: foodLevel(toxic.food, petType) as 'mortal' | 'danger' });
      continue;
    }
    const servedRaw = isRaw ? matches.find((match) => match.food.raw) : undefined;
    if (servedRaw) {
      blocked.push({ raw, food: servedRaw.food, severity: 'danger', rawState: true });
      continue;
    }

    // 2. Cada palabra que sobra puede ser un tóxico mal escrito
    const covered = new Set<number>(negated);
    findFoods(words).forEach((match) => {
      for (let i = match.start; i < match.start + match.length; i++) covered.add(i);
    });
    const leftovers = words
      .map((word, index) => ({ word, index }))
      .filter(({ word, index }) => !covered.has(index) && !NEUTRAL_WORDS.has(word.text) && !/^\d+$/.test(word.text));

    let similarToxic: SimilarFood | undefined;
    const fixed = words.map((word) => word.text);
    let fixable = leftovers.length > 0;
    for (const { word, index } of leftovers) {
      const similar = findSimilar(word);
      similarToxic ??= similar.find(({ food }) => isBlocked(food, petType));
      const allowed = similar.find(({ food }) => foodLevel(food, petType) && !isBlocked(food, petType));
      if (allowed) fixed[index] = allowed.alias;
      else fixable = false;
    }
    const suggestion = fixable ? fixed.join(' ') : undefined;
    if (similarToxic) {
      blocked.push({
        raw,
        food: similarToxic.food,
        severity: foodLevel(similarToxic.food, petType) as 'mortal' | 'danger',
        similar: true,
        suggestion,
      });
      continue;
    }

    // 3. Alergias registradas
    const norm = ` ${normalizeText(raw)} `;
    const matchedAllergy = parsedAllergies.find(
      (allergy) =>
        matches.some((match) => matchesAllergy(allergy, match.food)) ||
        allergy.phrases.some((phrase) => norm.includes(` ${phrase} `) || norm.includes(` ${phrase}s `))
    );
    if (matchedAllergy) {
      allergies.push({ raw, matchedAllergy: matchedAllergy.raw });
      continue;
    }

    // 4. Solo se aprueba si se entendió TODO lo escrito y hay dato para esta especie
    const understood =
      leftovers.length === 0 && matches.length > 0 && matches.every(({ food }) => foodLevel(food, petType) && food.recipe);
    if (!understood) {
      unknown.push({ raw, suggestion });
      continue;
    }
    for (const food of new Set(matches.map((match) => match.food))) {
      const corrected = matches.some((match) => match.food === food && !match.exact);
      safe.push({ raw, ingredient: food, ...(corrected && { corrected }) });
    }
  }

  const inSlot = (slot: Food['recipe']) => safe.filter((s) => s.ingredient.recipe === slot);
  const proteins = inSlot('protein');
  const hasCriticalRisk = blocked.length > 0 || allergies.length > 0;

  return {
    tokens,
    blocked,
    allergies,
    safe,
    unknown,
    proteins,
    vegCarbs: inSlot('veg_carb'),
    fatAddons: inSlot('fat_addon'),
    small: inSlot('small'),
    canGenerate: !hasCriticalRisk && safe.length > 0,
    hasCriticalRisk,
    missingProtein: safe.length > 0 && proteins.length === 0,
  };
}

export interface FoodSearchResult {
  /** Coinciden con lo escrito, aunque la palabra esté incompleta o mal escrita pero suene igual. */
  found: Food[];
  /** Solo se parecen: se muestran como "¿Quisiste decir…?". Los peligrosos van primero. */
  similar: Food[];
}

/** Búsqueda del Semáforo, con los mismos nombres que entiende Recetas. */
export function searchFoods(query: string, petType: PetType): FoodSearchResult {
  const words = toWords(query);
  const needle = normalizeText(query);
  if (!needle) return { found: [], similar: [] };
  const needleSound = needle.split(' ').map(soundOf).join(' ');

  const matches = findFoods(words);
  const matched = new Set(matches.map((match) => match.food));
  const available = FOODS.filter((food) => foodLevel(food, petType));
  // Lo conocemos, pero sin dato para esta especie: mejor decirlo que mostrar otro alimento parecido
  if (matched.size > 0 && !available.some((food) => matched.has(food))) return { found: [], similar: [] };

  const rank = (food: Food): number => {
    if (matched.has(food)) return 0;
    const names = food.name.map(normalizeText);
    if (names.some((name) => name.startsWith(needle))) return 1;
    const starts = ALIASES.some(
      (entry) => entry.food === food && needleSound.length > 1 && entry.words.map((word) => word.sound).join(' ').startsWith(needleSound)
    );
    if (starts) return 2;
    return names.some((name) => ` ${name}`.includes(` ${needle}`)) ? 3 : -1;
  };
  const danger = (food: Food) => (isBlocked(food, petType) ? 0 : 1);

  const found = available
    .map((food) => ({ food, order: rank(food) }))
    .filter(({ order }) => order >= 0)
    .sort((a, b) => a.order - b.order || danger(a.food) - danger(b.food))
    .map(({ food }) => food);
  const similar = [...new Set(words.filter((_, i) => !matches.some((m) => i >= m.start && i < m.start + m.length)).flatMap(findSimilar).map(({ food }) => food))]
    .filter((food) => foodLevel(food, petType) && !found.includes(food))
    .sort((a, b) => danger(a) - danger(b));
  return { found, similar };
}

export function getQuickChipIngredients(petType: PetType, allergiesText?: string): Record<'proteins' | 'vegCarbs' | 'fatAddons' | 'small', Food[]> {
  const noMixed = meatAllergies(allergiesText).length > 0;
  const valid = FOODS.filter(
    (food) =>
      food.chip && foodLevel(food, petType) && !isBlocked(food, petType) && !foodHasAllergy(food, allergiesText) && !(noMixed && isMixedOrigin(food))
  );
  return {
    proteins: valid.filter((i) => i.recipe === 'protein'),
    vegCarbs: valid.filter((i) => i.recipe === 'veg_carb'),
    fatAddons: valid.filter((i) => i.recipe === 'fat_addon'),
    small: valid.filter((i) => i.recipe === 'small'),
  };
}

export function getSafeIngredientLabel(food: Food, lang: Language): string {
  return (food.label ?? food.name)[lang === 'en' ? 1 : 0];
}

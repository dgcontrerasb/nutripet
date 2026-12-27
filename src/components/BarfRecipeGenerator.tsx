import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePets } from '../context/PetContext';
import { useLanguage, Language } from '../context/LanguageContext';
import {
  displayPortionValue,
  formatPortion,
  formatWeight,
  portionUnit,
  weightUnit,
} from '../utils/units';
import {
  evaluateCustomIngredients,
  getQuickChipIngredients,
  getSafeIngredientLabel,
  isMixedOrigin,
  meatAllergies,
  suggestFoods,
  IngredientSafetyReport,
} from '../utils/ingredientSafety';
import type { Food } from '../data/foodCatalog';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { FoodPicture } from './FoodPicture';
import { PageSheet, SHEET } from './PageSheet';
import { WhatsAppIcon } from './salud/BrandIcons';
import { CARD, CARD_TAP, LIST } from './salud/ui';
import { AlertTriangle, ArrowLeft, Ban, Check, ChevronRight, Copy, Plus, RefreshCw, ShieldAlert, Trash2 } from 'lucide-react';
import { calculatePetNutrition } from '../data';

/** Imagen de cada receta en /public/alimentos. */
const RECIPE_PICTURE: Record<string, string> = {
  'chicken-pumpkin-cooked': 'receta_pollo',
  'turkey-zucchini-cooked': 'receta_pavo',
  'beef-veggies-cooked': 'receta_res',
  'barf-classic-dog': 'receta_barf',
  'mixed-topper-kibble': 'receta_mixta',
};

const RECIPE_PARAM = 'receta';

interface Props {
  onOpenSubscriptionModal: () => void;
}

interface PresetRecipe {
  id: string;
  name: string;
  category: 'BARF' | 'Cocida' | 'Mixta';
  petType: 'dog' | 'cat' | 'both';
  description: string;
  cookingMethod: string;
  benefits: string[];
  ingredientBreakdown: { name: string; percentage: number; note?: string; isOil?: boolean }[];
  instructions: string[];
}

const PRESET_RECIPES_ES: PresetRecipe[] = [
  {
    id: 'chicken-pumpkin-cooked',
    name: 'Menú Esencial: Pechuga de Pollo y Auyama',
    category: 'Cocida',
    petType: 'both',
    description: 'Dieta suave de altísima digestibilidad, ideal para estómagos sensibles o iniciar en comida casera.',
    cookingMethod: 'Cocción al vapor o agua hirviendo sin sal ni condimentos.',
    benefits: ['Alta proteína magra de fácil absorción', 'Auyama rica en fibra para regular heces', 'Bajo en grasas'],
    ingredientBreakdown: [
      { name: 'Pechuga de Pollo (Sin piel ni hueso)', percentage: 63, note: 'Hervida 10 mins' },
      { name: 'Auyama / Calabaza', percentage: 25, note: 'Hervida y hecha puré' },
      { name: 'Zanahoria o Calabacín', percentage: 10, note: 'Rallado al vapor' },
      { name: 'Aceite de Oliva o Salmón', percentage: 2, note: 'Añadir en frío antes de servir', isOil: true },
    ],
    instructions: [
      'Corta la pechuga de pollo en cubos pequeños sin sal ni condimentos y ponla a hervir por 10-12 minutos.',
      'Cocina la auyama y la zanahoria al vapor hasta que estén muy suaves.',
      'Pisa la auyama para formar un puré y mezcla todos los ingredientes en el plato.',
      'Deja enfriar a temperatura ambiente y añade las gotas de aceite de oliva o salmón.',
    ],
  },
  {
    id: 'turkey-zucchini-cooked',
    name: 'Menú Vital: Pavo Magro, Calabacín y Arándanos',
    category: 'Cocida',
    petType: 'both',
    description: 'Rica en antioxidantes naturales y baja en alergenos. Excelente opción para mantenimiento.',
    cookingMethod: 'Salteado al agua o cocción lenta.',
    benefits: ['Antioxidantes de arándanos para inmunidad', 'Hidratación extra con calabacín', 'Proteína hipoalergénica'],
    ingredientBreakdown: [
      { name: 'Carne Molida de Pavo o Muslo', percentage: 65, note: 'Cocida al sartén sin aceite' },
      { name: 'Calabacín Verde', percentage: 20, note: 'Picado fino al vapor' },
      { name: 'Manzana (Sin semillas)', percentage: 10, note: 'En cuadritos' },
      { name: 'Arándanos Frescos o Congelados', percentage: 5, note: 'Machacados' },
    ],
    instructions: [
      'Cocina la carne de pavo molida en una sartén a fuego medio usando un chorrito de agua (sin sal).',
      'Agrega el calabacín rallado durante los últimos 3 minutos de cocción.',
      'Mezcla con la manzana picada (Asegúrate de retirar todas las semillas) y los arándanos machacados.',
      'Sirve a temperatura ambiente.',
    ],
  },
  {
    id: 'beef-veggies-cooked',
    name: 'Menú Fuerza: Ternera Magra y Zanahoria',
    category: 'Cocida',
    petType: 'dog',
    description: 'Aporte sustancioso de hierro, complejo B y aminoácidos esenciales para perritos activos.',
    cookingMethod: 'Cocción media al vapor.',
    benefits: ['Hierro hemínico de alta biodisponibilidad', 'Energía duradera para razas medianas y grandes', 'Fortalece masa muscular'],
    ingredientBreakdown: [
      { name: 'Carne Magra de Ternera o Res', percentage: 65, note: 'Magra sin exceso de gordura' },
      { name: 'Zanahoria', percentage: 20, note: 'Rallada o hervida' },
      { name: 'Espinacas o Acelga', percentage: 10, note: 'Hojas al vapor picadas' },
      { name: 'Sardina en agua (Opcional)', percentage: 5, note: 'Aporte de Omega 3 natural' },
    ],
    instructions: [
      'Cocina la carne de res magra al vapor o dorada ligeramente en agua por 5-8 minutos.',
      'Hierve las zanahorias y espinacas, luego pícalas muy fino.',
      'Mezcla la carne, los vegetales y media sardina desmenuzada en agua sin sal.',
      'Deja reposar antes de servir.',
    ],
  },
  {
    id: 'barf-classic-dog',
    name: 'Menú BARF Canino Tradicional (Modelo 80/10/10)',
    category: 'BARF',
    petType: 'dog',
    description: 'Dieta de alimentos crudos biológicamente apropiados formulada bajo la regla estándar BARF.',
    cookingMethod: 'Servido crudo y congelado antes al menos 3 días a -18°C.',
    benefits: ['Limpieza dental mecánica natural', 'Heces más pequeñas y firmes', 'Pelaje brillante'],
    ingredientBreakdown: [
      { name: 'Huesos Carnosos Crudos (Cuellos/Alas)', percentage: 50, note: 'NUNCA cocinados, siempre crudos' },
      { name: 'Carne Magra Muscular (Pollo/Res)', percentage: 30, note: 'Músculo crudo desmenuzado' },
      { name: 'Vísceras y Órganos (Hígado/Corazón)', percentage: 10, note: 'Hígado (5%) + Corazón/Molleja (5%)' },
      { name: 'Vegetales y Frutas Trituradas', percentage: 10, note: 'Auyama, zanahoria y manzana' },
    ],
    instructions: [
      'IMPORTANTE: Congela las carnes y huesos crudos de 3 a 5 días. Esto reduce parásitos, pero NO elimina bacterias como Salmonella: lávate las manos y limpia plato y superficies después de servir.',
      'Pesa los huesos carnosos crudos (ej: cuellos o carcasas de pollo desgrasadas). NUNCA los cocines porque se astillan.',
      'Tritura los vegetales en procesador para que el perro pueda absorber sus nutrientes.',
      'Mezcla la carne muscular, vísceras picadas y puré vegetal en el recipiente.',
    ],
  },
  {
    id: 'mixed-topper-kibble',
    name: 'Menú Mixto: Croqueta Seca + Topper Caldo y Pollo',
    category: 'Mixta',
    petType: 'both',
    description: 'Lo mejor de dos mundos: 60% de croquetas balanceadas + 40% de alimento fresco hidratante.',
    cookingMethod: 'Caldo de huesos sin sal + carne hervida sobre las croquetas habituales.',
    benefits: ['Aumenta la palatabilidad sin cambiar drásticamente la dieta', 'Hidratación extra para riñones', 'Económico y nutritivo'],
    ingredientBreakdown: [
      { name: 'Croquetas Secas Habituales', percentage: 60, note: 'Ración de su alimento concentrado' },
      { name: 'Pollo o Ternera Desmenuzada', percentage: 30, note: 'Hervida sin sal' },
      { name: 'Caldo Nutritivo de Pollo/Res', percentage: 10, note: 'Caldo casero sin cebolla ni ajo' },
    ],
    instructions: [
      'Sirve el 60% de la ración de croquetas diarias recomendada para tu mascota.',
      'Agrega encima el pollo desmenuzado recién cocido.',
      'Baña el plato con 2 a 3 cucharadas de caldo de huesos tibia sin condimentos para crear una salsa deliciosa.',
    ],
  },
];

const PRESET_RECIPES_EN: PresetRecipe[] = [
  {
    id: 'chicken-pumpkin-cooked',
    name: 'Essential Menu: Chicken Breast & Pumpkin',
    category: 'Cocida',
    petType: 'both',
    description: 'Gentle, ultra-digestible homemade meal, ideal for sensitive stomachs or transitioning to fresh food.',
    cookingMethod: 'Steamed or boiled in plain water without salt or seasonings.',
    benefits: ['High lean, easily absorbed protein', 'Fiber-rich pumpkin for healthy stools', 'Low in fat'],
    ingredientBreakdown: [
      { name: 'Chicken Breast (Skinless, boneless)', percentage: 63, note: 'Boiled for 10 mins' },
      { name: 'Pumpkin / Squash', percentage: 25, note: 'Boiled and mashed' },
      { name: 'Carrot or Zucchini', percentage: 10, note: 'Finely grated and steamed' },
      { name: 'Olive or Salmon Oil', percentage: 2, note: 'Drizzle raw before serving', isOil: true },
    ],
    instructions: [
      'Dice the skinless, boneless chicken breast without salt or seasonings and boil for 10–12 minutes.',
      'Steam the pumpkin and carrot until very soft.',
      'Mash the pumpkin into a puree and mix all ingredients together in the bowl.',
      'Let cool to room temperature and drizzle the olive or salmon oil on top.',
    ],
  },
  {
    id: 'turkey-zucchini-cooked',
    name: 'Vital Menu: Lean Turkey, Zucchini & Blueberries',
    category: 'Cocida',
    petType: 'both',
    description: 'Rich in natural antioxidants and low in common allergens. Great everyday maintenance option.',
    cookingMethod: 'Water-sautéed or gently slow-cooked.',
    benefits: ['Blueberry antioxidants for immune support', 'Extra hydration from zucchini', 'Gentle hypoallergenic protein'],
    ingredientBreakdown: [
      { name: 'Lean Ground Turkey or Thigh', percentage: 65, note: 'Pan-cooked in water, no oil' },
      { name: 'Green Zucchini', percentage: 20, note: 'Finely diced and steamed' },
      { name: 'Apple (Seedless)', percentage: 10, note: 'Finely diced, no core or seeds' },
      { name: 'Fresh or Frozen Blueberries', percentage: 5, note: 'Lightly mashed' },
    ],
    instructions: [
      'Cook the lean ground turkey in a skillet over medium heat with a splash of water (no salt).',
      'Stir in the grated zucchini during the last 3 minutes of cooking.',
      'Mix with finely diced apple (make sure all seeds and core are removed) and mashed blueberries.',
      'Serve at room temperature.',
    ],
  },
  {
    id: 'beef-veggies-cooked',
    name: 'Strength Menu: Lean Beef & Carrots',
    category: 'Cocida',
    petType: 'dog',
    description: 'Hearty source of bioavailable iron, B-vitamins, and essential amino acids for active dogs.',
    cookingMethod: 'Medium-steamed or lightly simmered.',
    benefits: ['Highly bioavailable heme iron', 'Sustained energy for medium and large dogs', 'Supports lean muscle mass'],
    ingredientBreakdown: [
      { name: 'Lean Beef', percentage: 65, note: 'Trimmed of excess fat' },
      { name: 'Carrots', percentage: 20, note: 'Grated or boiled soft' },
      { name: 'Spinach or Swiss Chard', percentage: 10, note: 'Lightly steamed and chopped' },
      { name: 'Sardine in Water (Optional)', percentage: 5, note: 'Natural Omega-3 boost, unsalted' },
    ],
    instructions: [
      'Steam or lightly simmer the lean beef in water for 5–8 minutes.',
      'Boil or steam the carrots and spinach, then chop finely.',
      'Combine the beef, vegetables, and half an unsalted water-packed sardine.',
      'Let cool slightly before serving.',
    ],
  },
  {
    id: 'barf-classic-dog',
    name: 'Classic Canine BARF Menu (80/10/10 Model)',
    category: 'BARF',
    petType: 'dog',
    description: 'Biologically Appropriate Raw Food diet formulated under the standard BARF ratio.',
    cookingMethod: 'Served raw, frozen beforehand for at least 3 days at 0°F / -18°C.',
    benefits: ['Natural mechanical dental cleaning', 'Smaller, firmer stools', 'Glossy coat & healthy skin'],
    ingredientBreakdown: [
      { name: 'Raw Meaty Bones (Necks/Wings)', percentage: 50, note: 'NEVER cooked, always raw' },
      { name: 'Lean Muscle Meat (Chicken/Beef)', percentage: 30, note: 'Raw chopped muscle meat' },
      { name: 'Organs & Secreting Viscera (Liver/Heart)', percentage: 10, note: 'Liver (5%) + Heart/Gizzard (5%)' },
      { name: 'Pureed Veggies & Fruits', percentage: 10, note: 'Pumpkin, carrot, and seedless apple' },
    ],
    instructions: [
      'IMPORTANT: Freeze raw meat and bones for 3 to 5 days at 0°F (-18°C). This reduces parasites but does NOT kill bacteria such as Salmonella: wash your hands and clean the bowl and surfaces after serving.',
      'Weigh the raw meaty bones (e.g., trimmed chicken necks or frames). NEVER cook bones—cooked bones splinter.',
      'Blend the vegetables in a food processor so your dog can absorb their nutrients.',
      'Combine the muscle meat, chopped organs, and vegetable puree in the bowl.',
    ],
  },
  {
    id: 'mixed-topper-kibble',
    name: 'Mixed Menu: Dry Kibble + Broth & Chicken Topper',
    category: 'Mixta',
    petType: 'both',
    description: 'Best of both worlds: 60% balanced dry kibble + 40% hydrating fresh food topper.',
    cookingMethod: 'Unsalted bone broth + boiled shredded meat poured over regular kibble.',
    benefits: ['Boosts palatability without abrupt diet shifts', 'Extra moisture for kidney support', 'Budget-friendly & nutritious'],
    ingredientBreakdown: [
      { name: 'Regular Dry Kibble', percentage: 60, note: 'Reduced portion of daily kibble' },
      { name: 'Shredded Chicken or Beef', percentage: 30, note: 'Boiled plain without salt' },
      { name: 'Nutritious Chicken/Beef Broth', percentage: 10, note: 'Homemade broth, NO onion or garlic' },
    ],
    instructions: [
      'Measure out 60% of your pet’s recommended daily dry kibble ration.',
      'Top with freshly boiled, plain shredded chicken or beef.',
      'Pour 2 to 3 tablespoons of warm, unseasoned bone broth over the bowl to create a savory hydrating gravy.',
    ],
  },
];

function getCategoryLabel(category: PresetRecipe['category'], lang: Language): string {
  if (lang === 'es') return category;
  if (category === 'BARF') return 'Raw BARF';
  if (category === 'Cocida') return 'Cooked';
  return 'Mixed';
}

export const BarfRecipeGenerator: React.FC<Props> = ({ onOpenSubscriptionModal }) => {
  const { activePet, isProOrTrial } = usePets();
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  const pet = activePet || DEMO_PET_PROFILE;
  const presetRecipes = isEn ? PRESET_RECIPES_EN : PRESET_RECIPES_ES;

  // La receta abierta va en la dirección: así el botón "atrás" del celular vuelve a la lista
  const [params, setParams] = useSearchParams();
  const topRef = useRef<HTMLDivElement>(null);
  const [customIngredients, setCustomIngredients] = useState<string>('');
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  // La receta vale solo para la mascota y las alergias con las que se calculó
  const reportKey = `${pet.id}|${pet.type}|${pet.allergies ?? ''}`;
  const [storedReport, setStoredReport] = useState<{ key: string; report: IngredientSafetyReport } | null>(null);
  const generatedReport = storedReport?.key === reportKey ? storedReport.report : null;
  const setGeneratedReport = (report: IngredientSafetyReport | null) => setStoredReport(report && { key: reportKey, report });
  const [copied, setCopied] = useState<boolean>(false);

  const isPro = isProOrTrial;
  // Recetas válidas para el tipo de mascota (perro o gato)
  const availableRecipes = presetRecipes.filter((r) => r.petType === 'both' || r.petType === pet.type);
  const openRecipe = availableRecipes.find((r) => r.id === params.get(RECIPE_PARAM));
  const currentRecipe = openRecipe || availableRecipes[0];

  const detailKey = generatedReport ? 'custom' : openRecipe?.id;
  useEffect(() => {
    if (detailKey) topRef.current?.scrollIntoView({ block: 'start' });
  }, [detailKey]);

  // Misma ración natural que muestra "Porciones y dieta", para que las dos pantallas coincidan
  const nutrition = calculatePetNutrition(pet);
  const naturalDailyGrams = nutrition.barfBreakdown?.totalGrams ?? 0;
  // WSAVA: los extras no pasan del 10 % de las calorías del día. El aceite tiene unas 9 kcal por gramo.
  const oilGrams = Math.floor(Math.min(naturalDailyGrams * 0.02, (nutrition.mer * 0.1) / 9));

  // En la receta mixta, las croquetas salen de la ración de croquetas y el resto de la natural
  const getIngredientGrams = (recipe: PresetRecipe, index: number): number => {
    if (recipe.ingredientBreakdown[index].isOil) return oilGrams;
    const isKibble = recipe.category === 'Mixta' && index === 0;
    const base = isKibble ? nutrition.kibbleDailyGrams : naturalDailyGrams;
    return Math.round((base * recipe.ingredientBreakdown[index].percentage) / 100);
  };
  const recipeDailyGrams = !generatedReport && currentRecipe.category === 'Mixta'
    ? currentRecipe.ingredientBreakdown.reduce((sum, _ing, i) => sum + getIngredientGrams(currentRecipe, i), 0)
    : naturalDailyGrams;

  // Detectar coincidencias de alergias clínicas de la mascota en recetas preestablecidas
  const recipeAllergyMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    if (!pet.allergies || !pet.allergies.trim()) return map;
    availableRecipes.forEach((recipe) => {
      const ingText = recipe.ingredientBreakdown.map((i) => i.name).join(', ');
      const evalRes = evaluateCustomIngredients(ingText, pet.type, pet.allergies);
      if (evalRes.allergies.length > 0) {
        map[recipe.id] = Array.from(new Set(evalRes.allergies.map((a) => a.matchedAllergy)));
      }
    });
    return map;
  }, [availableRecipes, pet.type, pet.allergies]);

  const currentRecipeAllergies = recipeAllergyMap[currentRecipe.id] || [];

  // Motor determinístico de seguridad alimentaria (Fail-Closed: bloquea tóxicos, alergias y no verificados)
  const safetyReport = useMemo(
    () => evaluateCustomIngredients(customIngredients, pet.type, pet.allergies),
    [customIngredients, pet.type, pet.allergies]
  );

  const quickChips = useMemo(() => getQuickChipIngredients(pet.type, pet.allergies), [pet.type, pet.allergies]);

  // Proporciones nutricionales ajustadas por especie (gatos: carnívoros estrictos 88/10/2; perros: 73/25/2)
  const proteinPct = pet.type === 'cat' ? 88 : 73;
  // Vísceras, frutas y otros complementos: nunca más del 5 % (demasiado hígado intoxica por vitamina A)
  const smallPct = generatedReport && generatedReport.small.length > 0 ? 5 : 0;
  const vegPct = (pet.type === 'cat' ? 10 : 25) - smallPct;
  const fatPct = 2;

  const customProteinGrams = Math.round((naturalDailyGrams * proteinPct) / 100);
  const customVeggieGrams = Math.round((naturalDailyGrams * vegPct) / 100);
  const customSmallGrams = Math.round((naturalDailyGrams * smallPct) / 100);
  const customFatsGrams = oilGrams;

  // Snapshot seguro usado SOLO cuando generatedReport está validado (nunca lee texto sin validar)
  const activeCustomProteins = generatedReport
    ? generatedReport.proteins.map((p) => getSafeIngredientLabel(p.ingredient, lang)).join(', ')
    : '';
  const activeCustomVeggies = generatedReport
    ? generatedReport.vegCarbs.map((v) => getSafeIngredientLabel(v.ingredient, lang)).join(', ')
    : '';
  const activeCustomFats = generatedReport
    ? generatedReport.fatAddons.map((f) => getSafeIngredientLabel(f.ingredient, lang)).join(', ')
    : '';

  const customSmall = generatedReport
    ? generatedReport.small.map((s) => getSafeIngredientLabel(s.ingredient, lang)).join(', ')
    : '';

  // Lo que la app propone por su cuenta también respeta las alergias
  const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  const safeProteins = suggestFoods('protein', pet.type, pet.allergies, lang, 2);
  const safeVeggies = suggestFoods('veg', pet.type, pet.allergies, lang, 3);
  const safeOils = suggestFoods('oil', pet.type, pet.allergies, lang, 2);
  const customPrimaryProtein =
    activeCustomProteins ||
    (safeProteins
      ? `${capitalize(safeProteins)} ${isEn ? '(suggested)' : '(sugerencia)'}`
      : (isEn ? 'A meat with no allergy on record: ask your veterinarian' : 'Una carne que no le cause alergia: pregunta a tu veterinario'));
  const customVeggies =
    activeCustomVeggies ||
    (safeVeggies
      ? `${capitalize(safeVeggies)} ${isEn ? '(suggested)' : '(sugerencia)'}`
      : (isEn ? 'A vegetable with no allergy on record' : 'Una verdura que no le cause alergia'));
  const customFatsLabel = activeCustomFats || capitalize(safeOils) || (isEn ? 'An oil with no allergy on record' : 'Un aceite que no le cause alergia');

  const activeSafeSummary = generatedReport
    ? generatedReport.safe.map((s) => getSafeIngredientLabel(s.ingredient, lang)).join(', ')
    : '';

  // Caldo y vísceras no dicen de qué animal son
  const meatsToAvoid = meatAllergies(pet.allergies).join(', ');
  const mixedOriginNote = (food: Food) =>
    meatsToAvoid && isMixedOrigin(food)
      ? (isEn ? ` ${pet.name} is allergic: it must not contain ${meatsToAvoid}.` : ` ${pet.name} tiene alergia: que no lleve ${meatsToAvoid}.`)
      : '';
  const activePrepNotes = generatedReport
    ? Array.from(
        new Set(
          generatedReport.safe
            .map((s) => s.ingredient.prep && `${getSafeIngredientLabel(s.ingredient, lang)}: ${s.ingredient.prep[isEn ? 1 : 0]}${mixedOriginNote(s.ingredient)}`)
            .filter((n): n is string => Boolean(n))
        )
      )
    : [];

  const formattedPetWeight = formatWeight(pet.weightKg, lang);
  const formattedDailyTotal = formatPortion(recipeDailyGrams, lang);
  const pUnit = portionUnit(lang);
  const wUnit = weightUnit(lang);

  const handleToggleQuickChip = (chip: Food) => {
    const label = getSafeIngredientLabel(chip, lang);
    const alreadySelected = safetyReport.safe.some((s) => s.ingredient.id === chip.id);
    setGeneratedReport(null);

    if (alreadySelected) {
      const remaining = safetyReport.tokens.filter((raw) => {
        const evalSingle = evaluateCustomIngredients(raw, pet.type, pet.allergies);
        return !evalSingle.safe.some((s) => s.ingredient.id === chip.id);
      });
      setCustomIngredients(remaining.join(', '));
      return;
    }

    const base = customIngredients.trim();
    setCustomIngredients(base ? `${base}, ${label}` : label);
  };

  const handleRemoveUnsafeIngredients = () => {
    const safeOnly = safetyReport.safe.map((s) => s.raw);
    setCustomIngredients([...new Set(safeOnly)].join(', '));
    setGeneratedReport(null);
  };

  const handleUseSuggestion = (raw: string, suggestion: string) => {
    setCustomIngredients(safetyReport.tokens.map((token) => (token === raw ? suggestion : token)).join(', '));
    setGeneratedReport(null);
  };

  const suggestionButton = (raw: string, suggestion?: string) =>
    suggestion && (
      <button
        type="button"
        onClick={() => handleUseSuggestion(raw, suggestion)}
        className="mt-1.5 inline-flex min-h-10 items-center rounded-full border border-current px-3.5 text-sm font-bold cursor-pointer"
      >
        {isEn ? `Did you mean “${suggestion}”?` : `¿Quisiste decir “${suggestion}”?`}
      </button>
    );

  const buildLocalizedCustomExport = () => {
    if (!generatedReport || !generatedReport.canGenerate) return '';

    const prepNotesLine =
      activePrepNotes.length > 0
        ? isEn
          ? `\n⚠️ Preparation notes: ${activePrepNotes.join(' ')}`
          : `\n⚠️ Notas de preparación: ${activePrepNotes.join(' ')}`
        : '';

    if (isEn) {
      return `👨‍🍳 VERIFIED CUSTOM HOMEMADE RECIPE FOR ${pet.name.toUpperCase()} (${formattedDailyTotal} total/day):

Based on your verified safe ingredients (${activeSafeSummary}) and FEDIAF/NRC guidelines for ${pet.type === 'dog' ? 'dogs' : 'cats'} (${formattedPetWeight}):

1. Lean Protein Base (${customPrimaryProtein}): ${formatPortion(customProteinGrams, lang)} (${proteinPct}% — steam or boil in plain water, no salt)
2. Pet-Safe Veggies & Fiber (${customVeggies}): ${formatPortion(customVeggieGrams, lang)} (${vegPct}% — steam and mash into a fine puree)
3. Healthy Fatty Acids (${customFatsLabel}): ${formatPortion(customFatsGrams, lang)} (${fatPct}% — add raw at room temperature before serving)${smallPct ? `\n4. Small extras (${customSmall}): ${formatPortion(customSmallGrams, lang)} (${smallPct}% — never more than this)` : ''}${prepNotesLine}

💡 Safety Note: Always remove fruit seeds and NEVER feed cooked bones. Never add onion, garlic, grapes, or salt.${pet.type === 'cat' ? ' For cats on long-term homemade diets, veterinary taurine and calcium supplementation is essential.' : ''}

✨ Calculated with NutriPet OTB`;
    }

    return `👨‍🍳 RECETA CASERA VERIFICADA PARA ${pet.name.toUpperCase()} (${formattedDailyTotal} totales/día):

Basado en tus ingredientes seguros verificados (${activeSafeSummary}) y en las pautas FEDIAF/NRC para ${pet.type === 'dog' ? 'caninos' : 'felinos'} de ${formattedPetWeight}:

1. Base de proteína magra (${customPrimaryProtein}): ${formatPortion(customProteinGrams, lang)} (${proteinPct}% — cocinar al vapor o agua sin sal)
2. Fibra y vegetales aptos (${customVeggies}): ${formatPortion(customVeggieGrams, lang)} (${vegPct}% — hervir y triturar en puré)
3. Ácidos grasos y complementos (${customFatsLabel}): ${formatPortion(customFatsGrams, lang)} (${fatPct}% — añadir en crudo al servir)${smallPct ? `\n4. Complementos en poca cantidad (${customSmall}): ${formatPortion(customSmallGrams, lang)} (${smallPct}% — nunca más)` : ''}${prepNotesLine}

💡 Consejo: Asegúrate de retirar semillas y huesos cocidos. Nunca agregues cebolla, ajo, uvas ni sal.${pet.type === 'cat' ? ' En gatos con dieta casera a largo plazo es indispensable suplementar taurina y calcio con guía veterinaria.' : ''}

✨ Calculado en NutriPet OTB`;
  };

  const handleCopyRecipe = () => {
    if (generatedReport) {
      const exported = buildLocalizedCustomExport();
      if (!exported) return;
      navigator.clipboard.writeText(exported);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
      return;
    }

    let text = isEn
      ? `🥩 *BALANCED HOMEMADE RECIPE FOR ${pet.name.toUpperCase()}*\n`
      : `🥩 *RECETA CASERA BALANCEADA PARA ${pet.name.toUpperCase()}*\n`;
    text += isEn
      ? `📌 *Dish:* ${currentRecipe.name}\n`
      : `📌 *Platillo:* ${currentRecipe.name}\n`;
    text += isEn
      ? `🥣 *Total Daily Ration:* ${formattedDailyTotal}/day\n`
      : `🥣 *Ración Diaria Total:* ${formattedDailyTotal}/día\n`;
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += isEn
      ? `📊 *EXACT INGREDIENTS BY WEIGHT (${formattedPetWeight}):*\n`
      : `📊 *INGREDIENTES EXACTOS POR PESO (${formattedPetWeight}):*\n`;
    currentRecipe.ingredientBreakdown.forEach((ing, idx) => {
      const grams = getIngredientGrams(currentRecipe, idx);
      text += `• ${ing.name}: *${formatPortion(grams, lang)}* (${ing.percentage}%)\n`;
    });
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += isEn
      ? `👨‍🍳 *PREPARATION:*\n${currentRecipe.instructions.map((ins, i) => `${i + 1}. ${ins}`).join('\n')}\n`
      : `👨‍🍳 *PREPARACIÓN:*\n${currentRecipe.instructions.map((ins, i) => `${i + 1}. ${ins}`).join('\n')}\n`;
    text += isEn
      ? `\n✨ _Calculated with NutriPet OTB_`
      : `\n✨ _Calculado en NutriPet OTB_`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    if (generatedReport) {
      const exported = buildLocalizedCustomExport();
      if (!exported) return;
      window.open(`https://wa.me/?text=${encodeURIComponent(exported)}`, '_blank', 'noopener,noreferrer');
      return;
    }

    let text = isEn
      ? `🥩 *NUTRIPET RECIPE FOR ${pet.name.toUpperCase()}*\n`
      : `🥩 *RECETA NUTRIPET PARA ${pet.name.toUpperCase()}*\n`;
    text += isEn
      ? `📌 *Dish:* ${currentRecipe.name}\n`
      : `📌 *Platillo:* ${currentRecipe.name}\n`;
    text += isEn
      ? `🥣 *Daily Ration:* ${formattedDailyTotal}/day\n\n`
      : `🥣 *Ración Diaria:* ${formattedDailyTotal}/día\n\n`;
    text += isEn ? `📊 *Ingredients:*\n` : `📊 *Ingredientes:*\n`;
    currentRecipe.ingredientBreakdown.forEach((ing, idx) => {
      const grams = getIngredientGrams(currentRecipe, idx);
      text += `• ${ing.name}: ${formatPortion(grams, lang)}\n`;
    });
    text += isEn
      ? `\n👨‍🍳 *Method:* ${currentRecipe.cookingMethod}`
      : `\n👨‍🍳 *Cocción:* ${currentRecipe.cookingMethod}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleGenerateCustomRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      onOpenSubscriptionModal();
      return;
    }

    // Doble bloqueo duro: jamás generar receta si hay tóxicos, alergias o cero ingredientes verificados
    const evaluated = evaluateCustomIngredients(customIngredients, pet.type, pet.allergies);
    if (!evaluated.canGenerate) {
      setGeneratedReport(null);
      return;
    }

    setAiGenerating(true);
    setGeneratedReport(null);

    setTimeout(() => {
      setGeneratedReport(evaluated);
      setAiGenerating(false);
    }, 200);
  };

  const heading = 'font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100';
  const naturalPerDay = formatPortion(naturalDailyGrams, lang);
  const speciesLabel = (recipe: PresetRecipe) =>
    recipe.petType === 'both'
      ? (isEn ? 'Dogs and cats' : 'Perros y gatos')
      : recipe.petType === 'dog'
        ? (isEn ? 'Dogs only' : 'Solo perros')
        : (isEn ? 'Cats only' : 'Solo gatos');

  if (generatedReport?.canGenerate || openRecipe) {
    const isCustom = Boolean(generatedReport?.canGenerate);
    const title = isCustom ? (isEn ? `${pet.name}’s own recipe` : `La receta de ${pet.name}`) : currentRecipe.name;
    const rows = isCustom
      ? [
          {
            name: customPrimaryProtein,
            note: isEn
              ? 'Gently steam or boil in plain water with no salt or seasonings.'
              : 'Cocción suave al vapor o en agua hirviendo sin sal ni condimentos.',
            grams: customProteinGrams,
            pct: proteinPct,
          },
          {
            name: customVeggies,
            note: isEn
              ? 'Steam and mash into a fine puree for optimal intestinal absorption.'
              : 'Hervir al vapor y triturar en puré fino para máxima absorción intestinal.',
            grams: customVeggieGrams,
            pct: vegPct,
          },
          {
            name: customFatsLabel,
            note: isEn
              ? 'Always add raw at room temperature right before serving.'
              : 'Añadir siempre en crudo y a temperatura ambiente justo antes de servir.',
            grams: customFatsGrams,
            pct: fatPct,
          },
          ...(smallPct
            ? [
                {
                  name: customSmall,
                  note: isEn ? 'Only a small extra: never more than this.' : 'Solo un complemento: nunca más de esta cantidad.',
                  grams: customSmallGrams,
                  pct: smallPct,
                },
              ]
            : []),
        ]
      : currentRecipe.ingredientBreakdown.map((ing, idx) => ({
          name: ing.name,
          note: ing.note,
          grams: getIngredientGrams(currentRecipe, idx),
          pct: ing.percentage,
        }));
    const actionClass =
      'inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-stone-400 dark:border-stone-600 px-4 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:border-stone-900 dark:hover:border-stone-300';

    return (
      <div ref={topRef} className="scroll-mt-20" data-weight-unit={wUnit}>
        <article className={`${SHEET} px-4 pt-2 pb-8 sm:px-8 lg:pt-4`}>
          <button
            type="button"
            onClick={() => (isCustom ? setGeneratedReport(null) : setParams({}, { replace: true }))}
            className="inline-flex min-h-12 items-center gap-2 pr-4 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{isEn ? 'Recipes' : 'Recetas'}</span>
          </button>

          <div className="mt-1 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start lg:gap-10">
            <div>
              <header className="px-2 pb-4 text-center">
                <FoodPicture foodId={isCustom ? 'plato_natural' : RECIPE_PICTURE[currentRecipe.id]} className="mx-auto h-44 w-44 lg:h-64 lg:w-64" />
                <h1 className="mt-1 font-heading text-2xl sm:text-4xl font-extrabold leading-[1.1] text-balance break-words text-stone-900 dark:text-stone-100">
                  {title}
                </h1>
                <p className="mt-2 text-base text-stone-800 dark:text-stone-200 text-balance">
                  {isCustom
                    ? <>{isEn ? 'Verified safe ingredients:' : 'Ingredientes seguros verificados:'} {activeSafeSummary}</>
                    : `${getCategoryLabel(currentRecipe.category, lang)} · ${speciesLabel(currentRecipe)}`}
                </p>
              </header>
              {!isCustom && (
                <p className="mt-4 px-1 text-base leading-relaxed text-stone-800 dark:text-stone-200">{currentRecipe.description}</p>
              )}
              <div className="mt-4 flex gap-2">
                <button type="button" onClick={handleCopyRecipe} className={actionClass}>
                  <Copy className="h-5 w-5" />
                  <span>{copied ? (isEn ? 'Copied!' : '¡Copiado!') : isEn ? 'Copy' : 'Copiar'}</span>
                </button>
                <button type="button" onClick={handleShareWhatsApp} className={actionClass}>
                  <WhatsAppIcon className="h-5 w-5" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>

            <div className="mt-7 space-y-7 px-1 lg:mt-1">
              {!isCustom && currentRecipeAllergies.length > 0 && (
                <div role="alert" className="flex items-start gap-3 rounded-2xl bg-[#fde8e6] dark:bg-[#3d1916] px-4 py-3.5 text-base leading-snug text-[#7f1610] dark:text-[#ffc9c2]">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>
                    {isEn ? (
                      <>
                        <strong>Allergy alert for {pet.name}:</strong> This menu contains ingredients matching registered allergy{' '}
                        <strong>“{currentRecipeAllergies.join(', ')}”</strong>. Do not give it. Choose another recipe or make your own{safeProteins && ` with ${safeProteins}`}.
                      </>
                    ) : (
                      <>
                        <strong>Aviso de alergia para {pet.name}:</strong> Este menú contiene ingredientes que coinciden con la alergia registrada{' '}
                        <strong>“{currentRecipeAllergies.join(', ')}”</strong>. No se la des. Elige otra receta o haz la tuya{safeProteins && ` con ${safeProteins}`}.
                      </>
                    )}
                  </p>
                </div>
              )}

              {isCustom && generatedReport && generatedReport.unknown.length > 0 && (
                <p className="border-l-2 border-amber-500 pl-3.5 text-base leading-snug text-stone-800 dark:text-stone-200">
                  <strong>{isEn ? 'Excluded from formula (unverified):' : 'Excluidos de la fórmula (no verificados):'}</strong>{' '}
                  {generatedReport.unknown.map((item) => item.raw).join(', ')}.
                </p>
              )}

              {isCustom && generatedReport?.missingProtein && (
                <p className="border-l-2 border-amber-500 pl-3.5 text-base leading-snug text-stone-800 dark:text-stone-200">
                  {generatedReport.small.length > 0
                    ? (isEn
                      ? `${customSmall} can only be a small extra (${smallPct}%), so we included a suggested lean protein base (${proteinPct}%) for ${pet.name}.`
                      : `${customSmall}: solo puede ser un complemento pequeño (${smallPct}%). Por eso incluimos una proteína magra sugerida (${proteinPct}%) como base para ${pet.name}.`)
                    : isEn
                    ? `You did not enter an animal protein source. We kept your vegetables in the fiber slot (${vegPct}%) and included a suggested lean protein base (${proteinPct}%) required for ${pet.name}.`
                    : `No ingresaste una fuente de proteína animal. Ubicamos tus vegetales en el bloque de fibra (${vegPct}%) e incluimos una proteína magra sugerida (${proteinPct}%) indispensable para ${pet.name}.`}
                </p>
              )}

              <section>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className={heading}>{isEn ? `For ${pet.name}, per day` : `Para ${pet.name}, al día`}</h2>
                  <p className="tabular-nums text-base font-extrabold text-stone-900 dark:text-stone-100">
                    {formattedDailyTotal} {isEn ? 'total' : 'en total'}
                  </p>
                </div>
                <ul className={`mt-3 px-4 ${CARD} ${LIST}`}>
                  {rows.map((row, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{row.name}</p>
                        {row.note && <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">{row.note}</p>}
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <p className="text-xl font-extrabold leading-none text-stone-900 dark:text-stone-100">
                          {displayPortionValue(row.grams, lang)} {pUnit}
                        </p>
                        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{row.pct}%</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>

              {!isCustom && (
                <>
                  <section>
                    <h2 className={heading}>{isEn ? 'How to prepare it' : 'Cómo se prepara'}</h2>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{currentRecipe.cookingMethod}</p>
                    <ol className="mt-3 space-y-3.5">
                      {currentRecipe.instructions.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-3 text-base leading-relaxed text-stone-800 dark:text-stone-200">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-900 dark:bg-stone-100 text-sm font-extrabold text-white dark:text-stone-900">
                            {idx + 1}
                          </span>
                          <span className="min-w-0">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <section>
                    <h2 className={heading}>{isEn ? 'What it provides' : 'Qué le aporta'}</h2>
                    <ul className="mt-2 space-y-1.5 text-base text-stone-800 dark:text-stone-200">
                      {currentRecipe.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}

              <div className="space-y-2 rounded-2xl bg-[#fff1d6] dark:bg-[#33270f] px-4 py-3.5 text-sm leading-relaxed text-[#5c3a05] dark:text-[#f6dca6]">
                {isCustom ? (
                  <>
                    {activePrepNotes.length > 0 && (
                      <p className="font-semibold">
                        {isEn ? 'Preparation Precautions: ' : 'Precauciones de preparación: '}
                        {activePrepNotes.join(' ')}
                      </p>
                    )}
                    {pet.type === 'cat' && (
                      <p className="font-semibold">
                        {isEn
                          ? 'Feline Essential Notice: Cats are obligate carnivores. Long-term homemade diets require veterinary taurine and calcium supplementation.'
                          : 'Aviso Felino Indispensable: Los gatos son carnívoros estrictos. Las dietas caseras a largo plazo requieren suplementación veterinaria de taurina y calcio.'}
                      </p>
                    )}
                    <p>
                      {isEn ? (
                        <>
                          <strong>Clinical &amp; Toxicological Safety:</strong> Always remove seeds and <strong>never feed cooked bones</strong> (splintering hazard). Never add salt, onion, garlic, grapes, or seasonings.
                        </>
                      ) : (
                        <>
                          <strong>Seguridad Clínica y Toxicológica:</strong> Retira siempre semillas y <strong>prohibido dar huesos cocidos</strong> (riesgo de astillamiento). Nunca agregues sal, cebolla, ajo, uvas ni condimentos.
                        </>
                      )}
                    </p>
                    <p>
                      {isEn
                        ? 'These FEDIAF/NRC guidelines are for reference and do not replace a board-certified veterinary nutritionist’s formulation.'
                        : 'Estas pautas FEDIAF/NRC son orientativas y no reemplazan la formulación de un médico veterinario nutricionista.'}
                    </p>
                  </>
                ) : (
                  <p>
                    {isEn ? (
                      <>
                        <strong>NutriPet Health Notice:</strong> These recipes are complementary homemade reference guides. If you plan to feed {pet.name} 100% homemade food long-term, consult a veterinary nutritionist to add balanced calcium, taurine (essential for cats), or multivitamin supplementation.
                      </>
                    ) : (
                      <>
                        <strong>Aviso de Salud NutriPet:</strong> Estas recetas son guías caseras complementarias orientativas. Si vas a alimentar a {pet.name} 100% con comida casera a largo plazo, consulta con un nutricionista veterinario para adicionar suplementación de calcio, taurina (indispensable en gatos) o multivitamínico.
                      </>
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  const chipGroups = [
    { title: isEn ? 'Protein' : 'Proteína', chips: quickChips.proteins },
    { title: isEn ? 'Vegetables, carbs and fats' : 'Verduras, harinas y grasas', chips: [...quickChips.vegCarbs, ...quickChips.small, ...quickChips.fatAddons] },
  ];

  return (
    <div data-weight-unit={wUnit}>
      <PageSheet
        title={isEn ? `Recipes for ${pet.name}` : `Recetas para ${pet.name}`}
        subtitle={
          <p className="max-w-3xl text-base leading-relaxed">
            {isEn ? (
              <>
                <strong>{naturalPerDay} of fresh food per day</strong> at {formattedPetWeight}. It weighs more than kibble because fresh food is 70–75% water and kibble only 8–10%.
              </>
            ) : (
              <>
                <strong>{naturalPerDay} de comida natural al día</strong>, con {formattedPetWeight}. Pesa más que las croquetas porque la comida fresca tiene 70-75% de agua y la croqueta solo 8-10%.
              </>
            )}
          </p>
        }
      >
        <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3 lg:gap-4">
          {availableRecipes.map((recipe, index) => (
            <li key={recipe.id}>
              <button
                type="button"
                id={index === 0 ? 'barf-first-recipe-card' : undefined}
                onClick={() => setParams({ [RECIPE_PARAM]: recipe.id }, { preventScrollReset: true })}
                className={`${CARD_TAP} flex h-full w-full items-center gap-3 p-3 text-left lg:flex-col lg:items-stretch lg:gap-0`}
              >
                <span className="flex h-20 w-20 shrink-0 items-center justify-center lg:h-44 lg:w-full">
                  <FoodPicture foodId={RECIPE_PICTURE[recipe.id]} className="h-19 w-19 lg:h-44 lg:w-44" />
                </span>
                <span className="min-w-0 flex-1 lg:px-2 lg:pt-3.5 lg:pb-2">
                  <span className="block text-sm text-stone-600 dark:text-stone-400">
                    {getCategoryLabel(recipe.category, lang)} · {speciesLabel(recipe)}
                  </span>
                  <span className="mt-0.5 block text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words lg:text-lg">{recipe.name}</span>
                  {recipeAllergyMap[recipe.id]?.length > 0 && (
                    <span className="mt-1 flex items-center gap-1.5 text-sm font-bold text-red-700 dark:text-red-400">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      {isEn ? 'Allergy on record' : 'Alergia registrada'}: {recipeAllergyMap[recipe.id].join(', ')}
                    </span>
                  )}
                  <span className="mt-1 hidden text-sm leading-relaxed text-stone-600 dark:text-stone-400 lg:block">{recipe.description}</span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-stone-500 lg:hidden" />
              </button>
            </li>
          ))}
        </ul>

        <section className="mt-6 border-t border-stone-900/10 dark:border-white/10 pt-6 lg:mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:pt-8">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-stone-900 dark:text-stone-100">
              {isEn ? 'With what you have at home' : 'Con lo que tienes en casa'}
            </h2>
            <p className="mt-1 text-base leading-relaxed text-stone-700 dark:text-stone-300">
              {isEn
                ? `Choose or type ingredients and we calculate the amounts. Toxic foods and ${pet.name}’s allergies are blocked automatically.`
                : `Elige o escribe ingredientes y calculamos las cantidades. Los alimentos tóxicos y las alergias de ${pet.name} se bloquean automáticamente.`}
            </p>
            {chipGroups.map((group) => (
              <div key={group.title} className="mt-4">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">{group.title}</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {group.chips.map((chip) => {
                    const active = safetyReport.safe.some((s) => s.ingredient.id === chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleToggleQuickChip(chip)}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-left text-sm font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                            : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-500'
                        }`}
                      >
                        {active ? <Check className="h-4 w-4 shrink-0" /> : <Plus className="h-4 w-4 shrink-0" />}
                        <span>{getSafeIngredientLabel(chip, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleGenerateCustomRecipe} className="mt-5 space-y-4 lg:mt-0">
            <label className="block">
              <span className="text-sm font-bold text-stone-900 dark:text-stone-100">{isEn ? 'Your ingredients' : 'Tus ingredientes'}</span>
              <textarea
                rows={3}
                value={customIngredients}
                onChange={(e) => {
                  setCustomIngredients(e.target.value.replace(/\n/g, ', '));
                  setGeneratedReport(null);
                }}
                placeholder={isEn ? 'e.g., Chicken breast, carrot, sweet potato...' : 'Ej: Pechuga de pollo, zanahoria, camote...'}
                className={`mt-2 w-full resize-none rounded-2xl border bg-transparent px-4 py-3 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-none focus:ring-2 ${
                  safetyReport.hasCriticalRisk
                    ? 'border-red-600 focus:ring-red-600'
                    : 'border-stone-400 dark:border-stone-600 focus:ring-stone-900 dark:focus:ring-stone-100'
                }`}
              />
            </label>

            {/* Bloqueo duro: tóxicos o alergias */}
            {safetyReport.hasCriticalRisk && (
              <div role="alert" className="rounded-2xl bg-[#fde8e6] dark:bg-[#3d1916] p-4 text-[#7f1610] dark:text-[#ffc9c2]">
                <p className="flex items-start gap-2.5 text-base font-extrabold leading-snug">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
                  <span>{isEn ? `Recipe Blocked: Unsafe Ingredients for ${pet.name}` : `Receta Bloqueada: Ingredientes Peligrosos para ${pet.name}`}</span>
                </p>
                <p className="mt-1 text-sm">
                  {isEn
                    ? 'NutriPet will never calculate portions for toxic foods or registered allergens.'
                    : 'NutriPet nunca calcula gramajes para alimentos tóxicos ni alérgenos registrados.'}
                </p>
                <ul className="mt-3 space-y-3 text-sm">
                  {safetyReport.blocked.map((item, idx) => (
                    <li key={`${item.food.id}-${idx}`}>
                      <p className="text-base font-bold">
                        {item.raw} ({item.food.name[isEn ? 1 : 0]}) ·{' '}
                        {item.severity === 'mortal'
                          ? (isEn ? 'Lethal / Toxic' : 'Tóxico / Mortal')
                          : (isEn ? 'Prohibited' : 'Prohibido')}
                      </p>
                      <p>
                        {item.similar
                          ? (isEn
                              ? 'It looks like a dangerous food, so we block it to be safe. If it is something else, fix the spelling.'
                              : 'Se parece a un alimento peligroso y por seguridad lo bloqueamos. Si es otra cosa, corrige cómo está escrito.')
                          : item.rawState
                            ? (isEn ? 'Not safe raw: only fully cooked.' : 'Crudo no es seguro: solo bien cocido.')
                            : item.food.why[isEn ? 1 : 0]}
                      </p>
                      {suggestionButton(item.raw, item.suggestion)}
                    </li>
                  ))}
                  {safetyReport.allergies.map((item, idx) => (
                    <li key={`allergy-${idx}`}>
                      <p className="text-base font-bold">{item.raw} · {isEn ? 'Pet Allergy' : 'Alergia Registrada'}</p>
                      <p>
                        {isEn
                          ? `Matches "${item.matchedAllergy}" listed in ${pet.name}’s clinical allergies.`
                          : `Coincide con "${item.matchedAllergy}" registrado en las alergias clínicas de ${pet.name}.`}
                      </p>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={handleRemoveUnsafeIngredients}
                  className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#b3201a] px-4 text-base font-bold text-white cursor-pointer hover:bg-[#961812]"
                >
                  <Trash2 className="h-5 w-5 shrink-0" />
                  <span>
                    {safetyReport.safe.length > 0
                      ? (isEn ? 'Remove them and keep the safe ones' : 'Quitarlos y dejar los seguros')
                      : (isEn ? 'Clear unsafe ingredients' : 'Limpiar ingredientes peligrosos')}
                  </span>
                </button>
              </div>
            )}

            {/* Reconocidos aunque estén mal escritos: se muestra qué se entendió */}
            {safetyReport.safe.some((item) => item.corrected) && (
              <p className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>
                  <strong>{isEn ? 'We understood:' : 'Entendimos:'}</strong>{' '}
                  {safetyReport.safe
                    .filter((item) => item.corrected)
                    .map((item) => `${item.raw} → ${getSafeIngredientLabel(item.ingredient, lang)}`)
                    .join(', ')}
                </span>
              </p>
            )}

            {/* No verificados: se excluyen */}
            {!safetyReport.hasCriticalRisk && safetyReport.unknown.length > 0 && (
              <div className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
                <div>
                  <p>
                    <strong>{isEn ? 'We don’t recognize:' : 'No reconocemos:'}</strong>{' '}
                    {safetyReport.unknown.map((item) => item.raw).join(', ')}.{' '}
                    {isEn
                      ? 'We leave it out of the recipe to be safe. Ask your veterinarian before giving it.'
                      : 'Por seguridad no entra en la receta. Pregúntale a tu veterinario antes de dárselo.'}
                  </p>
                  {safetyReport.unknown.map((item) => (
                    <React.Fragment key={item.raw}>{suggestionButton(item.raw, item.suggestion)}</React.Fragment>
                  ))}
                </div>
              </div>
            )}

            {safetyReport.canGenerate && safetyReport.missingProtein && (
              <p className="text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                {isEn
                  ? 'Tip: Add a lean animal protein (chicken, turkey, beef, fish) as the main base.'
                  : 'Consejo: Añade una proteína animal magra (pollo, pavo, res, pescado) como base principal.'}
              </p>
            )}

            <button
              type="submit"
              disabled={aiGenerating || !safetyReport.canGenerate}
              className="flex min-h-14 w-full items-center justify-center gap-2.5 rounded-2xl bg-stone-900 dark:bg-stone-100 shadow-btn px-5 text-base font-bold text-white dark:text-stone-900 cursor-pointer hover:bg-stone-800 dark:hover:bg-white disabled:shadow-none disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-600 dark:disabled:bg-stone-800 dark:disabled:text-stone-400"
            >
              {safetyReport.hasCriticalRisk ? <Ban className="h-5 w-5" /> : aiGenerating ? <RefreshCw className="h-5 w-5 animate-spin" /> : null}
              <span>
                {safetyReport.hasCriticalRisk
                  ? (isEn ? 'Blocked: remove unsafe ingredients' : 'Bloqueado: quita los peligrosos')
                  : aiGenerating
                    ? (isEn ? 'Calculating...' : 'Calculando...')
                    : safetyReport.canGenerate
                      ? (isEn ? 'See the amounts' : 'Ver las cantidades')
                      : (isEn ? 'Choose at least one ingredient' : 'Elige al menos un ingrediente')}
              </span>
            </button>
          </form>
        </section>
      </PageSheet>
    </div>
  );
};

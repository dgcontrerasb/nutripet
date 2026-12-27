import React, { useMemo, useState } from 'react';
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
  IngredientSafetyReport,
  SafeIngredientDef,
} from '../utils/ingredientSafety';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { ProFeatureLock } from './ProFeatureLock';
import {
  Utensils,
  AlertCircle,
  ChefHat,
  Copy,
  Share2,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Ban,
  Check,
  Plus,
  Trash2,
  RefreshCw,
  Scale,
  Droplets,
} from 'lucide-react';
import { calculatePetNutrition } from '../data';

const RECIPE_MEDALLION: Record<string, { emoji: string; classes: string }> = {
  'chicken-pumpkin-cooked': {
    emoji: '🍗',
    classes: 'bg-amber-50 dark:bg-amber-950/50 border-amber-200/70 dark:border-amber-800/60',
  },
  'turkey-zucchini-cooked': {
    emoji: '🦃',
    classes: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60',
  },
  'beef-veggies-cooked': {
    emoji: '🥩',
    classes: 'bg-rose-50 dark:bg-rose-950/50 border-rose-200/70 dark:border-rose-800/60',
  },
  'barf-classic-dog': {
    emoji: '🦴',
    classes: 'bg-red-50 dark:bg-red-950/50 border-red-200/70 dark:border-red-800/60',
  },
  'mixed-topper-kibble': {
    emoji: '🥣',
    classes: 'bg-sky-50 dark:bg-sky-950/50 border-sky-200/70 dark:border-sky-800/60',
  },
};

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
  ingredientBreakdown: { name: string; percentage: number; note?: string }[];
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
      { name: 'Pechuga de Pollo (Sin piel ni hueso)', percentage: 60, note: 'Hervida 10 mins' },
      { name: 'Auyama / Calabaza', percentage: 25, note: 'Hervida y hecha puré' },
      { name: 'Zanahoria o Calabacín', percentage: 10, note: 'Rallado al vapor' },
      { name: 'Aceite de Oliva o Salmón', percentage: 5, note: 'Añadir en frío antes de servir' },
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
    cookingMethod: 'Servido crudo previo congelado sanitario (mínimo 3 días a -18°C).',
    benefits: ['Limpieza dental mecánica natural', 'Heces más pequeñas y firmes', 'Pelaje brillante'],
    ingredientBreakdown: [
      { name: 'Huesos Carnosos Crudos (Cuellos/Alas)', percentage: 50, note: 'NUNCA cocinados, siempre crudos' },
      { name: 'Carne Magra Muscular (Pollo/Res)', percentage: 30, note: 'Músculo crudo desmenuzado' },
      { name: 'Vísceras y Órganos (Hígado/Corazón)', percentage: 10, note: 'Hígado (5%) + Corazón/Molleja (5%)' },
      { name: 'Vegetales y Frutas Trituradas', percentage: 10, note: 'Auyama, zanahoria y manzana' },
    ],
    instructions: [
      'IMPORTANTE: Congela las carnes y huesos crudos durante al menos 3 a 5 días para eliminar bacterias antes de servir.',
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
      { name: 'Chicken Breast (Skinless, boneless)', percentage: 60, note: 'Boiled for 10 mins' },
      { name: 'Pumpkin / Squash', percentage: 25, note: 'Boiled and mashed' },
      { name: 'Carrot or Zucchini', percentage: 10, note: 'Finely grated and steamed' },
      { name: 'Olive or Salmon Oil', percentage: 5, note: 'Drizzle raw before serving' },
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
    cookingMethod: 'Served raw after sanitary deep-freezing (at least 3 days at 0°F / -18°C).',
    benefits: ['Natural mechanical dental cleaning', 'Smaller, firmer stools', 'Glossy coat & healthy skin'],
    ingredientBreakdown: [
      { name: 'Raw Meaty Bones (Necks/Wings)', percentage: 50, note: 'NEVER cooked, always raw' },
      { name: 'Lean Muscle Meat (Chicken/Beef)', percentage: 30, note: 'Raw chopped muscle meat' },
      { name: 'Organs & Secreting Viscera (Liver/Heart)', percentage: 10, note: 'Liver (5%) + Heart/Gizzard (5%)' },
      { name: 'Pureed Veggies & Fruits', percentage: 10, note: 'Pumpkin, carrot, and seedless apple' },
    ],
    instructions: [
      'IMPORTANT: Deep-freeze raw meat and bones for at least 3 to 5 days at 0°F (-18°C) to neutralize parasites before serving.',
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

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(PRESET_RECIPES_ES[0].id);
  const [customIngredients, setCustomIngredients] = useState<string>('');
  const [aiGenerating, setAiGenerating] = useState<boolean>(false);
  const [generatedReport, setGeneratedReport] = useState<IngredientSafetyReport | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const isPro = isProOrTrial;
  const currentRecipe = presetRecipes.find((r) => r.id === selectedRecipeId) || presetRecipes[0];

  // Misma ración natural que muestra "Porciones y dieta", para que las dos pantallas coincidan
  const nutrition = calculatePetNutrition(pet);
  const naturalDailyGrams = nutrition.barfBreakdown?.totalGrams ?? 0;

  // En la receta mixta, las croquetas salen de la ración de croquetas y el resto de la natural
  const getIngredientGrams = (recipe: PresetRecipe, index: number): number => {
    const isKibble = recipe.category === 'Mixta' && index === 0;
    const base = isKibble ? nutrition.kibbleDailyGrams : naturalDailyGrams;
    return Math.round((base * recipe.ingredientBreakdown[index].percentage) / 100);
  };
  const recipeDailyGrams = !generatedReport && currentRecipe.category === 'Mixta'
    ? currentRecipe.ingredientBreakdown.reduce((sum, _ing, i) => sum + getIngredientGrams(currentRecipe, i), 0)
    : naturalDailyGrams;

  // Filtrar recetas válidas para el tipo de mascota (dog/cat)
  const availableRecipes = presetRecipes.filter((r) => r.petType === 'both' || r.petType === pet.type);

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

  const quickChips = useMemo(() => getQuickChipIngredients(pet.type), [pet.type]);

  // Proporciones nutricionales ajustadas por especie (gatos: carnívoros estrictos 80/10/10; perros: 65/25/10)
  const proteinPct = pet.type === 'cat' ? 80 : 65;
  const vegPct = pet.type === 'cat' ? 10 : 25;
  const fatPct = 10;

  const customProteinGrams = Math.round((naturalDailyGrams * proteinPct) / 100);
  const customVeggieGrams = Math.round((naturalDailyGrams * vegPct) / 100);
  const customFatsGrams = Math.round((naturalDailyGrams * fatPct) / 100);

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

  const customPrimaryProtein =
    activeCustomProteins ||
    (isEn
      ? 'Suggested lean meat (Chicken breast or Turkey — required base)'
      : 'Proteína magra sugerida (Pechuga de pollo o Pavo — base indispensable)');
  const customVeggies =
    activeCustomVeggies ||
    (isEn
      ? 'Suggested pet-safe fiber (Pumpkin, Carrot, or Zucchini)'
      : 'Fibra apta sugerida (Auyama, Zanahoria o Calabacín)');
  const customFatsLabel =
    activeCustomFats ||
    (isEn
      ? 'Extra-Virgin Olive or Salmon Oil'
      : 'Aceite de Oliva Virgen o Salmón');

  const activeSafeSummary = generatedReport
    ? generatedReport.safe.map((s) => getSafeIngredientLabel(s.ingredient, lang)).join(', ')
    : '';

  const activePrepNotes = generatedReport
    ? Array.from(
        new Set(
          generatedReport.safe
            .map((s) => (isEn ? s.ingredient.prepNoteEn : s.ingredient.prepNoteEs))
            .filter((n): n is string => Boolean(n))
        )
      )
    : [];

  const formattedPetWeight = formatWeight(pet.weightKg, lang);
  const formattedDailyTotal = formatPortion(recipeDailyGrams, lang);
  const pUnit = portionUnit(lang);
  const wUnit = weightUnit(lang);

  const handleToggleQuickChip = (chip: SafeIngredientDef) => {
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
    setCustomIngredients(safeOnly.join(', '));
    setGeneratedReport(null);
  };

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
3. Healthy Fatty Acids (${customFatsLabel}): ${formatPortion(customFatsGrams, lang)} (${fatPct}% — add raw at room temperature before serving)${prepNotesLine}

💡 Safety Note: Always remove fruit seeds and NEVER feed cooked bones. Never add onion, garlic, grapes, or salt.${pet.type === 'cat' ? ' For cats on long-term homemade diets, veterinary taurine and calcium supplementation is essential.' : ''}

✨ Calculated with NutriPet OTB`;
    }

    return `👨‍🍳 RECETA CASERA VERIFICADA PARA ${pet.name.toUpperCase()} (${formattedDailyTotal} totales/día):

Basado en tus ingredientes seguros verificados (${activeSafeSummary}) y en las pautas FEDIAF/NRC para ${pet.type === 'dog' ? 'caninos' : 'felinos'} de ${formattedPetWeight}:

1. Base de proteína magra (${customPrimaryProtein}): ${formatPortion(customProteinGrams, lang)} (${proteinPct}% — cocinar al vapor o agua sin sal)
2. Fibra y vegetales aptos (${customVeggies}): ${formatPortion(customVeggieGrams, lang)} (${vegPct}% — hervir y triturar en puré)
3. Ácidos grasos y complementos (${customFatsLabel}): ${formatPortion(customFatsGrams, lang)} (${fatPct}% — añadir en crudo al servir)${prepNotesLine}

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

  const currentMedallion = RECIPE_MEDALLION[currentRecipe.id] || {
    emoji: '🍲',
    classes: 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200/70 dark:border-emerald-800/60',
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10" data-weight-unit={wUnit}>

      {/* 1. CABECERA EDITORIAL LIMPIA */}
      <header className="space-y-1 no-print">
        <h1 className="font-editorial text-xl sm:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 leading-tight">
          {isEn ? (
            <>
              BARF Diets &amp;{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">
                Homemade Recipes
              </span>
            </>
          ) : (
            <>
              Dietas BARF &amp;{' '}
              <span className="italic font-normal text-emerald-700 dark:text-emerald-400">
                Recetas Caseras
              </span>
            </>
          )}
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
          {isEn
            ? `Balanced formulations calculated ounce by ounce for ${pet.name} (${formattedPetWeight}).`
            : `Formulaciones balanceadas calculadas gramo a gramo para ${pet.name} (${formattedPetWeight}).`}
        </p>
      </header>

      {/* 2. NOTA DE HUMEDAD BIOLÓGICA (FRANJA EDITORIAL ABIERTA) */}
      <div className="border-l-2 border-emerald-500 pl-3.5 py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2 text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
          <Droplets className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          <p>
            {isEn ? (
              <>
                <strong className="text-stone-900 dark:text-stone-100 font-bold">
                  Biological Moisture (~{formattedDailyTotal}/day):
                </strong>{' '}
                Dry kibble concentrates calories with only <strong>8–10% moisture</strong>, whereas fresh/BARF food provides <strong>70–75% natural water</strong>, giving greater volume and portion weight for the same calorie intake for {pet.name}.
              </>
            ) : (
              <>
                <strong className="text-stone-900 dark:text-stone-100 font-bold">
                  Humedad Biológica (~{formattedDailyTotal}/día):
                </strong>{' '}
                La croqueta seca concentra calorías con solo <strong>8-10% de humedad</strong>, mientras la comida fresca/BARF aporta un <strong>70-75% de agua natural</strong>, dando mayor volumen y gramos con el mismo aporte calórico para {pet.name}.
              </>
            )}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-2xs font-mono font-bold text-emerald-800 dark:text-emerald-300 shrink-0 self-start sm:self-center font-tabular">
          <Scale className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>
            {isEn
              ? `~${formattedDailyTotal}/day`
              : `~${formattedDailyTotal}/día`}
          </span>
        </div>
      </div>

      {!isPro ? (
        <ProFeatureLock
          featureName={
            isEn
              ? 'BARF Diet & Homemade Recipe Generator'
              : 'Generador de Dietas BARF & Recetas Caseras'
          }
          description={
            isEn
              ? `Design balanced raw (BARF) and cooked menus with exact proportions of raw meaty bones, lean meat, organs, and supplements tailored to ${pet.name}.`
              : `Diseña menús crudos (BARF) y cocinados balanceados con proporciones exactas de hueso carnoso, carne magra, vísceras y suplementos adaptados a ${pet.name}.`
          }
          benefits={
            isEn
              ? [
                  'Exact ounce breakdown of muscle meat, bones, and organs',
                  'Support for Raw BARF, Cooked Homemade, and Mixed diets',
                  'Custom recipe generator using ingredients you have at home',
                ]
              : [
                  'Desglose exacto en gramos de músculo, huesos y vísceras',
                  'Soporte para dietas crudas BARF, cocidas y mixtas',
                  'Generador de recetas con los ingredientes que tienes en casa',
                ]
          }
          onOpenSubscriptionModal={onOpenSubscriptionModal}
        />
      ) : (
        /* Grid Principal Abierto para Usuarios Pro */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start pt-1 border-t border-stone-900/8 dark:border-white/10">

          {/* COLUMNA IZQUIERDA: ÍNDICE DE RECETAS + FORMULADOR PERSONALIZADO */}
          <div className="lg:col-span-5 space-y-6 pt-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-stone-800 dark:text-stone-200 text-xs font-black tracking-wider uppercase flex items-center gap-1.5">
                  <ChefHat className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isEn
                      ? `Recipe Catalog (${availableRecipes.length})`
                      : `Catálogo de Recetas (${availableRecipes.length})`}
                  </span>
                </h2>
              </div>

              {/* Índice editorial divide-y (sin tarjetas blancas) */}
              <div className="divide-y divide-stone-900/8 dark:divide-white/10 border-t border-stone-900/8 dark:border-white/10">
                {availableRecipes.map((recipe) => {
                  const isSelected = selectedRecipeId === recipe.id && !generatedReport;
                  const medallion = RECIPE_MEDALLION[recipe.id] || {
                    emoji: '🍲',
                    classes: 'bg-stone-100 dark:bg-stone-800 border-stone-200/80 dark:border-stone-700',
                  };
                  const allergyHits = recipeAllergyMap[recipe.id] || [];

                  return (
                    <button
                      type="button"
                      key={recipe.id}
                      id={recipe.id === availableRecipes[0]?.id ? 'barf-first-recipe-card' : undefined}
                      onClick={() => {
                        setSelectedRecipeId(recipe.id);
                        setGeneratedReport(null);
                      }}
                      className={`w-full text-left py-3 px-2.5 -mx-2.5 rounded-xl transition-colors cursor-pointer flex items-start gap-3 ${
                        isSelected
                          ? 'bg-emerald-50/75 dark:bg-emerald-950/30 border-l-2 border-emerald-600 rounded-l-none pl-3'
                          : 'hover:bg-stone-100/70 dark:hover:bg-stone-800/40'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 mt-0.5 ${medallion.classes}`}
                        aria-hidden="true"
                      >
                        {medallion.emoji}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center flex-wrap gap-1.5">
                          <span className={`text-2xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                            recipe.category === 'BARF'
                              ? 'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                              : recipe.category === 'Cocida'
                              ? 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          }`}>
                            {getCategoryLabel(recipe.category, lang)}
                          </span>
                          <span className="text-2xs font-medium text-stone-500 dark:text-stone-400">
                            {recipe.petType === 'both'
                              ? isEn
                                ? '🐶 & 🐱'
                                : '🐶 y 🐱'
                              : recipe.petType === 'dog'
                              ? isEn
                                ? '🐶 Dogs'
                                : '🐶 Caninos'
                              : isEn
                              ? '🐱 Cats'
                              : '🐱 Felinos'}
                          </span>
                          {allergyHits.length > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-2xs font-bold px-1.5 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60">
                              ⚠️ {isEn ? 'Allergy' : 'Alergia'}
                            </span>
                          )}
                        </div>

                        <h3 className={`font-heading font-extrabold text-xs sm:text-sm leading-snug ${
                          isSelected
                            ? 'text-emerald-950 dark:text-emerald-200'
                            : 'text-stone-900 dark:text-stone-100'
                        }`}>
                          {recipe.name}
                        </h3>
                        <p className="text-2xs text-stone-500 dark:text-stone-400 leading-relaxed">
                          {recipe.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Formulario Generador con tus Ingredientes (Sección abierta, sin tarjeta exterior) */}
            <div className="pt-5 border-t border-stone-900/10 dark:border-white/12 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-sm shrink-0">
                    🧪
                  </span>
                  <h3 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider break-words">
                    {isEn ? 'Customize with Your Ingredients' : 'Personalizar con tus Ingredientes'}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-2xs font-bold text-emerald-800 dark:text-emerald-300 shrink-0">
                  <ShieldCheck className="w-3 h-3 shrink-0" />
                  <span>{isEn ? 'Toxic Guard' : 'Filtro Tóxico'}</span>
                </span>
              </div>

              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                {isEn
                  ? `Select verified safe ingredients or type what you have at home. Toxic foods and ${pet.name}’s allergies are automatically blocked:`
                  : `Selecciona ingredientes seguros verificados o escribe los que tienes en casa. Los alimentos tóxicos y alergias de ${pet.name} se bloquean automáticamente:`}
              </p>

              {/* Chips rápidos de ingredientes seguros verificados */}
              <div className="space-y-2.5">
                <div className="space-y-1.5">
                  <span className="text-2xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                    {isEn ? 'Safe Proteins' : 'Proteínas seguras'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {quickChips.proteins.map((chip) => {
                      const active = safetyReport.safe.some((s) => s.ingredient.id === chip.id);
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => handleToggleQuickChip(chip)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900 dark:bg-emerald-700 dark:border-emerald-600'
                              : 'bg-transparent hover:bg-stone-100/80 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-300 border-stone-200/90 dark:border-stone-700'
                          }`}
                        >
                          {active ? <Check className="w-3 h-3 shrink-0" /> : <Plus className="w-3 h-3 shrink-0 opacity-70" />}
                          <span>{getSafeIngredientLabel(chip, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="text-2xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                    {isEn ? 'Safe Veggies, Carbs & Fats' : 'Vegetales, Fibra y Grasas seguras'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[...quickChips.vegCarbs, ...quickChips.fatAddons].map((chip) => {
                      const active = safetyReport.safe.some((s) => s.ingredient.id === chip.id);
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => handleToggleQuickChip(chip)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? 'bg-stone-900 text-white border-stone-900 dark:bg-emerald-700 dark:border-emerald-600'
                              : 'bg-transparent hover:bg-stone-100/80 dark:hover:bg-stone-800/60 text-stone-700 dark:text-stone-300 border-stone-200/90 dark:border-stone-700'
                          }`}
                        >
                          {active ? <Check className="w-3 h-3 shrink-0" /> : <Plus className="w-3 h-3 shrink-0 opacity-70" />}
                          <span>{getSafeIngredientLabel(chip, lang)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <form onSubmit={handleGenerateCustomRecipe} className="space-y-2.5">
                <input
                  type="text"
                  value={customIngredients}
                  onChange={(e) => {
                    setCustomIngredients(e.target.value);
                    setGeneratedReport(null);
                  }}
                  placeholder={
                    isEn
                      ? 'e.g., Chicken breast, carrot, sweet potato...'
                      : 'Ej: Pechuga de pollo, zanahoria, camote...'
                  }
                  className={`w-full px-3 py-2 text-xs border rounded-xl focus:outline-none focus:ring-2 bg-white/80 dark:bg-stone-900/70 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 transition-colors ${
                    safetyReport.hasCriticalRisk
                      ? 'border-red-500 dark:border-red-500 focus:ring-red-500 bg-red-50/40 dark:bg-red-950/20'
                      : 'border-stone-200/90 dark:border-stone-700 focus:ring-emerald-500'
                  }`}
                />

                {/* ALERTA ROJA CRÍTICA: Tóxicos o Alergias (Bloqueo Duro) */}
                {safetyReport.hasCriticalRisk && (
                  <div
                    role="alert"
                    className="border-l-2 border-red-600 bg-red-50/60 dark:bg-red-950/30 rounded-r-xl pl-3.5 pr-3 py-3 space-y-2.5 animate-fade-in"
                  >
                    <div className="flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <p className="text-xs font-black text-red-900 dark:text-red-200 leading-tight">
                          {isEn
                            ? `Recipe Blocked: Unsafe Ingredients for ${pet.name}`
                            : `Receta Bloqueada: Ingredientes Peligrosos para ${pet.name}`}
                        </p>
                        <p className="text-2xs text-red-800/90 dark:text-red-300/90 leading-snug">
                          {isEn
                            ? 'NutriPet will never calculate portions for toxic foods or registered allergens.'
                            : 'NutriPet nunca calcula gramajes para alimentos tóxicos ni alérgenos registrados.'}
                        </p>
                      </div>
                    </div>

                    <ul className="divide-y divide-red-200/70 dark:divide-red-900/40 text-2xs">
                      {safetyReport.blocked.map((item, idx) => (
                        <li key={`${item.rule.id}-${idx}`} className="py-1.5 first:pt-0 last:pb-0 space-y-0.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-extrabold text-red-900 dark:text-red-100">
                              ⛔ {item.raw}{' '}
                              <span className="font-semibold text-red-700 dark:text-red-300">
                                ({isEn ? item.rule.labelEn : item.rule.labelEs})
                              </span>
                            </span>
                            <span className="text-2xs font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-600 text-white shrink-0">
                              {item.rule.severity === 'mortal'
                                ? isEn
                                  ? 'Lethal / Toxic'
                                  : 'Tóxico / Mortal'
                                : isEn
                                ? 'Prohibited'
                                : 'Prohibido'}
                            </span>
                          </div>
                          <p className="text-red-800 dark:text-red-200/90 leading-snug">
                            {isEn ? item.rule.reasonEn : item.rule.reasonEs}
                          </p>
                        </li>
                      ))}

                      {safetyReport.allergies.map((item, idx) => (
                        <li key={`allergy-${idx}`} className="py-1.5 first:pt-0 last:pb-0 space-y-0.5">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-extrabold text-red-900 dark:text-red-100">
                              ⚠️ {item.raw}
                            </span>
                            <span className="text-2xs font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-600 text-white shrink-0">
                              {isEn ? 'Pet Allergy' : 'Alergia Registrada'}
                            </span>
                          </div>
                          <p className="text-red-800 dark:text-red-200/90 leading-snug">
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
                      className="w-full py-1.5 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white text-2xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {safetyReport.safe.length > 0
                          ? isEn
                            ? 'Remove unsafe items & keep safe ones'
                            : 'Quitar ingredientes peligrosos y dejar los seguros'
                          : isEn
                          ? 'Clear unsafe ingredients'
                          : 'Limpiar ingredientes peligrosos'}
                      </span>
                    </button>
                  </div>
                )}

                {/* AVISO FAIL-CLOSED: Ingredientes no verificados */}
                {!safetyReport.hasCriticalRisk && safetyReport.unknown.length > 0 && (
                  <div className="border-l-2 border-amber-500 pl-3 py-1 text-2xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      {isEn ? (
                        <>
                          <strong>Unverified items excluded for safety:</strong>{' '}
                          {safetyReport.unknown.join(', ')}. Use verified pet-safe ingredients or consult your veterinarian before adding them.
                        </>
                      ) : (
                        <>
                          <strong>No verificados (excluidos por seguridad):</strong>{' '}
                          {safetyReport.unknown.join(', ')}. Usa ingredientes seguros verificados o consulta con tu veterinario antes de incluirlos.
                        </>
                      )}
                    </p>
                  </div>
                )}

                {/* RESUMEN POSITIVO: Ingredientes seguros verificados */}
                {safetyReport.canGenerate && (
                  <div className="border-l-2 border-emerald-500 pl-3 py-1 text-2xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="leading-snug space-y-0.5">
                      <p className="font-semibold">
                        {isEn
                          ? `${safetyReport.safe.length} verified safe ingredient${safetyReport.safe.length > 1 ? 's' : ''} ready to formulate.`
                          : `${safetyReport.safe.length} ingrediente${safetyReport.safe.length > 1 ? 's seguros verificados listos' : ' seguro verificado listo'} para formular.`}
                      </p>
                      {safetyReport.missingProtein && (
                        <p className="text-amber-800 dark:text-amber-300">
                          {isEn
                            ? 'Tip: Add a lean animal protein (chicken, turkey, beef, fish) as the main base.'
                            : 'Consejo: Añade una proteína animal magra (pollo, pavo, res, pescado) como base principal.'}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={aiGenerating || !safetyReport.canGenerate}
                  className={`w-full py-2 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 ${
                    safetyReport.hasCriticalRisk
                      ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-800 cursor-not-allowed'
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
                  }`}
                >
                  {safetyReport.hasCriticalRisk ? (
                    <>
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isEn
                          ? 'Blocked — Remove Toxic Ingredients'
                          : 'Bloqueado — Quita Ingredientes Tóxicos'}
                      </span>
                    </>
                  ) : aiGenerating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>{isEn ? 'Calculating ration...' : 'Calculando ración...'}</span>
                    </>
                  ) : (
                    <>
                      <Utensils className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {isEn ? 'Formulate with My Ingredients' : 'Formular con mis Ingredientes'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* COLUMNA DERECHA: DETALLE EDITORIAL ABIERTO (SIN TARJETA GIGANTE) */}
          <section className="lg:col-span-7 lg:border-l lg:border-stone-900/8 dark:lg:border-white/10 lg:pl-7 pt-3 space-y-6">

            {generatedReport && generatedReport.canGenerate ? (
              /* Vista de Receta Personalizada Verificada — Lienzo abierto */
              <div className="space-y-6 animate-fade-in">

                {/* Barra Superior de Navegación y Acciones */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-stone-900/8 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setGeneratedReport(null)}
                    className="px-3 py-1.5 rounded-full border border-emerald-600/30 text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 font-bold text-xs transition-all cursor-pointer shrink-0"
                  >
                    {isEn ? '← Back to Catalog' : '← Volver al Catálogo'}
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyRecipe}
                      className="shrink-0 px-3 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border border-stone-200/70 dark:border-stone-700"
                      title={isEn ? 'Copy custom recipe' : 'Copiar receta personalizada'}
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {copied ? (isEn ? 'Copied!' : '¡Copiado!') : isEn ? 'Copy' : 'Copiar'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={handleShareWhatsApp}
                      className="shrink-0 px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-[#062b17] rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                      title={isEn ? 'Share via WhatsApp' : 'Enviar por WhatsApp'}
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Hero Editorial de Receta Personalizada */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-2xl shrink-0">
                      👨‍🍳
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-2xs font-bold text-stone-700 dark:text-stone-200">
                          <span>{pet.type === 'dog' ? '🐶' : '🐱'}</span>
                          <span>{pet.name} • {formattedPetWeight}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-2xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                          <ShieldCheck className="w-3 h-3 shrink-0" />
                          <span>FEDIAF &amp; NRC</span>
                        </span>
                      </div>

                      <h2 className="font-heading font-black text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                        {isEn
                          ? 'Balanced Custom Homemade Formula'
                          : 'Fórmula Casera Personalizada Balanceada'}
                      </h2>
                      <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                        {isEn ? 'Verified safe ingredients:' : 'Ingredientes seguros verificados:'}{' '}
                        <strong className="text-stone-800 dark:text-stone-200">{activeSafeSummary}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 pl-15 sm:pl-0">
                    <span className="text-2xs font-mono uppercase tracking-wider text-stone-400 block font-bold">
                      {isEn ? 'Total Ration' : 'Ración Total'}
                    </span>
                    <span className="font-heading font-black text-lg sm:text-xl text-emerald-700 dark:text-emerald-400 block leading-tight font-tabular">
                      ~{formattedDailyTotal} / {isEn ? 'day' : 'día'}
                    </span>
                  </div>
                </div>

                {generatedReport.unknown.length > 0 && (
                  <div className="border-l-2 border-amber-500 pl-3.5 py-1 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      {isEn ? (
                        <>
                          <strong>Excluded from formula (unverified):</strong>{' '}
                          {generatedReport.unknown.join(', ')}.
                        </>
                      ) : (
                        <>
                          <strong>Excluidos de la fórmula (no verificados):</strong>{' '}
                          {generatedReport.unknown.join(', ')}.
                        </>
                      )}
                    </p>
                  </div>
                )}

                {generatedReport.missingProtein && (
                  <div className="border-l-2 border-amber-500 pl-3.5 py-1 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      {isEn
                        ? `You did not enter an animal protein source. We kept your vegetables in the fiber slot (${vegPct}%) and included a suggested lean protein base (${proteinPct}%) required for ${pet.name}.`
                        : `No ingresaste una fuente de proteína animal. Ubicamos tus vegetales en el bloque de fibra (${vegPct}%) e incluimos una proteína magra sugerida (${proteinPct}%) indispensable para ${pet.name}.`}
                    </p>
                  </div>
                )}

                {/* Tabla Editorial Abierta del Desglose Diario */}
                <div className="space-y-2">
                  <h3 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      {isEn
                        ? 'Exact Daily Nutritional Breakdown'
                        : 'Desglose Nutricional Exacto por Día'}
                    </span>
                  </h3>

                  <div className="divide-y divide-stone-900/8 dark:divide-white/10 border-y border-stone-900/8 dark:border-white/10">
                    {/* 1. Proteína Base */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200/70 dark:border-rose-800/60 flex items-center justify-center text-base shrink-0 mt-0.5">
                          🥩
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-snug block">
                            {isEn ? 'Primary Lean Protein:' : 'Proteína Magra Principal:'} {customPrimaryProtein}
                          </span>
                          <span className="text-2xs text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Gently steam or boil in plain water with no salt or seasonings.'
                              : 'Cocción suave al vapor o en agua hirviendo sin sal ni condimentos.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-700 dark:text-emerald-400 font-black text-base block leading-none font-tabular">
                          {displayPortionValue(customProteinGrams, lang)} {pUnit}
                        </span>
                        <span className="text-2xs font-semibold text-stone-400 block mt-0.5 font-tabular">
                          {proteinPct}%
                        </span>
                      </div>
                    </div>

                    {/* 2. Vegetales y Fibra */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/60 flex items-center justify-center text-base shrink-0 mt-0.5">
                          🥕
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-snug block">
                            {isEn ? 'Vegetables & Digestive Fiber:' : 'Vegetales y Fibra Digestiva:'} {customVeggies}
                          </span>
                          <span className="text-2xs text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Steam and mash into a fine puree for optimal intestinal absorption.'
                              : 'Hervir al vapor y triturar en puré fino para máxima absorción intestinal.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-700 dark:text-emerald-400 font-black text-base block leading-none font-tabular">
                          {displayPortionValue(customVeggieGrams, lang)} {pUnit}
                        </span>
                        <span className="text-2xs font-semibold text-stone-400 block mt-0.5 font-tabular">
                          {vegPct}%
                        </span>
                      </div>
                    </div>

                    {/* 3. Ácidos Grasos */}
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-center text-base shrink-0 mt-0.5">
                          🫒
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-snug block">
                            {isEn
                              ? `Healthy Fatty Acids (${customFatsLabel})`
                              : `Ácidos Grasos y Salud (${customFatsLabel})`}
                          </span>
                          <span className="text-2xs text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Always add raw at room temperature right before serving.'
                              : 'Añadir siempre en crudo y a temperatura ambiente justo antes de servir.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-700 dark:text-emerald-400 font-black text-base block leading-none font-tabular">
                          {displayPortionValue(customFatsGrams, lang)} {pUnit}
                        </span>
                        <span className="text-2xs font-semibold text-stone-400 block mt-0.5 font-tabular">
                          {fatPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Seguridad Nutricional con borde izquierdo */}
                <div className="border-l-2 border-amber-500 pl-3.5 py-1 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 leading-relaxed">
                    {activePrepNotes.length > 0 && (
                      <p className="font-semibold text-amber-950 dark:text-amber-100">
                        {isEn ? 'Preparation Precautions: ' : 'Precauciones de preparación: '}
                        {activePrepNotes.join(' ')}
                      </p>
                    )}
                    {pet.type === 'cat' && (
                      <p className="font-semibold text-amber-950 dark:text-amber-100">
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
                    <p className="text-2xs text-amber-900/80 dark:text-amber-300/80">
                      {isEn
                        ? 'These FEDIAF/NRC guidelines are for reference and do not replace a board-certified veterinary nutritionist’s formulation.'
                        : 'Estas pautas FEDIAF/NRC son orientativas y no reemplazan la formulación de un médico veterinario nutricionista.'}
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              /* Vista de Receta del Catálogo — Lienzo editorial abierto */
              <div className="space-y-6 animate-fade-in">

                {/* Hero de la Receta */}
                <div className="space-y-3 pb-4 border-b border-stone-900/8 dark:border-white/10">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div
                        className={`w-12 h-12 rounded-2xl border flex items-center justify-center text-2xl shrink-0 ${currentMedallion.classes}`}
                        aria-hidden="true"
                      >
                        {currentMedallion.emoji}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className={`text-2xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md border shrink-0 ${
                            currentRecipe.category === 'BARF'
                              ? 'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                              : currentRecipe.category === 'Cocida'
                              ? 'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          }`}>
                            {getCategoryLabel(currentRecipe.category, lang)}
                          </span>
                          <span className="text-2xs text-stone-500 dark:text-stone-400 font-medium leading-snug">
                            {currentRecipe.cookingMethod}
                          </span>
                        </div>

                        <h2 className="font-heading font-black text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                          {currentRecipe.name}
                        </h2>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyRecipe}
                        className="shrink-0 px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 rounded-xl text-2xs font-bold transition-all cursor-pointer flex items-center gap-1 border border-stone-200/70 dark:border-stone-700"
                        title={isEn ? 'Copy recipe text' : 'Copiar texto de la receta'}
                      >
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {copied ? (isEn ? 'Copied!' : '¡Copiado!') : isEn ? 'Copy' : 'Copiar'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleShareWhatsApp}
                        className="shrink-0 px-2.5 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-[#062b17] rounded-xl text-2xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        title={isEn ? 'Share via WhatsApp' : 'Enviar por WhatsApp'}
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {currentRecipe.description}
                  </p>
                </div>

                {/* Alerta proactiva si la receta coincide con una alergia registrada del perfil */}
                {currentRecipeAllergies.length > 0 && (
                  <div
                    role="alert"
                    className="border-l-2 border-rose-500 bg-rose-50/50 dark:bg-rose-950/25 rounded-r-xl pl-3.5 pr-3 py-2.5 flex items-start gap-2.5 text-xs text-rose-950 dark:text-rose-200"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <p className="leading-snug">
                      {isEn ? (
                        <>
                          <strong>Allergy alert for {pet.name}:</strong> This menu contains ingredients matching registered allergy{' '}
                          <strong>“{currentRecipeAllergies.join(', ')}”</strong>. Choose an alternative protein menu (such as Turkey or Beef) or customize your own safe ingredients.
                        </>
                      ) : (
                        <>
                          <strong>Aviso de alergia para {pet.name}:</strong> Este menú contiene ingredientes que coinciden con la alergia registrada{' '}
                          <strong>“{currentRecipeAllergies.join(', ')}”</strong>. Te sugerimos elegir otra proteína (como Pavo o Ternera) o formular con tus ingredientes seguros.
                        </>
                      )}
                    </p>
                  </div>
                )}

                {/* Tabla abierta de Ingredientes Exactos por Peso */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {isEn
                          ? `Exact Ingredients for ${pet.name}`
                          : `Ingredientes Exactos para ${pet.name}`}
                      </span>
                    </h3>
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 font-tabular">
                      {formattedDailyTotal} / {isEn ? 'day' : 'día'}
                    </span>
                  </div>

                  <div className="divide-y divide-stone-900/8 dark:divide-white/10 border-y border-stone-900/8 dark:border-white/10">
                    {currentRecipe.ingredientBreakdown.map((ing, idx) => {
                      const exactGrams = getIngredientGrams(currentRecipe, idx);
                      return (
                        <div
                          key={idx}
                          className="py-2.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex-1 min-w-0 pr-2">
                            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-snug block">
                              {ing.name}
                            </span>
                            {ing.note && (
                              <span className="text-2xs text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                                {ing.note}
                              </span>
                            )}
                          </div>
                          <div className="shrink-0 text-right font-tabular">
                            <span className="text-sm sm:text-base font-black text-emerald-700 dark:text-emerald-400 block leading-none">
                              {displayPortionValue(exactGrams, lang)} {pUnit}
                            </span>
                            <span className="text-2xs font-medium text-stone-400 block mt-0.5">
                              {ing.percentage}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Beneficios Clínicos (franja abierta con borde esmeralda) */}
                <div className="border-l-2 border-emerald-500 pl-3.5 py-0.5 space-y-1.5">
                  <span className="text-2xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 block">
                    {isEn ? 'Clinical Menu Benefits' : 'Beneficios Clínicos del Menú'}
                  </span>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-700 dark:text-stone-300">
                    {currentRecipe.benefits.map((b, i) => (
                      <li key={i} className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Paso a Paso de Preparación (lista numerada abierta) */}
                <div className="space-y-2.5">
                  <h3 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <ChefHat className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isEn ? 'Step-by-Step Instructions' : 'Instrucciones Paso a Paso'}</span>
                  </h3>

                  <ol className="divide-y divide-stone-900/6 dark:divide-white/8 text-xs text-stone-700 dark:text-stone-300">
                    {currentRecipe.instructions.map((step, idx) => (
                      <li key={idx} className="py-2.5 first:pt-1 last:pb-0 flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 font-black text-2xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Aviso de Salud NutriPet (callout editorial al pie) */}
                <div className="border-l-2 border-amber-500 pl-3.5 py-1 text-2xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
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
                </div>

              </div>
            )}

          </section>
        </div>
      )}

    </div>
  );
};

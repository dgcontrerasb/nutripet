import React, { useState } from 'react';
import { usePets } from '../context/PetContext';
import { useLanguage, Language } from '../context/LanguageContext';
import {
  displayPortionValue,
  formatPortion,
  formatWeight,
  portionUnit,
  weightUnit,
} from '../utils/units';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { ProFeatureLock } from './ProFeatureLock';
import {
  Utensils,
  AlertCircle,
  ChefHat,
  Flame,
  Copy,
  Share2,
  Crown,
  ShieldCheck,
  RefreshCw,
  Scale,
  Droplets,
  Sparkles,
} from 'lucide-react';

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
  const [aiRecipeResult, setAiRecipeResult] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const isPro = isProOrTrial;
  const currentRecipe = presetRecipes.find((r) => r.id === selectedRecipeId) || presetRecipes[0];

  // Cálculo canónico de ración diaria estimada en gramos (aprox 2.5% a 3.5% del peso corporal)
  const estimatedDailyGrams = Math.round(pet.weightKg * (pet.type === 'cat' ? 35 : 28));

  // Filtrar recetas válidas para el tipo de mascota (dog/cat)
  const availableRecipes = presetRecipes.filter((r) => r.petType === 'both' || r.petType === pet.type);

  // Desglose estructurado en gramos canónicos para la receta personalizada
  const parsedCustomList = customIngredients
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const customPrimaryProtein =
    parsedCustomList[0] || (isEn ? 'Lean meat / Chicken breast' : 'Carne magra / Pechuga');
  const customVeggies =
    parsedCustomList.length > 1
      ? parsedCustomList.slice(1).join(', ')
      : isEn
      ? 'Pet-safe vegetables & fiber (Pumpkin, Carrot, or Zucchini)'
      : 'Vegetales y fibra apta (Auyama, Zanahoria o Calabacín)';
  const customProteinGrams = Math.round(estimatedDailyGrams * 0.65);
  const customVeggieGrams = Math.round(estimatedDailyGrams * 0.25);
  const customFatsGrams = Math.round(estimatedDailyGrams * 0.10);

  const formattedPetWeight = formatWeight(pet.weightKg, lang);
  const formattedDailyTotal = formatPortion(estimatedDailyGrams, lang);
  const pUnit = portionUnit(lang);
  const wUnit = weightUnit(lang);

  const buildLocalizedCustomExport = () => {
    if (isEn) {
      return `👨‍🍳 CUSTOM HOMEMADE RECIPE FOR ${pet.name.toUpperCase()} (${formattedDailyTotal} total/day):

Based on your ingredients (${customIngredients}) and FEDIAF/NRC guidelines for ${pet.type === 'dog' ? 'dogs' : 'cats'} (${formattedPetWeight}):

1. Lean Protein Base (${customPrimaryProtein}): ${formatPortion(customProteinGrams, lang)} (65% — steam or boil in plain water, no salt)
2. Pet-Safe Veggies & Fiber (${customVeggies}): ${formatPortion(customVeggieGrams, lang)} (25% — steam and mash into a fine puree)
3. Healthy Fatty Acids (Extra-Virgin Olive or Salmon Oil): ${formatPortion(customFatsGrams, lang)} (10% — add raw at room temperature before serving)

💡 Safety Note: Always remove fruit seeds and NEVER feed cooked bones. Never add onion, garlic, grapes, or salt.${pet.type === 'cat' ? ' For cats on long-term homemade diets, veterinary taurine and calcium supplementation is essential.' : ''}

✨ Calculated with NutriPet Pro`;
    }

    return `👨‍🍳 RECETA CASERA PERSONALIZADA PARA ${pet.name.toUpperCase()} (${formattedDailyTotal} totales/día):

Basado en tus ingredientes (${customIngredients}) y en las pautas FEDIAF/NRC para ${pet.type === 'dog' ? 'caninos' : 'felinos'} de ${formattedPetWeight}:

1. Base de proteína magra (${customPrimaryProtein}): ${formatPortion(customProteinGrams, lang)} (65% — cocinar al vapor o agua sin sal)
2. Fibra y vegetales aptos (${customVeggies}): ${formatPortion(customVeggieGrams, lang)} (25% — hervir y triturar en puré)
3. Ácidos grasos y complementos (Aceite de oliva virgen o salmón): ${formatPortion(customFatsGrams, lang)} (10% — añadir en crudo al servir)

💡 Consejo: Asegúrate de retirar semillas y huesos cocidos. Nunca agregues cebolla, ajo, uvas ni sal.${pet.type === 'cat' ? ' En gatos con dieta casera a largo plazo es indispensable suplementar taurina y calcio con guía veterinaria.' : ''}

✨ Calculado en NutriPet Pro`;
  };

  const handleCopyRecipe = () => {
    if (aiRecipeResult) {
      navigator.clipboard.writeText(buildLocalizedCustomExport());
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
    currentRecipe.ingredientBreakdown.forEach((ing) => {
      const grams = Math.round((estimatedDailyGrams * ing.percentage) / 100);
      text += `• ${ing.name}: *${formatPortion(grams, lang)}* (${ing.percentage}%)\n`;
    });
    text += `━━━━━━━━━━━━━━━━━━━━━\n`;
    text += isEn
      ? `👨‍🍳 *PREPARATION:*\n${currentRecipe.instructions.map((ins, i) => `${i + 1}. ${ins}`).join('\n')}\n`
      : `👨‍🍳 *PREPARACIÓN:*\n${currentRecipe.instructions.map((ins, i) => `${i + 1}. ${ins}`).join('\n')}\n`;
    text += isEn
      ? `\n✨ _Calculated with NutriPet Pro_`
      : `\n✨ _Calculado en NutriPet Pro_`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsApp = () => {
    if (aiRecipeResult) {
      window.open(`https://wa.me/?text=${encodeURIComponent(buildLocalizedCustomExport())}`, '_blank');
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
    currentRecipe.ingredientBreakdown.forEach((ing) => {
      const grams = Math.round((estimatedDailyGrams * ing.percentage) / 100);
      text += `• ${ing.name}: ${formatPortion(grams, lang)}\n`;
    });
    text += isEn
      ? `\n👨‍🍳 *Method:* ${currentRecipe.cookingMethod}`
      : `\n👨‍🍳 *Cocción:* ${currentRecipe.cookingMethod}`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleGenerateCustomRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPro) {
      onOpenSubscriptionModal();
      return;
    }

    if (!customIngredients.trim()) return;

    setAiGenerating(true);
    setAiRecipeResult(null);

    setTimeout(() => {
      setAiRecipeResult(buildLocalizedCustomExport());
      setAiGenerating(false);
    }, 200);
  };

  return (
    <div className="space-y-4 animate-fade-in" data-weight-unit={wUnit}>

      {/* 1. HERO VERDE INSTITUCIONAL SIMÉTRICO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-4 py-3 sm:px-6 sm:py-3.5 border border-[#2a5940] shadow-xs text-center flex flex-col items-center justify-center no-print">
        <div className="relative z-10 space-y-1 max-w-lg mx-auto">
          <div className="inline-flex items-center justify-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-widest text-emerald-200/90 bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            <Crown className="w-3 h-3 text-amber-400 shrink-0" />
            <span>
              {isEn ? 'Specialized Natural Formulation' : 'Formulación Natural Especializada'}
            </span>
          </div>
          <h1 className="text-sm sm:text-base font-editorial font-semibold tracking-tight text-white leading-tight">
            {isEn ? (
              <>
                BARF Diets &{' '}
                <span className="font-editorial italic font-normal text-amber-300">
                  Homemade Recipes
                </span>
              </>
            ) : (
              <>
                Dietas BARF &{' '}
                <span className="font-editorial italic font-normal text-amber-300">
                  Recetas Caseras
                </span>
              </>
            )}
          </h1>
          <p className="text-[10px] sm:text-xs text-emerald-100/80 leading-relaxed font-normal">
            {isEn
              ? `Balanced formulations calculated ounce by ounce for ${pet.name} (${formattedPetWeight}).`
              : `Formulaciones balanceadas calculadas gramo a gramo para ${pet.name} (${formattedPetWeight}).`}
          </p>
        </div>
      </div>

      {/* 2. MICRO-CÁPSULA DE HUMEDAD (Ración BARF vs Croquetas) */}
      <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-850 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
        <div className="flex items-start sm:items-center gap-2.5 text-[11px] sm:text-xs text-stone-600 dark:text-stone-300 leading-snug">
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
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-300 shrink-0 self-start sm:self-center">
          <Scale className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
          <span>
            {isEn
              ? `Ration: ~${formattedDailyTotal}/day`
              : `Ración: ~${formattedDailyTotal}/día`}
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
                  'Smart custom generator using ingredients you have at home',
                ]
              : [
                  'Desglose exacto en gramos de músculo, huesos y vísceras',
                  'Soporte para dietas crudas BARF, cocidas y mixtas',
                  'Generador inteligente con IA según ingredientes de casa',
                ]
          }
          onOpenSubscriptionModal={onOpenSubscriptionModal}
        />
      ) : (
        /* Grid Principal para Usuarios Pro */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">

          {/* Selector de Recetas del Catálogo */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-stone-800 dark:text-stone-200 text-xs font-black tracking-wide uppercase flex items-center gap-1.5 px-1">
              <ChefHat className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {isEn
                  ? `Balanced Recipe Catalog (${availableRecipes.length}):`
                  : `Catálogo de Recetas Balanceadas (${availableRecipes.length}):`}
              </span>
            </h3>

            <div className="space-y-2.5">
              {availableRecipes.map((recipe) => {
                const isSelected = selectedRecipeId === recipe.id && !aiRecipeResult;
                return (
                  <div
                    key={recipe.id}
                    id={recipe.id === availableRecipes[0]?.id ? 'barf-first-recipe-card' : undefined}
                    onClick={() => {
                      setSelectedRecipeId(recipe.id);
                      setAiRecipeResult(null);
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 ring-1 ring-emerald-600/20 shadow-2xs'
                        : 'border-stone-200/90 dark:border-stone-800 bg-white dark:bg-[#1a231d] hover:border-stone-300 dark:hover:border-stone-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className={`text-[9.5px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                        recipe.category === 'BARF'
                          ? 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                          : recipe.category === 'Cocida'
                          ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                      }`}>
                        {getCategoryLabel(recipe.category, lang)}
                      </span>
                      <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                        {recipe.petType === 'both'
                          ? isEn
                            ? '🐶 Dog & 🐱 Cat'
                            : '🐶 Canino & 🐱 Felino'
                          : recipe.petType === 'dog'
                          ? isEn
                            ? '🐶 Dogs Only'
                            : '🐶 Solo Caninos'
                          : isEn
                          ? '🐱 Cats Only'
                          : '🐱 Solo Felinos'}
                      </span>
                    </div>

                    <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs sm:text-sm leading-snug">
                      {recipe.name}
                    </h4>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-1 line-clamp-2 leading-relaxed">
                      {recipe.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Formulario Generador con tus Ingredientes */}
            <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-3.5 sm:p-4 space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider">
                  {isEn ? 'Customize with Your Ingredients' : 'Personalizar con tus Ingredientes'}
                </h4>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                {isEn
                  ? `Enter the foods you have at home and we will calculate a balanced portion for ${pet.name}:`
                  : `Escribe qué alimentos tienes en casa y calcularemos la proporción balanceada para ${pet.name}:`}
              </p>
              <form onSubmit={handleGenerateCustomRecipe} className="space-y-2">
                <input
                  type="text"
                  value={customIngredients}
                  onChange={(e) => setCustomIngredients(e.target.value)}
                  placeholder={
                    isEn
                      ? 'e.g., Chicken breast, carrot, sweet potato...'
                      : 'Ej: Tengo pechuga, zanahoria y camote...'
                  }
                  className="w-full px-3 py-2 text-xs border border-stone-200 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-stone-50 dark:bg-stone-850 text-stone-900 dark:text-stone-100 placeholder:text-stone-400"
                />
                <button
                  type="submit"
                  disabled={aiGenerating || !customIngredients.trim()}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-2xs"
                >
                  {aiGenerating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Utensils className="w-3.5 h-3.5" />}
                  <span>
                    {aiGenerating
                      ? isEn
                        ? 'Calculating ration...'
                        : 'Calculando ración...'
                      : isEn
                      ? 'Formulate with My Ingredients'
                      : 'Formular con mis Ingredientes'}
                  </span>
                </button>
              </form>
            </div>
          </div>

          {/* Detalle de la Receta Seleccionada o Resultado */}
          <div className="lg:col-span-7 space-y-4">

            {aiRecipeResult ? (
              /* Vista de Receta Personalizada en Estilo Bento Premium */
              <div className="bg-white dark:bg-[#1a231d] border border-emerald-500/40 dark:border-emerald-700/50 rounded-2xl p-4 sm:p-6 space-y-4 shadow-xs animate-fade-in">

                {/* Barra Superior de Navegación y Acciones Rápidas */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-stone-100 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => setAiRecipeResult(null)}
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
                      className="shrink-0 px-3 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                      title={isEn ? 'Share via WhatsApp' : 'Enviar por WhatsApp'}
                    >
                      <Share2 className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Encabezado Bento con Degradado Alabastro/Esmeralda Suave */}
                <div className="rounded-2xl bg-gradient-to-br from-[#faf8f5] via-emerald-50/70 to-emerald-100/50 dark:from-stone-850 dark:via-emerald-950/30 dark:to-emerald-900/20 border border-emerald-200/80 dark:border-emerald-800/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white dark:bg-stone-800 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black text-emerald-900 dark:text-emerald-200 shadow-3xs">
                        <span>{pet.type === 'dog' ? '🐶' : '🐱'}</span>
                        <span>{pet.name} • {formattedPetWeight}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-950/70 border border-amber-300/70 dark:border-amber-800 text-[9.5px] font-mono font-black uppercase tracking-wider text-amber-900 dark:text-amber-300">
                        <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>FEDIAF & NRC</span>
                      </span>
                    </div>

                    <h3 className="font-heading font-black text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                      {isEn
                        ? 'Balanced Custom Homemade Formula'
                        : 'Fórmula Casera Personalizada Balanceada'}
                    </h3>
                    <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                      {isEn ? 'Selected base ingredients:' : 'Ingredientes base seleccionados:'}{' '}
                      <strong className="text-stone-800 dark:text-stone-200">{customIngredients}</strong>
                    </p>
                  </div>

                  <div className="bg-white/95 dark:bg-stone-900/90 border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl px-3.5 py-2.5 text-left sm:text-right shrink-0 shadow-3xs">
                    <span className="text-[9.5px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block font-bold">
                      {isEn ? 'Total Ration' : 'Ración Total'}
                    </span>
                    <span className="font-heading font-black text-base sm:text-lg text-emerald-800 dark:text-emerald-300 block leading-tight">
                      ~{formattedDailyTotal} / {isEn ? 'day' : 'día'}
                    </span>
                  </div>
                </div>

                {/* 3 Micro-Tarjetas Bento para los Ingredientes */}
                <div className="space-y-2.5">
                  <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>
                      {isEn
                        ? 'Exact Daily Nutritional Breakdown:'
                        : 'Desglose Nutricional Exacto por Día:'}
                    </span>
                  </h4>

                  <div className="grid grid-cols-1 gap-2.5">
                    {/* 1. Tarjeta Proteína Base */}
                    <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
                        <div className="w-8 h-8 rounded-xl bg-rose-100/80 dark:bg-rose-950/60 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-center shrink-0 mt-0.5">
                          <Flame className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[11.5px] sm:text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-tight block">
                            {isEn ? 'Primary Lean Protein:' : 'Proteína Magra Principal:'} {customPrimaryProtein}
                          </span>
                          <span className="text-[10px] sm:text-[10.5px] text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Gently steam or boil in plain water with no salt or seasonings.'
                              : 'Cocción suave al vapor o en agua hirviendo sin sal ni condimentos.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-800 dark:text-emerald-400 font-black text-base block leading-none">
                          {displayPortionValue(customProteinGrams, lang)} {pUnit}
                        </span>
                        <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 block mt-0.5">
                          65%
                        </span>
                      </div>
                    </div>

                    {/* 2. Tarjeta Vegetales y Fibra */}
                    <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
                        <div className="w-8 h-8 rounded-xl bg-amber-100/80 dark:bg-amber-950/60 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-center shrink-0 mt-0.5">
                          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[11.5px] sm:text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-tight block">
                            {isEn ? 'Vegetables & Digestive Fiber:' : 'Vegetales y Fibra Digestiva:'} {customVeggies}
                          </span>
                          <span className="text-[10px] sm:text-[10.5px] text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Steam and mash into a fine puree for optimal intestinal absorption.'
                              : 'Hervir al vapor y triturar en puré fino para máxima absorción intestinal.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-800 dark:text-emerald-400 font-black text-base block leading-none">
                          {displayPortionValue(customVeggieGrams, lang)} {pUnit}
                        </span>
                        <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 block mt-0.5">
                          25%
                        </span>
                      </div>
                    </div>

                    {/* 3. Tarjeta Ácidos Grasos y Salud */}
                    <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1 min-w-0 pr-2">
                        <div className="w-8 h-8 rounded-xl bg-emerald-100/80 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-center shrink-0 mt-0.5">
                          <Droplets className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-[11.5px] sm:text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-tight block">
                            {isEn
                              ? 'Healthy Fatty Acids (Extra-Virgin Olive or Salmon Oil)'
                              : 'Ácidos Grasos y Salud (Aceite de Oliva Virgen o Salmón)'}
                          </span>
                          <span className="text-[10px] sm:text-[10.5px] text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                            {isEn
                              ? 'Always add raw at room temperature right before serving.'
                              : 'Añadir siempre en crudo y a temperatura ambiente justo antes de servir.'}
                          </span>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-emerald-800 dark:text-emerald-400 font-black text-base block leading-none">
                          {displayPortionValue(customFatsGrams, lang)} {pUnit}
                        </span>
                        <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 block mt-0.5">
                          10%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tarjeta de Seguridad Nutricional */}
                <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-[11px] text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 leading-snug">
                    <p>
                      {isEn ? (
                        <>
                          <strong>Clinical & Toxicological Safety:</strong> Always remove seeds and <strong>never feed cooked bones</strong> (splintering hazard). Never add salt, onion, garlic, grapes, or seasonings.
                        </>
                      ) : (
                        <>
                          <strong>Seguridad Clínica y Toxicológica:</strong> Retira siempre semillas y <strong>prohibido dar huesos cocidos</strong> (riesgo de astillamiento). Nunca agregues sal, cebolla, ajo, uvas ni condimentos.
                        </>
                      )}
                    </p>
                    <p className="text-[10.5px] text-amber-900/90 dark:text-amber-300/90">
                      {isEn
                        ? 'These FEDIAF/NRC guidelines are for reference and do not replace a board-certified veterinary nutritionist’s formulation.'
                        : 'Estas pautas FEDIAF/NRC son orientativas y no reemplazan la formulación de un médico veterinario nutricionista.'}
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              /* Vista de Receta del Catálogo Estático */
              <div className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 sm:p-6 space-y-5 shadow-2xs">

                {/* Header de la Receta */}
                <div className="space-y-2.5 border-b border-stone-100 dark:border-stone-800 pb-4">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div className="flex items-center flex-wrap gap-2 flex-1 min-w-0">
                      <span className={`text-[10.5px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${
                        currentRecipe.category === 'BARF'
                          ? 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60'
                          : currentRecipe.category === 'Cocida'
                          ? 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                      }`}>
                        {getCategoryLabel(currentRecipe.category, lang)}
                      </span>
                      <span className="text-[11px] text-stone-500 dark:text-stone-400 font-medium leading-snug">
                        {currentRecipe.cookingMethod}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCopyRecipe}
                        className="shrink-0 px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 border border-stone-200/70 dark:border-stone-700"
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
                        className="shrink-0 px-2.5 py-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 shadow-2xs"
                        title={isEn ? 'Share via WhatsApp' : 'Enviar por WhatsApp'}
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>

                  <h3 className="font-heading font-black text-base sm:text-lg text-stone-900 dark:text-stone-100 leading-snug">
                    {currentRecipe.name}
                  </h3>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {currentRecipe.description}
                  </p>
                </div>

                {/* Porciones exactas por peso de la mascota */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {isEn
                          ? `Exact Ingredients for ${pet.name} (${formattedDailyTotal} total / day):`
                          : `Ingredientes Exactos para ${pet.name} (${formattedDailyTotal} totales / día):`}
                      </span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentRecipe.ingredientBreakdown.map((ing, idx) => {
                      const exactGrams = Math.round((estimatedDailyGrams * ing.percentage) / 100);
                      return (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-stone-50 dark:bg-stone-850/60 border border-stone-200/70 dark:border-stone-800 flex items-center justify-between gap-2"
                        >
                          <div className="flex-1 min-w-0 pr-2">
                            <span className="text-[11.5px] sm:text-xs font-extrabold text-stone-900 dark:text-stone-100 leading-tight block">
                              {ing.name}
                            </span>
                            {ing.note && (
                              <span className="text-[10px] sm:text-[10.5px] text-stone-500 dark:text-stone-400 leading-snug block mt-0.5">
                                {ing.note}
                              </span>
                            )}
                          </div>
                          <div className="shrink-0 text-right">
                            <span className="text-sm sm:text-base font-black text-emerald-700 dark:text-emerald-400 block leading-none">
                              {displayPortionValue(exactGrams, lang)} {pUnit}
                            </span>
                            <span className="text-[10px] font-medium text-stone-400 dark:text-stone-500 block mt-0.5">
                              {ing.percentage}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Beneficios Nutricionales */}
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-300 block">
                    {isEn ? '✨ Clinical Menu Benefits:' : '✨ Beneficios Clínicos del Menú:'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentRecipe.benefits.map((b, i) => (
                      <span key={i} className="text-[11px] text-emerald-800 dark:text-emerald-200 font-semibold bg-white dark:bg-stone-850 px-2.5 py-1 rounded-lg border border-emerald-200/70 dark:border-emerald-800/60 shadow-3xs">
                        ✓ {b}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Paso a Paso de Preparación */}
                <div className="space-y-2.5">
                  <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <ChefHat className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isEn ? 'Step-by-Step Instructions:' : 'Instrucciones Paso a Paso:'}</span>
                  </h4>

                  <ol className="space-y-2 text-xs text-stone-700 dark:text-stone-300">
                    {currentRecipe.instructions.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 bg-stone-50/80 dark:bg-stone-850/50 p-3 rounded-xl border border-stone-200/60 dark:border-stone-800">
                        <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Disclaimer Nutricional en Cápsula Compacta Ámbar */}
                <div className="p-3 bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 rounded-xl text-[11px] text-amber-950 dark:text-amber-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-snug">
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

          </div>
        </div>
      )}

    </div>
  );
};

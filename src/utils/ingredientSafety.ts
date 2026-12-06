import type { PetType } from '../types';
import type { Language } from '../context/LanguageContext';

export type IngredientGroup = 'protein' | 'veg_carb' | 'fat_addon';
export type BlockSeverity = 'mortal' | 'danger';

export interface BlockedIngredientRule {
  id: string;
  severity: BlockSeverity;
  appliesTo: 'both' | 'dog' | 'cat';
  labelEs: string;
  labelEn: string;
  reasonEs: string;
  reasonEn: string;
  /** Aliases normalized (lowercase, no accents). Matched on word boundaries. */
  aliases: string[];
  /** If true, phrases like "sin <alias>" or "no <alias>" will not trigger this rule. */
  allowNegated?: boolean;
}

export interface SafeIngredientDef {
  id: string;
  group: IngredientGroup;
  appliesTo: 'both' | 'dog' | 'cat';
  labelEs: string;
  labelEn: string;
  quickChip?: boolean;
  aliases: string[];
  prepNoteEs?: string;
  prepNoteEn?: string;
}

export interface EvaluatedBlockedItem {
  raw: string;
  rule: BlockedIngredientRule;
}

export interface EvaluatedAllergyItem {
  raw: string;
  matchedAllergy: string;
}

export interface EvaluatedSafeItem {
  raw: string;
  ingredient: SafeIngredientDef;
}

export interface IngredientSafetyReport {
  tokens: string[];
  blocked: EvaluatedBlockedItem[];
  allergies: EvaluatedAllergyItem[];
  safe: EvaluatedSafeItem[];
  unknown: string[];
  proteins: EvaluatedSafeItem[];
  vegCarbs: EvaluatedSafeItem[];
  fatAddons: EvaluatedSafeItem[];
  /** True only when there are zero blocked/allergy items and at least one verified safe ingredient. */
  canGenerate: boolean;
  /** True when user entered at least one blocked toxic item or registered allergen. */
  hasCriticalRisk: boolean;
  /** True when user entered safe vegetables/fats but no verified protein source. */
  missingProtein: boolean;
}

export function normalizeText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[()[\]{}.,;:!?¿¡"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesAlias(normalizedToken: string, alias: string, allowNegated = false): boolean {
  const escaped = escapeRegex(alias);
  // Word-boundary match allowing optional Spanish/English plural suffix (s/es)
  const regex = new RegExp(`(?:^|\\s)${escaped}(?:es|s)?(?:\\s|$)`, 'i');
  if (!regex.test(normalizedToken)) return false;

  if (allowNegated) {
    const negatedRegex = new RegExp(
      `(?:^|\\s)(?:sin|no|without|free of|libre de)\\s+(?:\\w+\\s+)?${escaped}(?:es|s)?(?:\\s|$)`,
      'i'
    );
    if (negatedRegex.test(normalizedToken)) return false;
  }

  return true;
}

export const BLOCKED_INGREDIENT_RULES: BlockedIngredientRule[] = [
  {
    id: 'allium_onion_garlic',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Cebolla, Ajo, Puerro o Cebollín',
    labelEn: 'Onion, Garlic, Leek or Chives',
    reasonEs:
      'Contienen tiosulfatos y compuestos organosulfurados que destruyen los glóbulos rojos y causan anemia hemolítica severa (crudos, cocidos o en polvo).',
    reasonEn:
      'Contain thiosulfates and organosulfides that destroy red blood cells and trigger severe hemolytic anemia (raw, cooked, or powdered).',
    aliases: [
      'cebolla',
      'cebollin',
      'cebolleta',
      'cebolla larga',
      'cebolla morada',
      'cebolla cabezona',
      'cebolla en polvo',
      'ajo',
      'ajo en polvo',
      'diente de ajo',
      'puerro',
      'poro',
      'chalote',
      'echalote',
      'onion',
      'garlic',
      'leek',
      'chive',
      'shallot',
      'scallion',
      'spring onion',
      'allium',
    ],
    allowNegated: true,
  },
  {
    id: 'grapes_raisins',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Uvas o Pasas',
    labelEn: 'Grapes or Raisins',
    reasonEs:
      'Pueden provocar fallo renal agudo e irreversible incluso en cantidades mínimas.',
    reasonEn:
      'Can trigger acute, irreversible kidney failure even in very small amounts.',
    aliases: ['uva', 'pasa', 'uva pasa', 'pasita', 'sultana', 'grape', 'raisin', 'currant'],
  },
  {
    id: 'chocolate_cocoa',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Chocolate o Cacao',
    labelEn: 'Chocolate or Cocoa',
    reasonEs:
      'Contienen teobromina y cafeína, tóxicas para el sistema nervioso y cardíaco de perros y gatos.',
    reasonEn:
      'Contain theobromine and caffeine, which are toxic to canine and feline nervous and cardiac systems.',
    aliases: ['chocolate', 'cacao', 'cocoa', 'nutella', 'brownie', 'chocolatina'],
  },
  {
    id: 'xylitol_sweetener',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Xilitol o Edulcorantes Artificiales',
    labelEn: 'Xylitol or Artificial Sweeteners',
    reasonEs:
      'Dispara una liberación masiva de insulina causando hipoglucemia fulminante y fallo hepático agudo.',
    reasonEn:
      'Triggers rapid insulin release causing life-threatening hypoglycemia and acute liver failure.',
    aliases: [
      'xilitol',
      'xylitol',
      'edulcorante',
      'sweetener',
      'azucar de abedul',
      'birch sugar',
      'chicle',
      'gum',
    ],
  },
  {
    id: 'cooked_bones',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Huesos Cocidos',
    labelEn: 'Cooked Bones',
    reasonEs:
      'Al cocinarse se vuelven quebradizos y se astillan en fragmentos filosos que pueden perforar esófago o intestinos.',
    reasonEn:
      'Cooking makes bones brittle and prone to splintering into sharp shards that can perforate the GI tract.',
    aliases: [
      'hueso cocido',
      'huesos cocidos',
      'hueso hervido',
      'huesos hervidos',
      'hueso asado',
      'huesos asados',
      'hueso frito',
      'cooked bone',
      'boiled bone',
      'roasted bone',
    ],
  },
  {
    id: 'macadamia_toxic_nuts',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Nueces de Macadamia y Frutos Secos Tóxicos',
    labelEn: 'Macadamia & Toxic Nuts',
    reasonEs:
      'Las nueces de macadamia son altamente neurotóxicas y otras nueces implican alto riesgo de pancreatitis y obstrucción.',
    reasonEn:
      'Macadamia nuts are highly neurotoxic, and other nuts carry high risks of pancreatitis and obstruction.',
    aliases: [
      'macadamia',
      'nuez de macadamia',
      'nueces de macadamia',
      'nuez',
      'nueces',
      'walnut',
      'pecan',
      'almendra',
      'almond',
      'pistacho',
      'pistachio',
    ],
  },
  {
    id: 'avocado',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Aguacate / Palta',
    labelEn: 'Avocado',
    reasonEs:
      'Contiene persina y un exceso de grasa que puede desencadenar vómitos, diarrea y pancreatitis aguda.',
    reasonEn:
      'Contains persin and excessive fat that can trigger vomiting, diarrhea, and acute pancreatitis.',
    aliases: ['aguacate', 'palta', 'avocado', 'guacamole'],
  },
  {
    id: 'alcohol',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Alcohol o Bebidas Alcohólicas',
    labelEn: 'Alcoholic Beverages',
    reasonEs:
      'Incluso pequeñas cantidades provocan depresión del sistema nervioso central, hipotermia y fallo respiratorio.',
    reasonEn:
      'Even small amounts cause central nervous system depression, hypothermia, and respiratory failure.',
    aliases: ['alcohol', 'cerveza', 'vino', 'licor', 'ron', 'whisky', 'vodka', 'beer', 'wine', 'liquor'],
  },
  {
    id: 'caffeine_coffee_tea',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Café, Té o Cafeína',
    labelEn: 'Coffee, Tea or Caffeine',
    reasonEs:
      'Estimulante metilxantínico que causa taquicardia, arritmias, temblores y convulsiones.',
    reasonEn:
      'Methylxanthine stimulant that causes rapid heart rate, arrhythmias, tremors, and seizures.',
    aliases: [
      'cafe',
      'cafeina',
      'espresso',
      'te negro',
      'te verde',
      'matcha',
      'yerba mate',
      'energizante',
      'coffee',
      'caffeine',
      'black tea',
      'green tea',
      'energy drink',
    ],
  },
  {
    id: 'raw_yeast_dough',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Masa Cruda con Levadura',
    labelEn: 'Raw Yeast Dough',
    reasonEs:
      'Fermenta y se expande en el estómago generando riesgo de torsión gástrica e intoxicación por etanol.',
    reasonEn:
      'Ferments and expands inside the stomach, risking gastric torsion (bloat) and ethanol toxicity.',
    aliases: ['masa cruda', 'levadura', 'raw dough', 'yeast dough', 'yeast'],
  },
  {
    id: 'nutmeg',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Nuez Moscada',
    labelEn: 'Nutmeg',
    reasonEs:
      'Contiene miristicina, un compuesto neurotóxico que causa desorientación, taquicardia y convulsiones.',
    reasonEn:
      'Contains myristicin, a neurotoxic compound that causes disorientation, rapid heart rate, and seizures.',
    aliases: ['nuez moscada', 'nutmeg'],
  },
  {
    id: 'fruit_pits_seeds',
    severity: 'mortal',
    appliesTo: 'both',
    labelEs: 'Semillas o Carozos de Frutas',
    labelEn: 'Fruit Pits or Seeds',
    reasonEs:
      'Las semillas de manzana, durazno, cereza o ciruela contienen glucósidos cianogénicos y riesgo de obstrucción.',
    reasonEn:
      'Apple seeds and stone-fruit pits contain cyanogenic glycosides and pose a choking/obstruction risk.',
    aliases: [
      'semilla de manzana',
      'semillas de manzana',
      'corazon de manzana',
      'apple seed',
      'apple core',
      'carozo',
      'hueso de durazno',
      'hueso de aguacate',
      'hueso de cereza',
      'peach pit',
      'cherry pit',
    ],
    allowNegated: true,
  },
  {
    id: 'raw_potato_green_tomato',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Papa Cruda o Tomate Verde',
    labelEn: 'Raw Potato or Green Tomato',
    reasonEs:
      'Contienen solanina, un alcaloide tóxico para el sistema digestivo y nervioso. La papa solo puede darse bien cocida y sin piel.',
    reasonEn:
      'Contain solanine, an alkaloid toxic to the digestive and nervous systems. Potatoes must always be fully cooked and peeled.',
    aliases: [
      'papa cruda',
      'patata cruda',
      'cascara de papa',
      'tomate verde',
      'hoja de tomate',
      'raw potato',
      'potato peel',
      'green tomato',
    ],
  },
  {
    id: 'salt_seasonings_sauces',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Sal, Caldos Comerciales o Salsas',
    labelEn: 'Salt, Commercial Bouillon or Sauces',
    reasonEs:
      'El exceso de sodio provoca intoxicación salina y sobrecarga renal; los cubitos y salsas suelen contener cebolla y ajo ocultos.',
    reasonEn:
      'Excess sodium causes salt toxicity and kidney strain; commercial bouillons and sauces often hide onion and garlic.',
    aliases: [
      'sal',
      'sal marina',
      'sal de mesa',
      'salt',
      'sea salt',
      'table salt',
      'cubito',
      'caldo maggi',
      'maggi',
      'knorr',
      'sazonador',
      'condimento',
      'salsa de soya',
      'salsa de soja',
      'soy sauce',
      'salsa bbq',
      'bbq',
      'ketchup',
      'salsa de tomate',
      'mayonesa',
      'mayonnaise',
      'mostaza',
      'mustard',
      'adobo',
      'curry',
    ],
    allowNegated: true,
  },
  {
    id: 'spicy_chili_pepper',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Picante, Chile, Ají o Pimienta',
    labelEn: 'Chili, Hot Pepper or Spicy Seasonings',
    reasonEs:
      'La capsaicina y especias picantes irritan severamente la mucosa gástrica causando gastritis, vómitos y dolor abdominal.',
    reasonEn:
      'Capsaicin and hot spices severely irritate the stomach lining, causing gastritis, vomiting, and abdominal pain.',
    aliases: [
      'chile',
      'aji',
      'jalapeno',
      'habanero',
      'pimienta',
      'pimienta negra',
      'picante',
      'cayena',
      'tabasco',
      'chili',
      'hot sauce',
      'black pepper',
      'cayenne',
      'spicy',
    ],
  },
  {
    id: 'processed_meats',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Embutidos, Salchichas, Jamón o Tocino',
    labelEn: 'Deli Meats, Hot Dogs, Ham or Bacon',
    reasonEs:
      'Alto contenido de sodio, grasas saturadas, nitritos y condimentos (ajo/cebolla en polvo) con alto riesgo de pancreatitis aguda.',
    reasonEn:
      'Packed with sodium, saturated fats, nitrites, and hidden onion/garlic powder, carrying high acute pancreatitis risk.',
    aliases: [
      'embutido',
      'salchicha',
      'jamon',
      'tocino',
      'tocineta',
      'chorizo',
      'mortadela',
      'salami',
      'pepperoni',
      'bacon',
      'sausage',
      'hot dog',
      'ham',
      'deli meat',
    ],
  },
  {
    id: 'dairy_milk_cheese',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Leche, Queso o Lácteos Grasos',
    labelEn: 'Milk, Cheese or High-Fat Dairy',
    reasonEs:
      'La mayoría de perros y gatos adultos son intolerantes a la lactosa; los quesos y cremas añaden grasa y sodio excesivos.',
    reasonEn:
      'Most adult dogs and cats are lactose intolerant; cheeses and creams add excessive saturated fat and sodium.',
    aliases: [
      'leche',
      'queso',
      'crema de leche',
      'mantequilla',
      'helado',
      'nata',
      'milk',
      'cheese',
      'butter',
      'ice cream',
      'heavy cream',
    ],
  },
  {
    id: 'canned_human_tuna',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Atún en Lata para Humanos',
    labelEn: 'Human Canned Tuna',
    reasonEs:
      'Exceso de sodio, conservantes y mercurio; en gatos bloquea la absorción de tiamina (vitamina B1) y sobrecarga los riñones.',
    reasonEn:
      'Excess sodium, preservatives, and mercury; in cats, frequent intake blocks thiamine (B1) and strains kidneys.',
    aliases: ['atun en lata', 'atun enlatado', 'canned tuna'],
  },
  {
    id: 'sugar_baked_fried',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Azúcar, Dulces, Pan Blanco o Frituras',
    labelEn: 'Sugar, Sweets, White Bread or Fried Food',
    reasonEs:
      'Aportan azúcares y grasas dañinas sin valor nutricional para carnívoros, promoviendo obesidad, gastritis y pancreatitis.',
    reasonEn:
      'Deliver harmful sugars and fats with no nutritional value for carnivores, promoting obesity, gastritis, and pancreatitis.',
    aliases: [
      'azucar',
      'dulce',
      'caramelo',
      'golosina',
      'galleta',
      'pastel',
      'torta',
      'pan blanco',
      'pan dulce',
      'dona',
      'fritura',
      'papas fritas',
      'sugar',
      'candy',
      'cookie',
      'cake',
      'donut',
      'fried',
      'french fries',
      'white bread',
    ],
  },
  {
    id: 'raw_pork_raw_egg',
    severity: 'danger',
    appliesTo: 'both',
    labelEs: 'Cerdo Crudo o Huevo Crudo',
    labelEn: 'Raw Pork or Raw Egg',
    reasonEs:
      'El cerdo crudo conlleva riesgo parasitario/viral y la clara de huevo cruda contiene avidina y riesgo de Salmonella. Sírvelos siempre bien cocidos.',
    reasonEn:
      'Raw pork carries parasite/viral risks and raw egg whites contain avidin plus Salmonella risk. Always serve fully cooked.',
    aliases: ['cerdo crudo', 'huevo crudo', 'clara cruda', 'raw pork', 'raw egg'],
  },
];

export const SAFE_INGREDIENTS: SafeIngredientDef[] = [
  // --- PROTEÍNAS MAGRAS VERIFICADAS ---
  {
    id: 'chicken',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Pechuga de Pollo',
    labelEn: 'Chicken Breast',
    quickChip: true,
    aliases: ['pollo', 'pechuga', 'pechuga de pollo', 'muslo de pollo', 'contramuslo', 'chicken', 'chicken breast', 'chicken thigh'],
  },
  {
    id: 'turkey',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Pavo Magro',
    labelEn: 'Lean Turkey',
    quickChip: true,
    aliases: ['pavo', 'pechuga de pavo', 'carne de pavo', 'turkey', 'ground turkey', 'turkey breast'],
  },
  {
    id: 'beef',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Carne Magra de Res / Ternera',
    labelEn: 'Lean Beef',
    quickChip: true,
    aliases: ['res', 'carne de res', 'carne magra', 'ternera', 'vacuno', 'lomo de res', 'carne molida', 'beef', 'lean beef', 'ground beef', 'veal'],
  },
  {
    id: 'salmon',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Salmón Cocido (sin espinas)',
    labelEn: 'Cooked Salmon (boneless)',
    quickChip: true,
    aliases: ['salmon', 'salmón', 'filete de salmon', 'cooked salmon'],
    prepNoteEs: 'Siempre bien cocido y sin espinas.',
    prepNoteEn: 'Always fully cooked and deboned.',
  },
  {
    id: 'white_fish',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Pescado Blanco (Merluza / Tilapia)',
    labelEn: 'White Fish (Cod / Tilapia)',
    aliases: ['pescado', 'pescado blanco', 'merluza', 'tilapia', 'bacalao', 'corvina', 'trucha', 'robalo', 'white fish', 'cod', 'tilapia', 'trout', 'hake'],
    prepNoteEs: 'Cocido al vapor o hervido y libre de espinas.',
    prepNoteEn: 'Steamed or boiled and thoroughly deboned.',
  },
  {
    id: 'sardine',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Sardina en Agua (sin sal)',
    labelEn: 'Water-Packed Sardine (unsalted)',
    aliases: ['sardina', 'sardinas', 'sardine', 'sardines'],
  },
  {
    id: 'cooked_egg',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Huevo Cocido',
    labelEn: 'Cooked Egg',
    quickChip: true,
    aliases: ['huevo', 'huevo cocido', 'huevo duro', 'huevo hervido', 'egg', 'cooked egg', 'boiled egg'],
    prepNoteEs: 'Siempre bien cocido sin sal ni aceite.',
    prepNoteEn: 'Always fully cooked without salt or oil.',
  },
  {
    id: 'lean_pork',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Lomo de Cerdo Magro Cocido',
    labelEn: 'Cooked Lean Pork Loin',
    aliases: ['cerdo', 'lomo de cerdo', 'cerdo magro', 'pork', 'pork loin', 'lean pork'],
    prepNoteEs: 'Siempre bien cocido y magro.',
    prepNoteEn: 'Always lean and thoroughly cooked.',
  },
  {
    id: 'lamb_rabbit_duck',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Cordero / Conejo / Pato Magro',
    labelEn: 'Lamb / Rabbit / Lean Duck',
    aliases: ['cordero', 'conejo', 'pato', 'lamb', 'rabbit', 'duck'],
  },
  {
    id: 'organs',
    group: 'protein',
    appliesTo: 'both',
    labelEs: 'Vísceras (Hígado / Corazón / Molleja)',
    labelEn: 'Organs (Liver / Heart / Gizzard)',
    aliases: ['higado', 'corazon', 'molleja', 'viscera', 'menudencia', 'liver', 'heart', 'gizzard', 'organ'],
    prepNoteEs: 'Usar con moderación (máx. 5-10% del total si es hígado).',
    prepNoteEn: 'Use in moderation (max 5–10% of total ration for liver).',
  },

  // --- VEGETALES, CARBOHIDRATOS Y FRUTAS SEGURAS ---
  {
    id: 'pumpkin',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Auyama / Calabaza',
    labelEn: 'Pumpkin / Squash',
    quickChip: true,
    aliases: ['auyama', 'ahuyama', 'calabaza', 'zapallo', 'pumpkin', 'squash', 'butternut'],
  },
  {
    id: 'carrot',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Zanahoria',
    labelEn: 'Carrot',
    quickChip: true,
    aliases: ['zanahoria', 'carrot'],
  },
  {
    id: 'zucchini',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Calabacín / Zucchini',
    labelEn: 'Zucchini',
    quickChip: true,
    aliases: ['calabacin', 'zucchini', 'zapallito', 'calabacita', 'courgette'],
  },
  {
    id: 'sweet_potato',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Camote / Batata Cocida',
    labelEn: 'Cooked Sweet Potato',
    quickChip: true,
    aliases: ['camote', 'batata', 'boniato', 'papa dulce', 'sweet potato', 'yam'],
  },
  {
    id: 'white_rice',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Arroz Blanco Cocido',
    labelEn: 'Cooked White Rice',
    quickChip: true,
    aliases: ['arroz', 'arroz blanco', 'arroz integral', 'arroz cocido', 'rice', 'white rice', 'brown rice'],
  },
  {
    id: 'cooked_potato',
    group: 'veg_carb',
    appliesTo: 'dog',
    labelEs: 'Papa Cocida (sin piel)',
    labelEn: 'Cooked Peeled Potato',
    aliases: ['papa', 'patata', 'papa cocida', 'patata cocida', 'potato', 'cooked potato'],
    prepNoteEs: 'Siempre bien cocida y pelada, nunca cruda.',
    prepNoteEn: 'Always fully cooked and peeled, never raw.',
  },
  {
    id: 'green_beans',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Ejotes / Habichuelas / Judías Verdes',
    labelEn: 'Green Beans',
    aliases: ['habichuela', 'ejote', 'judia verde', 'vainita', 'chaucha', 'green bean'],
  },
  {
    id: 'broccoli_spinach',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Brócoli / Espinaca / Acelga',
    labelEn: 'Broccoli / Spinach / Swiss Chard',
    aliases: ['brocoli', 'espinaca', 'acelga', 'coliflor', 'broccoli', 'spinach', 'swiss chard', 'cauliflower'],
  },
  {
    id: 'cucumber_celery',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Pepino / Apio',
    labelEn: 'Cucumber / Celery',
    aliases: ['pepino', 'apio', 'lechuga', 'cucumber', 'celery', 'lettuce'],
  },
  {
    id: 'oats_quinoa',
    group: 'veg_carb',
    appliesTo: 'dog',
    labelEs: 'Avena o Quinua Cocida',
    labelEn: 'Cooked Oats or Quinoa',
    aliases: ['avena', 'quinua', 'quinoa', 'oat', 'oatmeal'],
  },
  {
    id: 'apple',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Manzana (sin semillas)',
    labelEn: 'Apple (seedless)',
    quickChip: true,
    aliases: ['manzana', 'apple'],
    prepNoteEs: 'Retirar siempre semillas y corazón.',
    prepNoteEn: 'Always remove core and seeds.',
  },
  {
    id: 'blueberries_fruits',
    group: 'veg_carb',
    appliesTo: 'both',
    labelEs: 'Arándanos / Pera / Papaya / Sandía',
    labelEn: 'Blueberries / Pear / Papaya / Watermelon',
    aliases: [
      'arandano',
      'blueberry',
      'blueberries',
      'pera',
      'pear',
      'papaya',
      'sandia',
      'watermelon',
      'fresa',
      'frutilla',
      'strawberry',
      'banano',
      'platano',
      'banana',
      'melon',
      'mango',
    ],
    prepNoteEs: 'Sin semillas ni cáscara.',
    prepNoteEn: 'Seedless and peeled.',
  },

  // --- GRASAS SALUDABLES Y COMPLEMENTOS SEGUROS ---
  {
    id: 'olive_oil',
    group: 'fat_addon',
    appliesTo: 'both',
    labelEs: 'Aceite de Oliva Virgen',
    labelEn: 'Extra-Virgin Olive Oil',
    quickChip: true,
    aliases: ['aceite de oliva', 'aceite oliva', 'olive oil'],
  },
  {
    id: 'salmon_oil',
    group: 'fat_addon',
    appliesTo: 'both',
    labelEs: 'Aceite de Salmón / Omega 3',
    labelEn: 'Salmon Oil / Omega-3',
    quickChip: true,
    aliases: ['aceite de salmon', 'aceite salmon', 'aceite de pescado', 'omega 3', 'salmon oil', 'fish oil'],
  },
  {
    id: 'coconut_oil',
    group: 'fat_addon',
    appliesTo: 'both',
    labelEs: 'Aceite de Coco',
    labelEn: 'Coconut Oil',
    aliases: ['aceite de coco', 'aceite coco', 'coconut oil'],
  },
  {
    id: 'bone_broth',
    group: 'fat_addon',
    appliesTo: 'both',
    labelEs: 'Caldo de Huesos Casero (sin sal ni cebolla)',
    labelEn: 'Homemade Bone Broth (plain)',
    quickChip: true,
    aliases: ['caldo de huesos', 'caldo casero', 'caldo de pollo', 'bone broth', 'chicken broth'],
  },
  {
    id: 'chia_kefir',
    group: 'fat_addon',
    appliesTo: 'both',
    labelEs: 'Chía Hidratada / Kéfir / Yogur Natural sin Azúcar',
    labelEn: 'Hydrated Chia / Kefir / Plain Unsweetened Yogurt',
    aliases: ['chia', 'semillas de chia', 'linaza', 'kefir', 'yogur natural', 'yogurt natural', 'plain yogurt', 'flaxseed'],
  },
];

const IGNORED_ALLERGY_VALUES = new Set(['ninguna', 'ninguno', 'no', 'none', 'n/a', 'na', 'sin alergias', 'no allergies', '-']);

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
    const norm = normalizeText(cleaned);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    tokens.push(cleaned);
  }

  return tokens;
}

function parsePetAllergies(allergiesText?: string): { raw: string; normalized: string; safeId: string | undefined }[] {
  if (!allergiesText || !allergiesText.trim()) return [];
  const normWhole = normalizeText(allergiesText);
  if (!normWhole || IGNORED_ALLERGY_VALUES.has(normWhole)) return [];

  return tokenizeIngredientsInput(allergiesText)
    .map((raw) => {
      const normalized = normalizeText(raw);
      if (!normalized || IGNORED_ALLERGY_VALUES.has(normalized)) return null;
      const matchedSafe = SAFE_INGREDIENTS.find((item) =>
        item.aliases.some((alias) => matchesAlias(normalized, alias))
      );
      return { raw, normalized, safeId: matchedSafe?.id };
    })
    .filter((x): x is { raw: string; normalized: string; safeId: string | undefined } => x !== null);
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
  const unknown: string[] = [];

  for (const raw of tokens) {
    const norm = normalizeText(raw);

    // 1. ALWAYS evaluate toxic / prohibited rules FIRST (fail-safe priority)
    const matchedBlockedRule = BLOCKED_INGREDIENT_RULES.find(
      (rule) =>
        (rule.appliesTo === 'both' || rule.appliesTo === petType) &&
        rule.aliases.some((alias) => matchesAlias(norm, alias, rule.allowNegated))
    );

    if (matchedBlockedRule) {
      blocked.push({ raw, rule: matchedBlockedRule });
      continue;
    }

    // 2. Match against curated safe ingredients catalog
    const matchedSafe = SAFE_INGREDIENTS.find(
      (item) =>
        (item.appliesTo === 'both' || item.appliesTo === petType) &&
        item.aliases.some((alias) => matchesAlias(norm, alias))
    );

    // 3. Cross-check against pet's registered allergies (direct text or canonical safeId match)
    const matchedAllergy = parsedAllergies.find(
      (a) =>
        matchesAlias(norm, a.normalized) ||
        matchesAlias(a.normalized, norm) ||
        (matchedSafe && a.safeId && a.safeId === matchedSafe.id)
    );

    if (matchedAllergy) {
      allergies.push({ raw, matchedAllergy: matchedAllergy.raw });
      continue;
    }

    if (matchedSafe) {
      safe.push({ raw, ingredient: matchedSafe });
      continue;
    }

    // 4. Fail-Closed: unrecognized ingredients are NEVER silently given gram portions
    unknown.push(raw);
  }

  const proteins = safe.filter((s) => s.ingredient.group === 'protein');
  const vegCarbs = safe.filter((s) => s.ingredient.group === 'veg_carb');
  const fatAddons = safe.filter((s) => s.ingredient.group === 'fat_addon');

  const hasCriticalRisk = blocked.length > 0 || allergies.length > 0;
  const canGenerate = !hasCriticalRisk && safe.length > 0;
  const missingProtein = safe.length > 0 && proteins.length === 0;

  return {
    tokens,
    blocked,
    allergies,
    safe,
    unknown,
    proteins,
    vegCarbs,
    fatAddons,
    canGenerate,
    hasCriticalRisk,
    missingProtein,
  };
}

export function getQuickChipIngredients(petType: PetType): {
  proteins: SafeIngredientDef[];
  vegCarbs: SafeIngredientDef[];
  fatAddons: SafeIngredientDef[];
} {
  const valid = SAFE_INGREDIENTS.filter(
    (item) => item.quickChip && (item.appliesTo === 'both' || item.appliesTo === petType)
  );
  return {
    proteins: valid.filter((i) => i.group === 'protein'),
    vegCarbs: valid.filter((i) => i.group === 'veg_carb'),
    fatAddons: valid.filter((i) => i.group === 'fat_addon'),
  };
}

export function getSafeIngredientLabel(item: SafeIngredientDef, lang: Language): string {
  return lang === 'en' ? item.labelEn : item.labelEs;
}

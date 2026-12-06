import { ToxicFood } from '../types';
import { TOXIC_AND_SAFE_FOODS } from '../data';
import { Language } from '../context/LanguageContext';

interface FoodTranslation {
  name: string;
  dangerLevel: string;
  why: string;
  symptoms: string;
}

export const FOODS_EN: Record<string, FoodTranslation> = {
  chocolate: {
    name: 'Chocolate & Cocoa',
    dangerLevel: 'Critical / Lethal',
    why: 'Contains theobromine and caffeine. Pets cannot metabolize these compounds efficiently, causing rapid toxic accumulation.',
    symptoms: 'Rapid heart rate, vomiting, seizures, tremors, and heart failure.',
  },
  uvas: {
    name: 'Grapes & Raisins',
    dangerLevel: 'Critical / Lethal',
    why: 'Can trigger acute, irreversible kidney failure even in tiny amounts—as little as a single grape.',
    symptoms: 'Immediate vomiting, severe lethargy, dehydration, and complete cessation of urine output.',
  },
  xilitol: {
    name: 'Xylitol (Birch Sugar / Sweetener)',
    dangerLevel: 'Critical in Dogs',
    why: 'Found in sugar-free gum, diet peanut butter, and baked goods. Triggers a massive, rapid insulin release in dogs.',
    symptoms: 'Sudden severe hypoglycemia, loss of coordination, collapse, and acute liver failure.',
  },
  masa_cruda: {
    name: 'Raw Yeast Dough',
    dangerLevel: 'Critical Emergency / Lethal',
    why: 'Yeast continues fermenting inside the warm, moist stomach, expanding rapidly (extreme risk of gastric dilatation-volvulus / bloat) and releasing ethanol into the bloodstream.',
    symptoms: 'Severe abdominal distension, acute pain, weakness, stumbling gait, hypothermia, coma, and respiratory failure from alcohol toxicity.',
  },
  huesos_cocidos: {
    name: 'Cooked Bones (Chicken, Beef, or Pork)',
    dangerLevel: 'Surgical Emergency / Lethal',
    why: 'Cooking dehydrates and crystallizes bone structure, making it brittle and prone to splintering into razor-sharp shards. Only raw meaty bones under supervised BARF diets are appropriate.',
    symptoms: 'Perforation of the esophagus, stomach, or intestines, internal bleeding, choking, or fatal bowel obstruction.',
  },
  nueces_macadamia: {
    name: 'Macadamia Nuts',
    dangerLevel: 'Highly Toxic / Critical',
    why: 'Contain an unknown toxic compound that severely affects the peripheral neuromuscular system of dogs and cats even in small doses.',
    symptoms: 'Pronounced ataxia (inability to stand), hind-leg weakness, muscle tremors, vomiting, stiffness, and high fever.',
  },
  cebolla: {
    name: 'Onions, Garlic & Leeks',
    dangerLevel: 'Very Dangerous / Hemolytic Anemia',
    why: 'Contain thiosulfates and organosulfides that destroy red blood cells, causing severe hemolytic anemia (raw, cooked, or powdered).',
    symptoms: 'Pale or yellowish gums, reddish or dark urine, extreme fatigue, rapid heart rate, and shortness of breath.',
  },
  pan_blanco: {
    name: 'White Bread & Baked Goods',
    dangerLevel: 'Avoid Regular Intake / Digestive Overload',
    why: 'Refined filler carbohydrate with minimal nutritional value for carnivores. Promotes obesity and disrupts gut flora. (Note: raw yeast dough is lethal.)',
    symptoms: 'Intestinal gas, heavy bloating, metabolic imbalance, visceral fat gain, and accelerated tartar buildup.',
  },
  queso_lacteos: {
    name: 'Cheese, Milk & Dairy',
    dangerLevel: 'Lactose Intolerance & High Fat',
    why: 'Most adult dogs and cats lack the lactase enzyme needed to digest cow’s milk lactose. Aged cheeses also add excessive saturated fat and sodium.',
    symptoms: 'Painful gas, abdominal cramps, vomiting, persistent watery diarrhea, and risk of pancreatitis with high-fat cheeses.',
  },
  atun_enlatado: {
    name: 'Human Canned Tuna',
    dangerLevel: 'Unsuitable for Regular Feeding',
    why: 'Formulated with excessive sodium and preservatives for pets. In cats, frequent intake blocks thiamine (vitamin B1) absorption, strains kidneys, and accumulates mercury.',
    symptoms: 'Progressive kidney strain, salt-induced dehydration, steatitis (yellow fat disease), and thiamine-deficiency neuropathy.',
  },
  embutidos_salchichas: {
    name: 'Deli Meats, Hot Dogs & Ham',
    dangerLevel: 'High Risk of Pancreatitis & Sodium Toxicity',
    why: 'Packed with excessive salt, saturated fats, irritating seasonings (onion and garlic powder), and harmful nitrite/nitrate preservatives.',
    symptoms: 'Acute emergency pancreatitis (abdominal pain in praying posture, violent bile vomiting), sudden kidney stress, and hypertension.',
  },
  huevo_cocido: {
    name: 'Cooked Egg',
    dangerLevel: 'Gold-Standard High-Biological-Value Protein',
    why: 'Rich in essential amino acids, choline, iron, and vitamins A and B12. ALWAYS serve fully cooked (boiled or scrambled with no salt or oil)—never raw—to eliminate Salmonella risk and prevent avidin from blocking biotin.',
    symptoms: 'Supports lean muscle development, strengthens coat density and shine, and provides high protein satiety in balanced diets.',
  },
  pescado_salmon: {
    name: 'Cooked Salmon & White Fish',
    dangerLevel: 'Healthy Snack Rich in Omega-3',
    why: 'Excellent source of EPA and DHA fatty acids with natural anti-inflammatory properties. ALWAYS serve fully cooked (boiled or plain grilled with no oil) and thoroughly deboned.',
    symptoms: 'Soothes itchy skin and allergies, promotes a soft glossy coat, protects joints, and supports heart and cognitive health.',
  },
  arroz_blanco: {
    name: 'Plain Cooked White Rice',
    dangerLevel: 'Gentle & Digestible for Bland Diets',
    why: 'Fast-absorbing, low-residue carbohydrate. Standard base for bland gastrointestinal rest diets during mild stomach upsets. Boil in plain water only—no salt, garlic, or seasonings.',
    symptoms: 'Soothes irritated stomach lining, helps firm up loose stools, and restores energy without digestive strain.',
  },
  ahuyama_calabaza: {
    name: 'Plain Cooked Pumpkin',
    dangerLevel: 'Natural Digestive Regulator',
    why: 'Exceptional soluble fiber packed with moisture and beta-carotene. Works naturally to firm up mild diarrhea, relieve constipation, and help cats pass hairballs.',
    symptoms: 'Normalizes stool consistency, improves gut motility, adds low-calorie satiety for overweight pets, and delivers antioxidant vitamins A and C.',
  },
  manzana: {
    name: 'Apple (No Seeds or Core)',
    dangerLevel: 'Excellent Healthy Snack',
    why: 'Provides soluble fiber plus vitamins A and C. NEVER feed the seeds or core, as they contain cyanogenic glycosides (trace cyanide).',
    symptoms: 'Supports digestion, freshens breath, and helps mechanically clean gums while chewing.',
  },
  zanahoria: {
    name: 'Raw or Cooked Carrot',
    dangerLevel: 'Ideal Low-Calorie Crunch Snack',
    why: 'Rich in beta-carotene and antioxidants with minimal calories. Raw carrot sticks act as a natural gentle toothbrush.',
    symptoms: 'Promotes eye and digestive health, satisfies chewing instincts, and keeps pets occupied without added fat.',
  },
};

export function getLocalizedFoods(lang: Language): ToxicFood[] {
  if (lang === 'es') return TOXIC_AND_SAFE_FOODS;
  return TOXIC_AND_SAFE_FOODS.map((food) => {
    const tr = FOODS_EN[food.id];
    if (!tr) return food;
    return {
      ...food,
      name: tr.name,
      dangerLevel: tr.dangerLevel,
      why: tr.why,
      symptoms: tr.symptoms,
    };
  });
}

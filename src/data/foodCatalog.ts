import type { PetType } from '../types';

/**
 * Lista única de alimentos de NutriPet: la usan el Semáforo y Recetas.
 *
 * Fuentes consultadas (2026-12-27): AKC (frutas, verduras y comida humana para perros),
 * PetMD (comida humana para gatos), ASPCA (alimentos que hay que evitar), Merck/MSD Veterinary
 * Manual (riesgos alimentarios), Blue Cross, FirstVet, Kinship (hígado) y Petco (papaya).
 * Si las fuentes no coinciden, se usa la opción más prudente. Un alimento sin dato para una
 * especie no lleva nivel para ella: la app dice que no tiene información y no lo aprueba.
 */

/** mortal y danger se bloquean en Recetas; caution y superfood se permiten. */
export type FoodLevel = 'mortal' | 'danger' | 'caution' | 'superfood';
/** Lugar en la receta. 'small': solo un complemento pequeño (vísceras, frutas…), nunca la base. */
export type RecipeSlot = 'protein' | 'veg_carb' | 'fat_addon' | 'small';
/** [español, inglés] */
export type Bilingual = [string, string];

export interface Food {
  id: string;
  /** Archivo de /public/alimentos. */
  picture: string;
  dog?: FoodLevel;
  cat?: FoodLevel;
  recipe?: RecipeSlot;
  /** Aparece como botón rápido en Recetas. */
  chip?: boolean;
  /** Crudo se bloquea aunque cocido se permita. */
  raw?: boolean;
  /** No se aplica si el texto dice que es crudo (huesos carnosos crudos). */
  unlessRaw?: boolean;
  /** Familia para las alergias: "pescado" también avisa en salmón, sardina, etc. */
  allergen?: 'fish' | 'poultry' | 'dairy' | 'shellfish';
  name: Bilingual;
  /** Nombre corto para Recetas. */
  label?: Bilingual;
  /** Cómo se nombra dentro de "No le des … a Luna". */
  phrase?: Bilingual;
  tag?: Bilingual;
  why: Bilingual;
  /** En los peligrosos, los síntomas; en los seguros, lo que aporta. */
  symptoms?: Bilingual;
  prep?: Bilingual;
  /** Nombres y variantes en singular, sin tildes y en minúscula. */
  aliases: string[];
}

export const foodLevel = (food: Food, petType: PetType): FoodLevel | undefined => food[petType];

/** "higado" → "higado", "higado de pollo", "higado de res"… */
function withAnimal(parts: string[]): string[] {
  const animals = ['pollo', 'gallina', 'pavo', 'res', 'cerdo', 'cordero'];
  return parts.flatMap((part) => [part, ...animals.map((animal) => `${part} de ${animal}`)]);
}

export const FOODS: Food[] = [
  {
    id: 'chocolate',
    picture: 'chocolate',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Chocolate y Cacao', 'Chocolate & Cocoa'],
    phrase: ['chocolate ni cacao', 'chocolate or cocoa'],
    tag: ['Crítico / Mortal', 'Critical / Lethal'],
    why: ['Contiene teobromina y cafeína. Las mascotas no pueden metabolizarla y se acumula rápidamente en niveles tóxicos.', 'Contains theobromine and caffeine. Pets cannot metabolize these compounds efficiently, causing rapid toxic accumulation.'],
    symptoms: ['Taquicardia, vómitos, convulsiones, temblores e insuficiencia cardíaca.', 'Rapid heart rate, vomiting, seizures, tremors, and heart failure.'],
    aliases: ['chocolate', 'cacao', 'cocoa', 'nutella', 'brownie', 'chocolatina', 'chocolisto', 'milo'],
  },
  {
    id: 'uvas',
    picture: 'uvas',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Uvas y Pasas', 'Grapes & Raisins'],
    phrase: ['uvas ni pasas', 'grapes or raisins'],
    tag: ['Crítico / Letal', 'Critical / Lethal'],
    why: ['Causan fallo renal agudo e irreversible incluso en cantidades mínimas de una sola uva.', 'Can trigger acute, irreversible kidney failure even in tiny amounts—as little as a single grape.'],
    symptoms: ['Vómitos inmediatos, letargo intenso, deshidratación e interrupción total de la producción de orina.', 'Immediate vomiting, severe lethargy, dehydration, and complete cessation of urine output.'],
    aliases: ['uva', 'pasa', 'uva pasa', 'pasita', 'sultana', 'grosella', 'grape', 'raisin', 'currant'],
  },
  {
    id: 'xilitol',
    picture: 'xilitol',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Xilitol (Edulcorante)', 'Xylitol (Birch Sugar / Sweetener)'],
    phrase: ['xilitol', 'xylitol'],
    tag: ['Crítico / Mortal', 'Critical / Lethal'],
    why: ['Presente en chicles, mantequilla de maní light y pastelería. Dispara una liberación masiva de insulina.', 'Found in sugar-free gum, diet peanut butter, and baked goods. Triggers a massive, rapid insulin release in dogs.'],
    symptoms: ['Hipoglucemia fulminante, pérdida de coordinación, colapso y fallo hepático agudo.', 'Sudden severe hypoglycemia, loss of coordination, collapse, and acute liver failure.'],
    aliases: ['xilitol', 'xylitol', 'edulcorante', 'endulzante', 'stevia', 'sweetener', 'azucar de abedul', 'birch sugar', 'chicle', 'gum'],
  },
  {
    id: 'masa_cruda',
    picture: 'masa_cruda',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Masa Cruda con Levadura', 'Raw Yeast Dough'],
    phrase: ['masa cruda', 'raw dough'],
    tag: ['Emergencia Crítica / Letal', 'Critical Emergency / Lethal'],
    why: ['La levadura continúa fermentando dentro del ambiente cálido y húmedo del estómago, expandiéndose de forma desmedida (riesgo extremo de dilatación y torsión gástrica) y liberando alcohol etílico que pasa a la sangre.', 'Yeast continues fermenting inside the warm, moist stomach, expanding rapidly (extreme risk of gastric dilatation-volvulus / bloat) and releasing ethanol into the bloodstream.'],
    symptoms: ['Distensión e hinchazón abdominal severa, dolor agudo, debilidad, marcha tambaleante, hipotermia, coma y fallo respiratorio por intoxicación alcohólica.', 'Severe abdominal distension, acute pain, weakness, stumbling gait, hypothermia, coma, and respiratory failure from alcohol toxicity.'],
    aliases: ['masa', 'masa cruda', 'masa de pan', 'levadura', 'dough', 'raw dough', 'yeast dough', 'yeast'],
  },
  {
    id: 'huesos_cocidos',
    picture: 'huesos_cocidos',
    dog: 'mortal',
    cat: 'mortal',
    unlessRaw: true,
    name: ['Huesos Cocidos (Pollo, Res o Cerdo)', 'Cooked Bones (Chicken, Beef, or Pork)'],
    phrase: ['huesos cocidos', 'cooked bones'],
    tag: ['Emergencia Quirúrgica / Letal', 'Surgical Emergency / Lethal'],
    why: ['La cocción deshidrata y cristaliza la estructura del hueso haciéndolo astillable y quebradizo en agujas afiladas. Solo se pueden suministrar huesos carnosos 100% crudos bajo dietas supervisadas (BARF).', 'Cooking dehydrates and crystallizes bone structure, making it brittle and prone to splintering into razor-sharp shards. Only raw meaty bones under supervised BARF diets are appropriate.'],
    symptoms: ['Perforación de esófago, estómago o intestinos, desgarros internos con hemorragia digestiva, asfixia u obstrucción intestinal mortal.', 'Perforation of the esophagus, stomach, or intestines, internal bleeding, choking, or fatal bowel obstruction.'],
    aliases: ['hueso', 'hueso cocido', 'hueso hervido', 'hueso asado', 'hueso frito', 'bone', 'cooked bone', 'boiled bone', 'roasted bone'],
  },
  {
    id: 'nueces_macadamia',
    picture: 'nueces_macadamia',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Nueces de Macadamia', 'Macadamia Nuts'],
    phrase: ['nueces de macadamia', 'macadamia nuts'],
    tag: ['Altamente Tóxico / Crítico', 'Highly Toxic / Critical'],
    why: ['Poseen un compuesto tóxico exclusivo que afecta severamente el sistema neuromuscular periférico de perros y gatos incluso en dosis mínimas.', 'Contain an unknown toxic compound that severely affects the peripheral neuromuscular system of dogs and cats even in small doses.'],
    symptoms: ['Ataxia pronunciada (incapacidad para mantenerse en pie), debilidad marcada en patas traseras, temblores musculares, vómitos, rigidez e hipertermia grave.', 'Pronounced ataxia (inability to stand), hind-leg weakness, muscle tremors, vomiting, stiffness, and high fever.'],
    aliases: ['macadamia', 'nuez de macadamia', 'macadamia nut'],
  },
  {
    id: 'cebolla',
    picture: 'cebolla',
    dog: 'mortal',
    cat: 'mortal',
    name: ['Cebolla, Ajo y Puerro', 'Onions, Garlic & Leeks'],
    phrase: ['cebolla, ajo ni puerro', 'onion, garlic or leek'],
    tag: ['Muy Peligroso / Anemia Hemolítica', 'Very Dangerous / Hemolytic Anemia'],
    why: ['Contienen tiosulfatos y alilpropilos que destruyen los glóbulos rojos, provocando anemia hemolítica severa (tanto crudos como cocidos o en polvo).', 'Contain thiosulfates and organosulfides that destroy red blood cells, causing severe hemolytic anemia (raw, cooked, or powdered).'],
    symptoms: ['Encías pálidas o amarillentas, orina rojiza u oscura, fatiga extrema, taquicardia y falta de aire.', 'Pale or yellowish gums, reddish or dark urine, extreme fatigue, rapid heart rate, and shortness of breath.'],
    aliases: ['cebolla', 'cebollin', 'cebolleta', 'cebolla larga', 'cebolla en polvo', 'encebollado', 'hogao', 'sofrito', 'ajo', 'ajo en polvo', 'diente de ajo', 'puerro', 'poro', 'ciboulette', 'chalote', 'echalote', 'onion', 'garlic', 'leek', 'chive', 'shallot', 'scallion', 'spring onion', 'allium'],
  },
  {
    id: 'pan_blanco',
    picture: 'pan_blanco',
    dog: 'danger',
    cat: 'danger',
    name: ['Pan Blanco y Productos Horneados', 'White Bread & Baked Goods'],
    phrase: ['pan blanco', 'white bread'],
    tag: ['Evitar consumo habitual / Sobrecarga digestiva', 'Avoid Regular Intake / Digestive Overload'],
    why: ['Carbohidrato refinado de relleno sin ningún aporte nutricional de calidad para carnívoros. Promueve la obesidad y altera la flora digestiva. (Aviso: la masa cruda con levadura sí es mortal).', 'Refined filler carbohydrate with minimal nutritional value for carnivores. Promotes obesity and disrupts gut flora. (Note: raw yeast dough is lethal.)'],
    symptoms: ['Gases intestinales, distensión abdominal pesada, desbalance metabólico, acumulación de grasa visceral y formación acelerada de sarro.', 'Intestinal gas, heavy bloating, metabolic imbalance, visceral fat gain, and accelerated tartar buildup.'],
    aliases: ['pan', 'pan blanco', 'pan dulce', 'pan tajado', 'bread', 'white bread'],
  },
  {
    id: 'queso_lacteos',
    picture: 'queso_lacteos',
    dog: 'danger',
    cat: 'danger',
    allergen: 'dairy',
    name: ['Queso, Leche y Lácteos', 'Cheese, Milk & Dairy'],
    phrase: ['queso o leche', 'cheese or milk'],
    tag: ['Intolerancia a la Lactosa y Grasa', 'Lactose Intolerance & High Fat'],
    why: ['La inmensa mayoría de perros y gatos adultos carecen de la enzima lactasa para descomponer la lactosa de la leche de vaca. Los quesos curados aportan además un exceso peligroso de grasa y sodio.', 'Most adult dogs and cats lack the lactase enzyme needed to digest cow’s milk lactose. Aged cheeses also add excessive saturated fat and sodium.'],
    symptoms: ['Gases dolorosos, cólicos abdominales, vómitos, diarreas líquidas persistentes y riesgo de pancreatitis en variedades ricas en grasa.', 'Painful gas, abdominal cramps, vomiting, persistent watery diarrhea, and risk of pancreatitis with high-fat cheeses.'],
    aliases: ['leche', 'leche de vaca', 'queso', 'quesillo', 'cuajada', 'lacteo', 'crema de leche', 'mantequilla', 'margarina', 'helado', 'nata', 'yogur', 'yogurt', 'kumis', 'milk', 'cheese', 'butter', 'ice cream', 'cream', 'heavy cream', 'dairy'],
  },
  {
    id: 'atun_enlatado',
    picture: 'atun_enlatado',
    dog: 'danger',
    cat: 'danger',
    allergen: 'fish',
    name: ['Atún en Lata para Humanos', 'Human Canned Tuna'],
    phrase: ['atún en lata', 'canned tuna'],
    tag: ['No apto para consumo habitual', 'Unsuitable for Regular Feeding'],
    why: ['Diseñado con cantidades de sodio y conservantes excesivas para animales. En gatos, su consumo frecuente bloquea la absorción de tiamina (vitamina B1), desgasta los riñones y acumula mercurio.', 'Formulated with excessive sodium and preservatives for pets. In cats, frequent intake blocks thiamine (vitamin B1) absorption, strains kidneys, and accumulates mercury.'],
    symptoms: ['Sobrecarga renal progresiva, deshidratación por exceso de sal, esteatitis (enfermedad de la grasa amarilla) y neuropatías por carencia de tiamina.', 'Progressive kidney strain, salt-induced dehydration, steatitis (yellow fat disease), and thiamine-deficiency neuropathy.'],
    aliases: ['atun', 'atun en lata', 'atun enlatado', 'tuna', 'canned tuna'],
  },
  {
    id: 'embutidos_salchichas',
    picture: 'embutidos_salchichas',
    dog: 'danger',
    cat: 'danger',
    name: ['Embutidos, Salchichas y Jamón', 'Deli Meats, Hot Dogs & Ham'],
    phrase: ['embutidos', 'processed meats'],
    tag: ['Alto Riesgo de Pancreatitis y Sodio', 'High Risk of Pancreatitis & Sodium Toxicity'],
    why: ['Contienen concentraciones extremadamente altas de sal, grasas saturadas, condimentos irritantes (cebolla y ajo en polvo) y nitritos/nitratos conservantes nocivos.', 'Packed with excessive salt, saturated fats, irritating seasonings (onion and garlic powder), and harmful nitrite/nitrate preservatives.'],
    symptoms: ['Pancreatitis aguda de urgencia (dolor abdominal en postura de rezo, vómitos biliares violentos), daño renal súbito e hipertensión.', 'Acute emergency pancreatitis (abdominal pain in praying posture, violent bile vomiting), sudden kidney stress, and hypertension.'],
    aliases: ['embutido', 'salchicha', 'salchichon', 'jamon', 'tocino', 'tocineta', 'panceta', 'chorizo', 'longaniza', 'morcilla', 'mortadela', 'salami', 'pepperoni', 'ahumado', 'salmon ahumado', 'bacon', 'sausage', 'hot dog', 'ham', 'deli meat', 'smoked'],
  },
  {
    id: 'huevo_cocido',
    picture: 'huevo_cocido',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'protein',
    chip: true,
    raw: true,
    name: ['Huevo Cocido', 'Cooked Egg'],
    phrase: ['huevo cocido', 'cooked egg'],
    tag: ['Proteína de Oro de Alto Valor Biológico', 'Gold-Standard High-Biological-Value Protein'],
    why: ['Aporte extraordinario de aminoácidos esenciales, colina, hierro y vitaminas A y B12. Debe darse SIEMPRE cocido (hervido o revuelto sin sal ni aceite); nunca crudo para erradicar el riesgo de Salmonella y evitar que la avidina bloquee la biotina.', 'Rich in essential amino acids, choline, iron, and vitamins A and B12. ALWAYS serve fully cooked (boiled or scrambled with no salt or oil)—never raw—to eliminate Salmonella risk and prevent avidin from blocking biotin.'],
    symptoms: ['Estimula el desarrollo muscular, fortalece la densidad y brillo del pelaje, y ofrece alta saciedad proteica en dietas equilibradas.', 'Supports lean muscle development, strengthens coat density and shine, and provides high protein satiety in balanced diets.'],
    prep: ['Siempre bien cocido, sin sal ni aceite.', 'Always fully cooked, with no salt or oil.'],
    aliases: ['huevo', 'huevo duro', 'clara', 'clara de huevo', 'yema', 'blanquillo', 'egg', 'egg white'],
  },
  {
    id: 'pescado_salmon',
    picture: 'pescado_salmon',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'protein',
    chip: true,
    raw: true,
    allergen: 'fish',
    name: ['Salmón Cocido', 'Cooked Salmon'],
    label: ['Salmón Cocido (sin espinas)', 'Cooked Salmon (boneless)'],
    tag: ['Snack Saludable Rico en Omega-3', 'Healthy Snack Rich in Omega-3'],
    why: ['Excelente fuente de ácidos grasos EPA y DHA con propiedades antiinflamatorias naturales. Debe ofrecerse SIEMPRE cocido (hervido o a la plancha sin aceites) y rigurosamente limpio de espinas.', 'Excellent source of EPA and DHA fatty acids with natural anti-inflammatory properties. ALWAYS serve fully cooked (boiled or plain grilled with no oil) and thoroughly deboned.'],
    symptoms: ['Alivia picores y alergias en la piel, brinda un pelaje suave y reluciente, protege las articulaciones y favorece la función cardíaca y cognitiva.', 'Soothes itchy skin and allergies, promotes a soft glossy coat, protects joints, and supports heart and cognitive health.'],
    prep: ['Siempre bien cocido y sin espinas.', 'Always fully cooked and deboned.'],
    aliases: ['salmon', 'filete de salmon'],
  },
  {
    id: 'arroz_blanco',
    picture: 'arroz_blanco',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'veg_carb',
    chip: true,
    name: ['Arroz Blanco Cocido', 'Plain Cooked White Rice'],
    phrase: ['arroz blanco cocido', 'cooked white rice'],
    tag: ['Digestivo y Suave para Dieta Blanda', 'Gentle & Digestible for Bland Diets'],
    why: ['Carbohidrato de absorción rápida y muy bajo residuo. Es el alimento de referencia para dietas blandas de reposo gastrointestinal durante trastornos digestivos leves. Preparar hervido únicamente en agua, sin sal, ajo ni condimentos.', 'Fast-absorbing, low-residue carbohydrate. Standard base for bland gastrointestinal rest diets during mild stomach upsets. Boil in plain water only—no salt, garlic, or seasonings.'],
    symptoms: ['Protege y calma la mucosa gástrica irritada, ayuda a compactar las deposiciones en cuadros de heces blandas y restituye energía sin fatiga digestiva.', 'Soothes irritated stomach lining, helps firm up loose stools, and restores energy without digestive strain.'],
    prep: ['Hervido solo en agua, sin sal ni condimentos.', 'Boiled in plain water, with no salt or seasonings.'],
    aliases: ['arroz', 'arroz blanco', 'arroz integral', 'rice', 'white rice', 'brown rice'],
  },
  {
    id: 'ahuyama_calabaza',
    picture: 'ahuyama_calabaza',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'veg_carb',
    chip: true,
    name: ['Ahuyama / Calabaza Cocida', 'Plain Cooked Pumpkin'],
    label: ['Auyama / Calabaza', 'Pumpkin / Squash'],
    phrase: ['ahuyama cocida', 'cooked pumpkin'],
    tag: ['Regulador Intestinal Natural', 'Natural Digestive Regulator'],
    why: ['Fibra soluble excepcional cargada de agua y betacarotenos. Es el mejor regulador digestivo natural tanto para cortar diarreas blandas como para combatir el estreñimiento y facilitar la expulsión de bolas de pelo en gatos.', 'Exceptional soluble fiber packed with moisture and beta-carotene. Works naturally to firm up mild diarrhea, relieve constipation, and help cats pass hairballs.'],
    symptoms: ['Normaliza la consistencia fecal, mejora el tránsito intestinal, sacia el apetito en mascotas con sobrepeso y aporta vitaminas antioxidantes A y C.', 'Normalizes stool consistency, improves gut motility, adds low-calorie satiety for overweight pets, and delivers antioxidant vitamins A and C.'],
    prep: ['Cocida y sin azúcar ni especias.', 'Cooked, with no sugar or spices.'],
    aliases: ['auyama', 'ahuyama', 'calabaza', 'zapallo', 'ayote', 'pumpkin', 'squash', 'butternut'],
  },
  {
    id: 'manzana',
    picture: 'manzana',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'small',
    chip: true,
    name: ['Manzana (sin semillas ni corazón)', 'Apple (No Seeds or Core)'],
    label: ['Manzana (sin semillas)', 'Apple (seedless)'],
    phrase: ['manzana sin semillas', 'apple without seeds'],
    tag: ['Excelente Snack Saludable', 'Excellent Healthy Snack'],
    why: ['Aporta fibra soluble, vitamina A y C. Las semillas y el corazón NUNCA deben ofrecerse porque contienen glucósidos cianogénicos (trazas de cianuro).', 'Provides soluble fiber plus vitamins A and C. NEVER feed the seeds or core, as they contain cyanogenic glycosides (trace cyanide).'],
    symptoms: ['Mejora la digestión, refresca el aliento y colabora en la limpieza mecánica de las encías al masticar.', 'Supports digestion, freshens breath, and helps mechanically clean gums while chewing.'],
    prep: ['Retirar siempre semillas y corazón.', 'Always remove core and seeds.'],
    aliases: ['manzana', 'apple'],
  },
  {
    id: 'zanahoria',
    picture: 'zanahoria',
    dog: 'superfood',
    cat: 'superfood',
    recipe: 'veg_carb',
    chip: true,
    name: ['Zanahoria Cruda o Cocida', 'Raw or Cooked Carrot'],
    label: ['Zanahoria', 'Carrot'],
    phrase: ['zanahoria', 'carrot'],
    tag: ['Snack Perfecto Bajo en Calorías', 'Ideal Low-Calorie Crunch Snack'],
    why: ['Rica en betacarotenos y antioxidantes, con mínimo aporte calórico. Al morderse cruda actúa como un cepillo de dientes natural.', 'Rich in beta-carotene and antioxidants with minimal calories. Raw carrot sticks act as a natural gentle toothbrush.'],
    symptoms: ['Promueve la salud ocular y digestiva, calma la ansiedad de morder y entretiene saludablemente sin añadir grasas.', 'Promotes eye and digestive health, satisfies chewing instincts, and keeps pets occupied without added fat.'],
    prep: ['Cocida o rallada; cruda, en trozos que no pueda tragar enteros.', 'Cooked or grated; if raw, in pieces too big to swallow whole.'],
    aliases: ['zanahoria', 'carrot'],
  },

  // --- MORTALES ---
  {
    id: 'alcohol', picture: 'alcohol', dog: 'mortal', cat: 'mortal',
    name: ['Alcohol y Bebidas Alcohólicas', 'Alcoholic Drinks'], phrase: ['alcohol', 'alcohol'],
    why: ['Incluso poca cantidad deprime el sistema nervioso y puede detener la respiración.', 'Even small amounts depress the nervous system and can stop breathing.'],
    symptoms: ['Vómitos, tambaleo, temblores, temperatura baja, dificultad para respirar y coma.', 'Vomiting, stumbling, tremors, low body temperature, trouble breathing, and coma.'],
    aliases: ['alcohol', 'cerveza', 'vino', 'licor', 'ron', 'aguardiente', 'tequila', 'whisky', 'vodka', 'chicha', 'guarapo', 'beer', 'wine', 'liquor', 'rum'],
  },
  {
    id: 'cafeina', picture: 'cafeina', dog: 'mortal', cat: 'mortal',
    name: ['Café, Té y Energizantes', 'Coffee, Tea & Energy Drinks'], phrase: ['café, té ni energizantes', 'coffee, tea or energy drinks'],
    why: ['La cafeína acelera el corazón y altera el sistema nervioso de perros y gatos.', 'Caffeine speeds up the heart and overstimulates the nervous system of dogs and cats.'],
    symptoms: ['Inquietud, vómitos, taquicardia, temblores y convulsiones.', 'Restlessness, vomiting, rapid heart rate, tremors, and seizures.'],
    aliases: ['cafe', 'cafeina', 'tinto', 'espresso', 'te', 'te negro', 'te verde', 'matcha', 'mate', 'yerba mate', 'guarana', 'energizante', 'coca cola', 'coffee', 'caffeine', 'tea', 'black tea', 'green tea', 'energy drink'],
  },
  {
    id: 'tamarindo', picture: 'tamarindo', dog: 'mortal', cat: 'mortal',
    name: ['Tamarindo', 'Tamarind'],
    why: ['Tiene ácido tartárico, la misma sustancia por la que las uvas pueden dañar los riñones.', 'It contains tartaric acid, the same substance that makes grapes harmful to the kidneys.'],
    symptoms: ['Vómitos, diarrea, decaimiento, mucha sed y dejar de orinar.', 'Vomiting, diarrhea, lethargy, excessive thirst, and no urine output.'],
    aliases: ['tamarindo', 'cremor tartaro', 'tamarind', 'cream of tartar'],
  },
  {
    id: 'nuez_moscada', picture: 'nuez_moscada', dog: 'mortal', cat: 'mortal',
    name: ['Nuez Moscada', 'Nutmeg'],
    why: ['Contiene miristicina, un compuesto que afecta el sistema nervioso.', 'Contains myristicin, a compound that affects the nervous system.'],
    symptoms: ['Desorientación, taquicardia, dolor abdominal y convulsiones.', 'Disorientation, rapid heart rate, abdominal pain, and seizures.'],
    aliases: ['nuez moscada', 'nutmeg'],
  },
  {
    id: 'semillas_frutas', picture: 'semillas_frutas', dog: 'mortal', cat: 'mortal',
    name: ['Semillas y Pepas de Frutas', 'Fruit Pits & Seeds'], phrase: ['semillas ni pepas de frutas', 'fruit pits or seeds'],
    why: ['Las de manzana, durazno, cereza o ciruela liberan cianuro, y las pepas grandes pueden atascarse en el intestino. La pulpa de la cereza y la ciruela casi siempre viene con la pepa.', 'Apple, peach, cherry, and plum seeds release cyanide, and large pits can block the gut. Cherry and plum flesh usually comes with the pit.'],
    symptoms: ['Dificultad para respirar, encías muy rojas, vómitos, dolor abdominal y estreñimiento.', 'Trouble breathing, bright red gums, vomiting, abdominal pain, and constipation.'],
    aliases: ['semilla', 'semilla de manzana', 'corazon de manzana', 'pepa', 'pepa de durazno', 'pepa de mango', 'pepa de aguacate', 'carozo', 'cuesco', 'hueso de durazno', 'hueso de aguacate', 'hueso de cereza', 'hueso de mango', 'cereza', 'guinda', 'ciruela', 'seed', 'apple seed', 'apple core', 'peach pit', 'cherry pit', 'pit', 'cherry', 'cherries', 'plum'],
  },
  {
    id: 'hongos_silvestres', picture: 'hongos_silvestres', dog: 'mortal', cat: 'mortal',
    name: ['Hongos Silvestres', 'Wild Mushrooms'],
    why: ['Varias especies son tóxicas y a simple vista no se distinguen de las inofensivas.', 'Several species are toxic and cannot be told apart from harmless ones by eye.'],
    symptoms: ['Vómitos, diarrea, babeo, tambaleo, convulsiones y daño del hígado.', 'Vomiting, diarrhea, drooling, stumbling, seizures, and liver damage.'],
    aliases: ['hongo', 'hongo silvestre', 'seta', 'callampa', 'mushroom', 'wild mushroom'],
  },

  // --- MEJOR EVITARLOS ---
  {
    id: 'aguacate', picture: 'aguacate', dog: 'danger', cat: 'danger',
    name: ['Aguacate / Palta', 'Avocado'], phrase: ['aguacate', 'avocado'],
    why: ['Tiene mucha grasa y persina, sobre todo en la cáscara, la pepa y las hojas. Las fuentes veterinarias no se ponen de acuerdo sobre la pulpa, así que lo más seguro es no darla.', 'It is very fatty and contains persin, mostly in the skin, pit, and leaves. Veterinary sources disagree about the flesh, so the safest choice is not to feed it.'],
    symptoms: ['Vómitos, diarrea, dolor abdominal, pancreatitis y atasco si se traga la pepa.', 'Vomiting, diarrhea, abdominal pain, pancreatitis, and blockage if the pit is swallowed.'],
    aliases: ['aguacate', 'palta', 'guacamole', 'avocado'],
  },
  {
    id: 'otras_nueces', picture: 'otras_nueces', dog: 'danger', cat: 'danger',
    name: ['Nueces, Almendras y Pistachos', 'Walnuts, Almonds & Pistachios'], phrase: ['nueces, almendras ni pistachos', 'walnuts, almonds or pistachios'],
    why: ['Son muy grasosas y pueden inflamar el páncreas o atascarse. La de macadamia es aún más peligrosa.', 'They are very fatty and can inflame the pancreas or cause a blockage. Macadamia nuts are even more dangerous.'],
    symptoms: ['Vómitos, diarrea, dolor abdominal y pancreatitis.', 'Vomiting, diarrhea, abdominal pain, and pancreatitis.'],
    aliases: ['nuez', 'nuez de nogal', 'almendra', 'pistacho', 'avellana', 'maranon', 'anacardo', 'pecana', 'frutos secos', 'nut', 'walnut', 'pecan', 'almond', 'pistachio', 'hazelnut', 'cashew'],
  },
  {
    id: 'tomate', picture: 'tomate', dog: 'danger', cat: 'danger',
    name: ['Tomate', 'Tomato'],
    why: ['El tomate verde, el tallo y las hojas tienen solanina, que es tóxica. La pulpa bien madura es menos riesgosa, pero lo recomendado es evitarla.', 'Green tomatoes, stems, and leaves contain solanine, which is toxic. Ripe flesh is less risky, but it is best skipped.'],
    symptoms: ['Vómitos, diarrea, babeo, debilidad y latidos irregulares.', 'Vomiting, diarrhea, drooling, weakness, and irregular heartbeat.'],
    aliases: ['tomate', 'jitomate', 'tomate verde', 'hoja de tomate', 'tomato', 'tomatoes', 'green tomato'],
  },
  {
    id: 'sal_condimentos', picture: 'sal_condimentos', dog: 'danger', cat: 'danger',
    name: ['Sal, Cubitos, Salsas y Condimentos', 'Salt, Bouillon, Sauces & Seasonings'], phrase: ['sal, cubitos ni salsas', 'salt, bouillon or sauces'],
    why: ['El exceso de sal puede intoxicar, y los cubitos y salsas suelen llevar cebolla y ajo escondidos.', 'Too much salt is poisonous, and bouillon and sauces often hide onion and garlic.'],
    symptoms: ['Mucha sed, vómitos, diarrea, temblores y convulsiones.', 'Excessive thirst, vomiting, diarrhea, tremors, and seizures.'],
    aliases: ['sal', 'sal marina', 'sal de mesa', 'salado', 'cubito', 'caldo maggi', 'maggi', 'knorr', 'ricostilla', 'sazonador', 'condimento', 'salsa de soya', 'salsa de soja', 'salsa bbq', 'bbq', 'ketchup', 'salsa de tomate', 'mayonesa', 'mostaza', 'adobo', 'curry', 'papas de paquete', 'salt', 'salted', 'sea salt', 'table salt', 'bouillon', 'seasoning', 'soy sauce', 'mayonnaise', 'mustard'],
  },
  {
    id: 'picante', picture: 'picante', dog: 'danger', cat: 'danger',
    name: ['Picante, Ají y Pimienta', 'Chili, Hot Pepper & Spices'], phrase: ['picante, ají ni pimienta', 'chili, hot pepper or spices'],
    why: ['La capsaicina y las especias fuertes irritan el estómago y el intestino.', 'Capsaicin and strong spices irritate the stomach and gut.'],
    symptoms: ['Babeo, vómitos, diarrea y dolor abdominal.', 'Drooling, vomiting, diarrhea, and abdominal pain.'],
    aliases: ['chile', 'aji', 'jalapeno', 'habanero', 'pimienta', 'pimienta negra', 'picante', 'cayena', 'tabasco', 'chili', 'hot sauce', 'hot pepper', 'black pepper', 'cayenne', 'spicy'],
  },
  {
    id: 'dulces_frituras', picture: 'dulces_frituras', dog: 'danger', cat: 'danger',
    name: ['Azúcar, Dulces y Frituras', 'Sugar, Sweets & Fried Food'], phrase: ['dulces ni frituras', 'sweets or fried food'],
    why: ['Aportan azúcar y grasa sin alimentar, y muchos dulces llevan xilitol, que es mortal.', 'They add sugar and fat without nutrition, and many sweets contain xylitol, which is lethal.'],
    symptoms: ['Vómitos, diarrea, aumento de peso y pancreatitis.', 'Vomiting, diarrhea, weight gain, and pancreatitis.'],
    aliases: ['azucar', 'panela', 'dulce', 'caramelo', 'golosina', 'galleta', 'pastel', 'torta', 'dona', 'gaseosa', 'refresco', 'mermelada', 'fritura', 'frito', 'frita', 'papa frita', 'papas fritas', 'apanado', 'empanizado', 'chicharron', 'azucarado', 'sugar', 'candy', 'cookie', 'cake', 'donut', 'soda', 'fried', 'french fries', 'potato chips'],
  },
  {
    id: 'carambola_ruibarbo', picture: 'carambola_ruibarbo', dog: 'danger', cat: 'danger',
    name: ['Carambola y Ruibarbo', 'Star Fruit & Rhubarb'], phrase: ['carambola ni ruibarbo', 'star fruit or rhubarb'],
    why: ['Tienen oxalatos solubles, que bajan el calcio de la sangre y pueden dañar los riñones.', 'They contain soluble oxalates, which lower blood calcium and can harm the kidneys.'],
    symptoms: ['Vómitos, decaimiento, temblores y convulsiones.', 'Vomiting, lethargy, tremors, and seizures.'],
    aliases: ['carambola', 'fruta estrella', 'carambolo', 'ruibarbo', 'star fruit', 'starfruit', 'rhubarb'],
  },
  {
    id: 'limon_toronja', picture: 'limon_toronja', dog: 'danger', cat: 'danger',
    name: ['Limón y Toronja', 'Lemon, Lime & Grapefruit'], phrase: ['limón ni toronja', 'lemon, lime or grapefruit'],
    why: ['La cáscara, las semillas y las hojas tienen ácido cítrico y aceites que irritan y, en cantidad, afectan el sistema nervioso.', 'The peel, seeds, and leaves contain citric acid and oils that irritate and, in quantity, affect the nervous system.'],
    symptoms: ['Babeo, vómitos, diarrea y decaimiento.', 'Drooling, vomiting, diarrhea, and lethargy.'],
    aliases: ['limon', 'lima', 'toronja', 'pomelo', 'citrico', 'lemon', 'lime', 'grapefruit', 'citrus'],
  },
  {
    id: 'esparrago', picture: 'esparrago', dog: 'danger', cat: 'danger',
    name: ['Espárragos', 'Asparagus'],
    why: ['No son tóxicos, pero crudos son muy duros y cocidos casi no aportan nada. No vale la pena el riesgo de atragantarse.', 'Not toxic, but raw stalks are very tough and cooked ones add almost nothing. Not worth the choking risk.'],
    symptoms: ['Atragantamiento, gases y malestar de estómago.', 'Choking, gas, and upset stomach.'],
    aliases: ['esparrago', 'asparagus'],
  },
  {
    id: 'mazorca', picture: 'mazorca', dog: 'danger', cat: 'danger',
    name: ['Mazorca Entera (tusa)', 'Corn on the Cob'], phrase: ['mazorca entera', 'corn on the cob'],
    why: ['La tusa no se digiere y puede atascarse en el intestino.', 'The cob cannot be digested and can block the gut.'],
    symptoms: ['Vómitos, dolor abdominal, falta de apetito y no poder hacer popó.', 'Vomiting, abdominal pain, loss of appetite, and inability to pass stool.'],
    aliases: ['mazorca', 'tusa', 'elote', 'choclo entero', 'corn cob', 'corn on the cob', 'cob'],
  },

  // --- CARNES ---
  {
    id: 'pollo', picture: 'prot_pollo', dog: 'superfood', cat: 'superfood', recipe: 'protein', chip: true, allergen: 'poultry',
    name: ['Pollo Cocido', 'Cooked Chicken'], label: ['Pechuga de Pollo', 'Chicken Breast'],
    why: ['Proteína magra y fácil de digerir.', 'Lean, easy-to-digest protein.'],
    prep: ['Bien cocido, sin piel, sin huesos y sin sal.', 'Fully cooked, with no skin, bones, or salt.'],
    aliases: ['pollo', 'gallina', 'pechuga', 'pechuga de pollo', 'carne de pollo', 'muslo de pollo', 'contramuslo', 'chicken', 'chicken breast', 'chicken thigh', 'hen'],
  },
  {
    id: 'pavo', picture: 'receta_pavo', dog: 'superfood', cat: 'superfood', recipe: 'protein', chip: true, allergen: 'poultry',
    name: ['Pavo Cocido', 'Cooked Turkey'], label: ['Pavo Magro', 'Lean Turkey'],
    why: ['Carne baja en grasa y con buena proteína.', 'Low-fat meat with good protein.'],
    prep: ['Bien cocido, sin piel, sin huesos y sin sal.', 'Fully cooked, with no skin, bones, or salt.'],
    aliases: ['pavo', 'guajolote', 'pechuga de pavo', 'muslo de pavo', 'carne de pavo', 'turkey', 'ground turkey', 'turkey breast'],
  },
  {
    id: 'res', picture: 'prot_res', dog: 'superfood', cat: 'superfood', recipe: 'protein', chip: true,
    name: ['Carne Magra de Res', 'Lean Beef'], label: ['Carne Magra de Res / Ternera', 'Lean Beef'],
    why: ['Aporta proteína, hierro y vitaminas del grupo B.', 'Provides protein, iron, and B vitamins.'],
    prep: ['Cocida, sin grasa visible, sin huesos y sin sal.', 'Cooked, with no visible fat, bones, or salt.'],
    aliases: ['res', 'carne', 'carne de res', 'carne magra', 'carne magra de res', 'carne molida', 'carne molida de res', 'ternera', 'carne de ternera', 'vaca', 'vacuno', 'lomo de res', 'beef', 'lean beef', 'ground beef', 'veal', 'meat'],
  },
  {
    id: 'pescado_blanco', picture: 'pescado_salmon', dog: 'superfood', cat: 'superfood', recipe: 'protein', raw: true, allergen: 'fish',
    name: ['Pescado Blanco Cocido', 'Cooked White Fish'], label: ['Pescado Blanco (Merluza / Tilapia)', 'White Fish (Cod / Tilapia)'],
    why: ['Proteína liviana y baja en grasa.', 'Light, low-fat protein.'],
    prep: ['Siempre cocido al vapor o hervido, y sin ninguna espina.', 'Always steamed or boiled, with every bone removed.'],
    aliases: ['pescado', 'pescado blanco', 'filete de pescado', 'pez', 'merluza', 'tilapia', 'mojarra', 'bacalao', 'corvina', 'trucha', 'robalo', 'bagre', 'fish', 'white fish', 'cod', 'trout', 'hake'],
  },
  {
    id: 'sardina', picture: 'sardina', dog: 'superfood', cat: 'caution', recipe: 'protein', raw: true, allergen: 'fish',
    name: ['Sardina en Agua (sin sal)', 'Water-Packed Sardine (unsalted)'], phrase: ['sardina en agua', 'sardines in water'],
    why: ['Aporta omega 3 y sus espinas son blandas.', 'Provides omega-3, and its bones are soft.'],
    prep: ['Solo en agua y sin sal; nunca en aceite, salsa de tomate ni picante.', 'Only packed in water with no salt; never in oil, tomato, or hot sauce.'],
    aliases: ['sardina', 'sardina en agua', 'sardine', 'water packed sardine'],
  },
  {
    id: 'cerdo', picture: 'cerdo', dog: 'superfood', cat: 'caution', recipe: 'protein', raw: true,
    name: ['Cerdo Magro Cocido', 'Cooked Lean Pork'], label: ['Lomo de Cerdo Magro Cocido', 'Cooked Lean Pork Loin'],
    why: ['El lomo sin grasa aporta buena proteína. Crudo puede traer parásitos.', 'Fat-free loin provides good protein. Raw pork can carry parasites.'],
    prep: ['Siempre bien cocido, magro, sin huesos y sin sal.', 'Always fully cooked and lean, with no bones or salt.'],
    aliases: ['cerdo', 'puerco', 'marrano', 'chancho', 'lomo de cerdo', 'carne de cerdo', 'cerdo magro', 'pork', 'pork loin', 'lean pork'],
  },
  {
    id: 'cordero_conejo_pato', picture: 'prot_cordero', dog: 'superfood', cat: 'superfood', recipe: 'protein',
    name: ['Cordero, Conejo o Pato', 'Lamb, Rabbit or Duck'], label: ['Cordero / Conejo / Pato Magro', 'Lamb / Rabbit / Lean Duck'],
    why: ['Otras carnes para variar cuando no tolera el pollo o la res.', 'Alternative meats for pets that do not tolerate chicken or beef.'],
    prep: ['Cocidas, magras, sin piel ni huesos.', 'Cooked and lean, with no skin or bones.'],
    aliases: ['cordero', 'oveja', 'conejo', 'pato', 'carne de cordero', 'carne de conejo', 'carne de pato', 'lamb', 'rabbit', 'duck'],
  },
  {
    id: 'visceras_higado', picture: 'barf_visceras', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Hígado y Vísceras (menudencias)', 'Liver & Organ Meats'], label: ['Vísceras / Hígado', 'Organ Meats / Liver'], phrase: ['hígado y vísceras', 'liver and organ meats'],
    why: ['Son muy nutritivas, pero el hígado tiene tanta vitamina A que en exceso intoxica.', 'Very nutritious, but liver has so much vitamin A that too much is toxic.'],
    prep: ['Cocidas y en poca cantidad: el hígado, máximo el 5 % de su comida. No son la base del plato.', 'Cooked and in small amounts: liver, at most 5% of the diet. Never the base of the meal.'],
    aliases: [...withAnimal(['higado', 'viscera', 'menudencia', 'menudo', 'menudillo', 'rinon', 'bofe', 'pajarilla', 'liver', 'kidney']), 'asadura', 'organo', 'giblet', 'organ', 'organ meat', 'chicken liver', 'beef liver'],
  },
  {
    id: 'corazon_molleja', picture: 'corazon_molleja', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Corazón y Mollejas', 'Heart & Gizzards'], label: ['Corazón / Molleja', 'Heart / Gizzard'], phrase: ['corazón y mollejas', 'heart and gizzards'],
    why: ['Aportan proteína y minerales. El corazón de res es más graso y en exceso cae pesado.', 'They provide protein and minerals. Beef heart is fattier and too much can upset the stomach.'],
    prep: ['Cocidos, sin sal, en trozos pequeños y como complemento.', 'Cooked with no salt, in small pieces, as an extra.'],
    aliases: [...withAnimal(['corazon', 'molleja', 'heart', 'gizzard']), 'chicken heart', 'beef heart', 'chicken gizzard'],
  },
  {
    id: 'camaron', picture: 'camaron', dog: 'caution', recipe: 'small', raw: true, allergen: 'shellfish',
    name: ['Camarón Cocido', 'Cooked Shrimp'],
    why: ['Es bajo en grasa, pero tiene bastante colesterol: solo de vez en cuando.', 'Low in fat but fairly high in cholesterol: only once in a while.'],
    prep: ['Cocido, sin cáscara, cabeza, patas ni cola; sin ajo, sal ni mantequilla.', 'Cooked, with shell, head, legs, and tail removed; no garlic, salt, or butter.'],
    aliases: ['camaron', 'langostino', 'gamba', 'shrimp', 'prawn'],
  },

  // --- VERDURAS, HARINAS Y GRANOS ---
  {
    id: 'calabacin', picture: 'calabacin', dog: 'superfood', cat: 'superfood', recipe: 'veg_carb', chip: true,
    name: ['Calabacín / Zucchini', 'Zucchini'], phrase: ['calabacín', 'zucchini'],
    why: ['Tiene mucha agua y pocas calorías.', 'High in water and low in calories.'],
    prep: ['Cocido o rallado, sin sal ni aceite.', 'Cooked or grated, with no salt or oil.'],
    aliases: ['calabacin', 'zucchini', 'zapallito', 'zapallo italiano', 'calabacita', 'courgette'],
  },
  {
    id: 'batata', picture: 'batata', dog: 'superfood', cat: 'caution', recipe: 'veg_carb', chip: true, raw: true,
    name: ['Batata / Camote Cocido', 'Cooked Sweet Potato'], label: ['Camote / Batata Cocida', 'Cooked Sweet Potato'], phrase: ['batata cocida', 'cooked sweet potato'],
    why: ['Da energía y fibra.', 'Provides energy and fiber.'],
    prep: ['Siempre cocida y sin cáscara. En gatos, menos de una cucharada.', 'Always cooked and peeled. For cats, less than a tablespoon.'],
    aliases: ['camote', 'batata', 'boniato', 'papa dulce', 'sweet potato', 'sweet potatoes', 'yam'],
  },
  {
    id: 'papa', picture: 'papa', dog: 'caution', recipe: 'veg_carb', raw: true,
    name: ['Papa Cocida (sin piel)', 'Cooked Peeled Potato'], phrase: ['papa cocida', 'cooked potato'],
    why: ['Cocida da energía. Cruda, verde o con cáscara tiene solanina, que es tóxica.', 'Cooked potato provides energy. Raw, green, or unpeeled potato has solanine, which is toxic.'],
    prep: ['Bien cocida y pelada; nunca cruda, verde ni frita.', 'Fully cooked and peeled; never raw, green, or fried.'],
    aliases: ['papa', 'papa criolla', 'patata', 'potato', 'potatoes'],
  },
  {
    id: 'habichuela', picture: 'habichuela', dog: 'superfood', cat: 'caution', recipe: 'veg_carb',
    name: ['Habichuelas / Judías Verdes', 'Green Beans'], label: ['Ejotes / Habichuelas / Judías Verdes', 'Green Beans'], phrase: ['habichuelas', 'green beans'],
    why: ['Llenan mucho y tienen pocas calorías.', 'Very filling and low in calories.'],
    prep: ['Cocidas, picadas y sin sal.', 'Cooked and chopped, with no salt.'],
    aliases: ['habichuela', 'ejote', 'judia verde', 'vainita', 'chaucha', 'poroto verde', 'green bean'],
  },
  {
    id: 'arveja', picture: 'arveja', dog: 'superfood', cat: 'caution', recipe: 'veg_carb',
    name: ['Arvejas / Guisantes', 'Peas'], phrase: ['arvejas', 'peas'],
    why: ['Aportan fibra y vitaminas.', 'Provide fiber and vitamins.'],
    prep: ['Cocidas y sin sal; no de lata. En gatos, 3 o 4 unidades una o dos veces por semana.', 'Cooked with no salt; not canned. For cats, 3 or 4 peas once or twice a week.'],
    aliases: ['arveja', 'alverja', 'arbeja', 'guisante', 'chicharo', 'pea', 'green pea', 'snow pea'],
  },
  {
    id: 'brocoli', picture: 'brocoli', dog: 'caution', cat: 'caution', recipe: 'veg_carb',
    name: ['Brócoli y Coliflor', 'Broccoli & Cauliflower'], label: ['Brócoli / Coliflor', 'Broccoli / Cauliflower'],
    why: ['Tienen fibra y vitamina C, pero en exceso dan gases y los tallos pueden atascarse.', 'They have fiber and vitamin C, but too much causes gas and stalks can get stuck.'],
    prep: ['Cocidos, sin tallo y en trozos muy pequeños.', 'Cooked, with no stalk, in very small pieces.'],
    aliases: ['brocoli', 'brecol', 'coliflor', 'broccoli', 'cauliflower'],
  },
  {
    id: 'espinaca_acelga', picture: 'espinaca_acelga', dog: 'caution', cat: 'caution', recipe: 'veg_carb',
    name: ['Espinaca y Acelga', 'Spinach & Swiss Chard'], label: ['Espinaca / Acelga', 'Spinach / Swiss Chard'],
    why: ['Tienen vitaminas, pero también ácido oxálico, que en mucha cantidad afecta los riñones.', 'They have vitamins but also oxalic acid, which affects the kidneys in large amounts.'],
    prep: ['Un poquito, cocida y picada. No darla si tiene problemas de riñón.', 'Just a little, cooked and chopped. Skip it for pets with kidney problems.'],
    aliases: ['espinaca', 'acelga', 'spinach', 'swiss chard', 'chard'],
  },
  {
    id: 'pepino', picture: 'pepino', dog: 'superfood', cat: 'superfood', recipe: 'veg_carb',
    name: ['Pepino, Apio y Lechuga', 'Cucumber, Celery & Lettuce'], label: ['Pepino / Apio / Lechuga', 'Cucumber / Celery / Lettuce'],
    why: ['Refrescan y casi no tienen calorías.', 'Refreshing and almost calorie-free.'],
    prep: ['Lavados y en trozos pequeños para que no se atragante.', 'Washed and cut small to avoid choking.'],
    aliases: ['pepino', 'apio', 'lechuga', 'cucumber', 'celery', 'lettuce'],
  },
  {
    id: 'repollo', picture: 'repollo', dog: 'caution', recipe: 'veg_carb',
    name: ['Repollo y Coles de Bruselas', 'Cabbage & Brussels Sprouts'], label: ['Repollo / Coles de Bruselas', 'Cabbage / Brussels Sprouts'],
    why: ['Son nutritivos, pero dan muchos gases.', 'Nutritious, but they cause a lot of gas.'],
    prep: ['Cocidos, picados y en poca cantidad.', 'Cooked, chopped, and in small amounts.'],
    aliases: ['repollo', 'col', 'col de bruselas', 'cabbage', 'brussels sprout', 'brussel sprout'],
  },
  {
    id: 'remolacha', picture: 'remolacha', dog: 'caution', recipe: 'veg_carb',
    name: ['Remolacha / Betabel', 'Beet'], phrase: ['remolacha', 'beets'],
    why: ['Aporta fibra, pero tiene azúcar. Puede teñir de rojo la orina o el popó.', 'Provides fiber but contains sugar. It can tint urine or stool red.'],
    prep: ['Cocida, sin sal y en trozos pequeños.', 'Cooked with no salt, in small pieces.'],
    aliases: ['remolacha', 'betabel', 'beterraga', 'betarraga', 'beet', 'beetroot'],
  },
  {
    id: 'champinon', picture: 'champinon', dog: 'caution', recipe: 'veg_carb',
    name: ['Champiñones de Supermercado', 'Store-Bought Mushrooms'], phrase: ['champiñones de supermercado', 'store-bought mushrooms'],
    why: ['Los del supermercado suelen ser inofensivos. Los silvestres pueden ser mortales.', 'Store-bought ones are generally fine. Wild ones can be lethal.'],
    prep: ['Lavados, cocidos y sin ajo, sal ni mantequilla.', 'Washed and cooked, with no garlic, salt, or butter.'],
    aliases: ['champinon', 'button mushroom', 'store bought mushroom'],
  },
  {
    id: 'maiz', picture: 'maiz', dog: 'caution', recipe: 'veg_carb',
    name: ['Maíz Desgranado', 'Corn Kernels'],
    why: ['Los granos cocidos dan energía. La mazorca entera es peligrosa porque se atasca.', 'Cooked kernels provide energy. A whole cob is dangerous because it gets stuck.'],
    prep: ['Solo los granos cocidos, sin sal ni mantequilla.', 'Only cooked kernels, with no salt or butter.'],
    aliases: ['maiz', 'choclo', 'maiz desgranado', 'corn', 'corn kernel'],
  },
  {
    id: 'avena', picture: 'avena', dog: 'caution', cat: 'caution', recipe: 'veg_carb',
    name: ['Avena Cocida', 'Cooked Oats'],
    why: ['Aporta fibra y energía, pero en exceso cae pesada.', 'Provides fiber and energy, but too much is hard on the stomach.'],
    prep: ['Cocida solo en agua, sin leche ni azúcar.', 'Cooked in plain water, with no milk or sugar.'],
    aliases: ['avena', 'avena en hojuelas', 'hojuela de avena', 'oat', 'oatmeal'],
  },
  {
    id: 'quinua', picture: 'quinua', dog: 'superfood', recipe: 'veg_carb',
    name: ['Quinua Cocida', 'Cooked Quinoa'],
    why: ['Grano con buena proteína vegetal.', 'A grain with good plant protein.'],
    prep: ['Bien lavada y cocida en agua sin sal.', 'Well rinsed and cooked in unsalted water.'],
    aliases: ['quinua', 'quinoa', 'quinua cocida'],
  },

  // --- FRUTAS (siempre como premio) ---
  {
    id: 'arandano', picture: 'arandano', dog: 'superfood', cat: 'superfood', recipe: 'small',
    name: ['Arándanos', 'Blueberries'],
    why: ['Tienen antioxidantes y pocas calorías.', 'They have antioxidants and few calories.'],
    prep: ['Lavados y machacados. En gatos, 4 o 5 a la semana.', 'Washed and mashed. For cats, 4 or 5 a week.'],
    aliases: ['arandano', 'mora azul', 'blueberry', 'blueberries'],
  },
  {
    id: 'fresa', picture: 'fresa', dog: 'superfood', cat: 'caution', recipe: 'small',
    name: ['Fresa / Frutilla', 'Strawberries'], phrase: ['fresa', 'strawberries'],
    why: ['Aporta fibra y vitamina C, pero tiene azúcar.', 'Provides fiber and vitamin C, but contains sugar.'],
    prep: ['Fresca y sin hojas. En gatos, media fresa pequeña a la semana.', 'Fresh, with no leaves. For cats, half a small berry a week.'],
    aliases: ['fresa', 'frutilla', 'strawberry', 'strawberries'],
  },
  {
    id: 'banano', picture: 'banano', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Banano / Plátano', 'Banana'], phrase: ['banano', 'banana'],
    why: ['Tiene potasio y fibra, pero también mucha azúcar.', 'It has potassium and fiber, but also a lot of sugar.'],
    prep: ['Pocas rodajas y sin cáscara. En gatos, una rodaja delgada a la semana.', 'A few slices, peeled. For cats, one thin slice a week.'],
    aliases: ['banano', 'platano', 'banana', 'guineo', 'cambur'],
  },
  {
    id: 'sandia', picture: 'sandia', dog: 'superfood', cat: 'superfood', recipe: 'small',
    name: ['Sandía / Patilla (sin semillas)', 'Watermelon (seedless)'], phrase: ['sandía sin semillas', 'seedless watermelon'],
    why: ['Refresca porque es casi toda agua.', 'Refreshing because it is almost all water.'],
    prep: ['Sin semillas ni cáscara, que pueden atascarse.', 'Remove seeds and rind, which can cause blockages.'],
    aliases: ['sandia', 'patilla', 'watermelon'],
  },
  {
    id: 'melon', picture: 'melon', dog: 'superfood', cat: 'caution', recipe: 'small',
    name: ['Melón', 'Melon'],
    why: ['Tiene agua y vitaminas, pero también azúcar.', 'It has water and vitamins, but also sugar.'],
    prep: ['Pocos trozos, sin semillas ni cáscara.', 'A few pieces, with no seeds or rind.'],
    aliases: ['melon', 'cantaloupe'],
  },
  {
    id: 'pera', picture: 'pera', dog: 'superfood', cat: 'caution', recipe: 'small',
    name: ['Pera (sin semillas)', 'Pear (seedless)'], phrase: ['pera sin semillas', 'seedless pear'],
    why: ['Aporta fibra y vitaminas. Las semillas tienen cianuro.', 'Provides fiber and vitamins. The seeds contain cyanide.'],
    prep: ['Sin corazón ni semillas; nunca en almíbar.', 'Remove core and seeds; never canned in syrup.'],
    aliases: ['pera', 'pear'],
  },
  {
    id: 'pina', picture: 'pina', dog: 'superfood', recipe: 'small',
    name: ['Piña / Ananá', 'Pineapple'], phrase: ['piña', 'pineapple'],
    why: ['Tiene vitaminas y fibra, pero también azúcar.', 'It has vitamins and fiber, but also sugar.'],
    prep: ['Fresca, sin cáscara ni corazón; nunca en almíbar.', 'Fresh, with no peel or core; never canned in syrup.'],
    aliases: ['pina', 'anana', 'pineapple'],
  },
  {
    id: 'mango', picture: 'mango', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Mango', 'Mango'],
    why: ['Tiene vitaminas, pero es de las frutas con más azúcar.', 'It has vitamins but is one of the most sugary fruits.'],
    prep: ['Poquito, sin cáscara y sin pepa.', 'Just a little, peeled and with the pit removed.'],
    aliases: ['mango'],
  },
  {
    id: 'papaya', picture: 'papaya', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Papaya (sin semillas)', 'Papaya (seedless)'], phrase: ['papaya sin semillas', 'seedless papaya'],
    why: ['Tiene fibra. Las semillas y la cáscara pueden atascarse en el intestino.', 'It has fiber. The seeds and skin can block the gut.'],
    prep: ['Poquita, sin semillas ni cáscara.', 'Just a little, with no seeds or skin.'],
    aliases: ['papaya', 'lechosa', 'fruta bomba'],
  },
  {
    id: 'durazno', picture: 'durazno', dog: 'caution', recipe: 'small',
    name: ['Durazno / Melocotón (sin pepa)', 'Peach (pitted)'], phrase: ['durazno sin pepa', 'pitted peach'],
    why: ['La pulpa se puede dar, pero la pepa tiene cianuro.', 'The flesh is fine, but the pit contains cyanide.'],
    prep: ['Solo la pulpa, lejos de la pepa; nunca en almíbar.', 'Only the flesh, cut away from the pit; never canned in syrup.'],
    aliases: ['durazno', 'melocoton', 'peach'],
  },
  {
    id: 'naranja', picture: 'naranja', dog: 'caution', cat: 'danger', recipe: 'small',
    name: ['Naranja y Mandarina', 'Orange & Tangerine'], phrase: ['naranja o mandarina', 'orange or tangerine'],
    why: ['La cáscara, las semillas y las hojas tienen aceites que irritan. En perros, solo la pulpa y poca.', 'The peel, seeds, and leaves contain irritating oils. For dogs, only a little of the flesh.'],
    symptoms: ['Babeo, vómitos y diarrea.', 'Drooling, vomiting, and diarrhea.'],
    prep: ['Un gajo pelado y sin semillas.', 'One peeled segment, with no seeds.'],
    aliases: ['naranja', 'mandarina', 'orange', 'tangerine', 'mandarin'],
  },
  {
    id: 'frambuesa', picture: 'frambuesa', dog: 'caution', recipe: 'small',
    name: ['Frambuesa', 'Raspberries'],
    why: ['Tiene antioxidantes y también un poco de xilitol natural, por eso va en poca cantidad.', 'It has antioxidants and also a little natural xylitol, so keep amounts small.'],
    prep: ['Unas pocas, frescas y lavadas.', 'Just a few, fresh and washed.'],
    aliases: ['frambuesa', 'raspberry', 'raspberries'],
  },
  {
    id: 'coco', picture: 'coco', dog: 'caution', cat: 'danger', recipe: 'small',
    name: ['Coco', 'Coconut'],
    why: ['La pulpa y la leche de coco son grasosas y pueden soltar el estómago.', 'Coconut flesh and milk are fatty and can cause loose stools.'],
    symptoms: ['Vómitos, diarrea y malestar de estómago.', 'Vomiting, diarrhea, and upset stomach.'],
    prep: ['Muy poquita pulpa natural, sin cáscara.', 'A tiny bit of plain flesh, with no shell.'],
    aliases: ['coco', 'coco rallado', 'leche de coco', 'agua de coco', 'coconut', 'coconut milk', 'coconut water'],
  },

  // --- GRASAS Y COMPLEMENTOS ---
  {
    id: 'aceite_oliva', picture: 'aceite_oliva', dog: 'caution', cat: 'caution', recipe: 'fat_addon', chip: true,
    name: ['Aceite de Oliva', 'Olive Oil'], label: ['Aceite de Oliva Virgen', 'Extra-Virgin Olive Oil'],
    why: ['Aporta grasa buena, pero en exceso da diarrea y engorda.', 'Provides good fat, but too much causes diarrhea and weight gain.'],
    prep: ['Un chorrito en frío, al servir.', 'A small drizzle, unheated, when serving.'],
    aliases: ['aceite de oliva', 'aceite de oliva virgen', 'aceite oliva', 'olive oil', 'extra virgin olive oil'],
  },
  {
    id: 'aceite_salmon', picture: 'aceite_salmon', dog: 'caution', cat: 'caution', recipe: 'fat_addon', chip: true, allergen: 'fish',
    name: ['Aceite de Salmón / Omega 3', 'Salmon Oil / Omega-3'], phrase: ['aceite de salmón', 'salmon oil'],
    why: ['Aporta omega 3 para la piel y el pelo, pero en exceso da diarrea.', 'Provides omega-3 for skin and coat, but too much causes diarrhea.'],
    prep: ['En frío, con la dosis que indique el envase para mascotas.', 'Unheated, at the dose on the pet product label.'],
    aliases: ['aceite de salmon', 'aceite salmon', 'aceite de pescado', 'omega 3', 'omega', 'salmon oil', 'fish oil'],
  },
  {
    id: 'aceite_coco', picture: 'aceite_coco', dog: 'caution', cat: 'caution', recipe: 'fat_addon',
    name: ['Aceite de Coco', 'Coconut Oil'],
    why: ['Es grasa pura: un exceso cae mal al estómago.', 'It is pure fat: too much upsets the stomach.'],
    prep: ['Muy poquito y de vez en cuando.', 'Very little, once in a while.'],
    aliases: ['aceite de coco', 'aceite coco', 'coconut oil'],
  },
  {
    id: 'caldo_casero', picture: 'mezcla_caldo', dog: 'caution', cat: 'caution', recipe: 'fat_addon', chip: true,
    name: ['Caldo Casero (sin sal ni cebolla)', 'Homemade Broth (plain)'], label: ['Caldo de Huesos Casero (sin sal ni cebolla)', 'Homemade Bone Broth (plain)'], phrase: ['caldo casero sin sal ni cebolla', 'plain homemade broth'],
    why: ['Hidrata y da sabor. Los caldos comprados y los cubitos llevan sal, cebolla y ajo.', 'Hydrates and adds flavor. Store-bought broth and cubes contain salt, onion, and garlic.'],
    prep: ['Hecho en casa solo con agua y carne; cuélalo y retira todos los huesos.', 'Homemade with only water and meat; strain it and remove every bone.'],
    aliases: ['caldo de hueso', 'caldo de hueso casero', 'caldo casero', 'caldo de pollo', 'caldo de res', 'caldo de carne', 'consome de pollo', 'bone broth', 'chicken broth', 'beef broth', 'homemade broth'],
  },
  {
    id: 'yogur_natural', picture: 'yogur_natural', dog: 'caution', cat: 'danger', recipe: 'small', allergen: 'dairy',
    name: ['Yogur Natural y Kéfir (sin azúcar)', 'Plain Yogurt & Kefir (unsweetened)'], label: ['Yogur Natural / Kéfir', 'Plain Yogurt / Kefir'], phrase: ['yogur natural o kéfir', 'plain yogurt or kefir'],
    why: ['Tiene lactosa. Algunos perros lo toleran en poca cantidad; a los gatos adultos les suele caer mal.', 'It contains lactose. Some dogs tolerate small amounts; adult cats usually do not.'],
    symptoms: ['Gases, cólicos, vómitos y diarrea.', 'Gas, cramps, vomiting, and diarrhea.'],
    prep: ['Una cucharadita, natural y sin azúcar ni endulzantes.', 'One teaspoon, plain, with no sugar or sweeteners.'],
    aliases: ['yogur natural', 'yogurt natural', 'yogur griego', 'yogurt griego', 'kefir', 'kumis natural', 'plain yogurt', 'greek yogurt'],
  },
  {
    id: 'chia_linaza', picture: 'chia_linaza', dog: 'caution', cat: 'caution', recipe: 'small',
    name: ['Chía y Linaza', 'Chia & Flaxseed'], label: ['Chía Hidratada / Linaza', 'Hydrated Chia / Flaxseed'],
    why: ['Aportan fibra y omega 3. Secas se hinchan en el estómago.', 'They provide fiber and omega-3. Dry seeds swell in the stomach.'],
    prep: ['Media cucharadita, remojada en agua antes de servir.', 'Half a teaspoon, soaked in water before serving.'],
    aliases: ['chia', 'chia hidratada', 'hydrated chia', 'semilla de chia', 'linaza', 'semilla de linaza', 'flaxseed', 'chia seed', 'flax seed'],
  },
  {
    id: 'mani', picture: 'mani', dog: 'caution', recipe: 'small',
    name: ['Maní y Mantequilla de Maní', 'Peanuts & Peanut Butter'], label: ['Mantequilla de Maní', 'Peanut Butter'], phrase: ['maní natural', 'plain peanuts'],
    why: ['Es muy graso. Algunas mantequillas de maní llevan xilitol, que mata a los perros.', 'Very fatty. Some peanut butters contain xylitol, which is lethal to dogs.'],
    prep: ['Sin sal, sin cáscara y máximo una cucharadita. Lee la etiqueta: nada de xilitol.', 'No salt, no shell, and one teaspoon at most. Check the label: no xylitol.'],
    aliases: ['mani', 'cacahuate', 'cacahuete', 'mantequilla de mani', 'crema de mani', 'crema de cacahuate', 'mantequilla de cacahuate', 'peanut', 'peanut butter'],
  },
  {
    id: 'miel', picture: 'miel', dog: 'caution', recipe: 'small',
    name: ['Miel', 'Honey'],
    why: ['Es casi toda azúcar. No es para cachorros, ni para perros con diabetes o sobrepeso.', 'Almost all sugar. Not for puppies or for dogs with diabetes or excess weight.'],
    prep: ['Muy poquita y solo de vez en cuando.', 'Very little, only once in a while.'],
    aliases: ['miel', 'miel de abeja', 'honey'],
  },
];

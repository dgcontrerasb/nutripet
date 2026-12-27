export type EsCountryCode = 'CO' | 'MX' | 'AR' | 'CL' | 'PE' | 'ES';
export type EnCountryCode = 'US' | 'CA' | 'GB' | 'AU' | 'EU';
export type CountryCode = EsCountryCode | EnCountryCode;

export interface CountryInfo {
  code: CountryCode;
  name: string;
  currency: string;
  lang: 'es' | 'en';
}

export const ES_COUNTRIES: CountryInfo[] = [
  { code: 'CO', name: 'Colombia', currency: 'COP', lang: 'es' },
  { code: 'MX', name: 'México', currency: 'MXN', lang: 'es' },
  { code: 'AR', name: 'Argentina', currency: 'ARS', lang: 'es' },
  { code: 'CL', name: 'Chile', currency: 'CLP', lang: 'es' },
  { code: 'PE', name: 'Perú', currency: 'PEN', lang: 'es' },
  { code: 'ES', name: 'España', currency: 'EUR', lang: 'es' },
  { code: 'US', name: 'Estados Unidos', currency: 'USD', lang: 'es' },
  { code: 'EU', name: 'Unión Europea', currency: 'EUR', lang: 'es' },
];

export const EN_COUNTRIES: CountryInfo[] = [
  { code: 'US', name: 'United States', currency: 'USD', lang: 'en' },
  { code: 'CA', name: 'Canada', currency: 'CAD', lang: 'en' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', lang: 'en' },
  { code: 'AU', name: 'Australia', currency: 'AUD', lang: 'en' },
  { code: 'EU', name: 'European Union', currency: 'EUR', lang: 'en' },
];

export const COUNTRIES: CountryInfo[] = [...ES_COUNTRIES, ...EN_COUNTRIES];

export function getCountriesByLang(lang: 'es' | 'en'): CountryInfo[] {
  return lang === 'en' ? EN_COUNTRIES : ES_COUNTRIES;
}

export function getDefaultCountry(lang: 'es' | 'en'): CountryCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (lang === 'en') {
      if (tz === 'Europe/London') return 'GB';
      if (tz.startsWith('Australia/')) return 'AU';
      if (
        tz === 'America/Toronto' ||
        tz === 'America/Vancouver' ||
        tz === 'America/Edmonton' ||
        tz === 'America/Winnipeg' ||
        tz === 'America/Halifax' ||
        tz === 'America/St_Johns'
      ) {
        return 'CA';
      }
      if (tz.startsWith('Europe/')) return 'EU';
      return 'US';
    } else {
      if (tz === 'Europe/Madrid' || tz === 'Atlantic/Canary' || tz === 'Africa/Ceuta') return 'ES';
      if (tz.startsWith('Europe/')) return 'EU';
      if (tz.startsWith('America/Argentina/') || tz === 'America/Buenos_Aires') return 'AR';
      if (tz === 'America/Santiago' || tz === 'America/Punta_Arenas') return 'CL';
      if (tz === 'America/Lima') return 'PE';
      if (
        tz === 'America/Mexico_City' ||
        tz === 'America/Cancun' ||
        tz === 'America/Monterrey' ||
        tz === 'America/Tijuana' ||
        tz === 'America/Merida' ||
        tz === 'America/Chihuahua'
      ) {
        return 'MX';
      }
      if (
        tz === 'America/New_York' ||
        tz === 'America/Chicago' ||
        tz === 'America/Denver' ||
        tz === 'America/Los_Angeles' ||
        tz === 'America/Phoenix'
      ) {
        return 'US';
      }
      return 'CO';
    }
  } catch {
    return lang === 'en' ? 'US' : 'CO';
  }
}

export type FoodTier =
  | 'top_recommended' // Top Recomendadas / Vet-Backed Super Premium
  | 'natural_premium' // Natural Premium / Holistic
  | 'excellent_value' // Excelente Valor / Best Value
  | 'budget_friendly' // Económicas Aceptables / Budget-Friendly
  | 'emergency_only'; // Solo Emergencias / Emergency Only

export interface PetFoodBrand {
  id: string;
  name: string;
  tier: FoodTier;
  appliesTo: 'dog' | 'cat' | 'both';
  countries: CountryCode[];
  proteinSource: string;
  pros: string;
  notes: string;
  canMixWithBarf: boolean;
  mixGuidelines: string;
}

export const COUNTRY_FOOD_CATALOG_ES: PetFoodBrand[] = [
  // --- TOP RECOMENDADAS (Veterinarios + Calidad Probada) ---
  {
    id: 'royal_canin',
    name: 'Royal Canin (Breed & Care)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES', 'US', 'EU'],
    proteinSource: 'Proteínas L.I.P. de alta asimilación (ave deshidratada, gluten de trigo hidrolizado)',
    pros: 'Croquetas con diseño ergonómico por raza, respaldo clínico y balance milimétrico de minerales.',
    notes: 'Especialista en prevención urinaria en gatos y salud articular según raza.',
    canMixWithBarf: true,
    mixGuidelines: 'Para dietas mixtas, alternar días o usar croquetas en el desayuno y dieta cocida/BARF en la cena.',
  },
  {
    id: 'hills_science_diet',
    name: "Hill's Science Diet",
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES', 'US', 'EU'],
    proteinSource: 'Pollo deshidratado, cordero, cebada perlada, arroz integral',
    pros: 'Fórmulas testeadas por veterinarios, excelente control de pH urinario y piel sensible.',
    notes: 'Estándar de oro clínico para salud digestiva y longevidad.',
    canMixWithBarf: true,
    mixGuidelines: 'Compatible en esquemas mixtos alternos (mañana y noche).',
  },
  {
    id: 'pro_plan',
    name: 'Purina Pro Plan (OptiHealth / LiveClear)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES', 'US', 'EU'],
    proteinSource: 'Carne real de pollo o salmón como 1er ingrediente, arroz cervecero',
    pros: 'Contiene calostro y espirulina para defensas, muy palatable, fácil de conseguir.',
    notes: 'Líder en confiabilidad y heces firmes y compactas.',
    canMixWithBarf: true,
    mixGuidelines: 'Combinable con BARF o comida casera cocida en comidas separadas.',
  },
  {
    id: 'farmina_nd_es',
    name: 'Farmina N&D (Natural & Delicious)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'ES', 'US', 'EU'],
    proteinSource: 'Pollo campero, cordero, jabalí o bacalao con cereales ancestrales o calabaza',
    pros: 'Formulación clínica italiana de bajo índice glucémico con más del 90% de proteína animal y sin conservantes artificiales.',
    notes: 'Referente europeo y estadounidense en digestibilidad superior y brillo del pelaje.',
    canMixWithBarf: true,
    mixGuidelines: 'Excelente transición a dietas mixtas 50/50 separando croquetas y comida fresca por 8 horas.',
  },

  // --- NATURAL PREMIUM (Sin límite de presupuesto) ---
  {
    id: 'orijen_acana',
    name: 'Orijen / Acana',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES', 'US', 'EU'],
    proteinSource: 'Carne fresca y deshidratada (pollo de corral, pavo, pescado entero, huevos)',
    pros: 'Sin granos, 70-85% carne real, ingredientes frescos aptos para consumo humano.',
    notes: 'Excelente digestibilidad, alto valor biológico. Requiere transición lenta por su alta densidad.',
    canMixWithBarf: true,
    mixGuidelines: 'Ideal para esquema mixto 50/50 separando comidas (croquetas en la mañana y BARF en la noche con 8-10 horas de diferencia).',
  },
  {
    id: 'taste_of_the_wild',
    name: 'Taste of the Wild',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES', 'US', 'EU'],
    proteinSource: 'Búfalo, salmón ahumado, venado asado, pato',
    pros: 'Sin cereales, probióticos K9 cepa viva, antioxidantes de frutos rojos.',
    notes: 'Muy apetecible y recomendada para animales con intolerancia al maíz o trigo.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar tomas por 8 horas. No mezclar juntas en el mismo plato para evitar fermentación dispar.',
  },
  {
    id: 'farmina_nd',
    name: 'Farmina N&D (Natural & Delicious)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'CL', 'PE', 'ES'],
    proteinSource: 'Pollo, cordero, jabalí, bacalao con granada / naranja',
    pros: 'Bajo índice glucémico (con avena/espelta o grain-free), 90%+ proteína de origen animal.',
    notes: 'Líder en nutrición funcional europea con gran tolerancia digestiva.',
    canMixWithBarf: true,
    mixGuidelines: 'Acepta alternancia diaria con carne cruda magra en tomas separadas.',
  },
  {
    id: 'bravery',
    name: 'Bravery Pet Food (Grain Free)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['CO', 'CL', 'PE', 'ES'],
    proteinSource: 'Mono-proteico (100% cerdo ibérico, salmón o cordero)',
    pros: 'Monoproteico e hipoalergénico, 100% natural sin gluten.',
    notes: 'Muy popular en España, Colombia y Chile para mascotas con alergias severas.',
    canMixWithBarf: true,
    mixGuidelines: 'Excelente para rotar con BARF de la misma proteína para evitar sensibilidades.',
  },
  {
    id: 'instinct_raw',
    name: "Instinct Raw Boost / Nature's Variety",
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['MX', 'ES'],
    proteinSource: 'Carne cruda liofilizada (Freeze-dried raw) + croqueta libre de granos',
    pros: 'Combina lo mejor de la croqueta con bocados crudos liofilizados reales.',
    notes: 'La transición más natural entre concentrado y dieta BARF.',
    canMixWithBarf: true,
    mixGuidelines: 'Totalmente formulada con filosofía cruda; transición a BARF muy suave.',
  },

  // --- EXCELENTE VALOR (Mejor Calidad/Precio) ---
  {
    id: 'diamond_naturals',
    name: 'Diamond Naturals',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE'],
    proteinSource: 'Carne de cordero deshidratada, pollo de corral, superalimentos (chía, arándanos)',
    pros: 'Excelente relación costo/beneficio, sin maíz, trigo ni soya añadida.',
    notes: 'Una de las opciones más recomendadas por educadores caninos por su balance económico.',
    canMixWithBarf: true,
    mixGuidelines: 'Acepta integración con BARF respetando el intervalo de digestión de 8 horas.',
  },
  {
    id: 'monello_birbo',
    name: 'Monello / Monello Select',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['CO', 'PE', 'CL', 'AR'],
    proteinSource: 'Harina de vísceras de pollo, salmón, huevo en polvo',
    pros: 'Sin colorantes ni aromatizantes artificiales, extracto de Yucca para poco olor.',
    notes: 'Muy popular en Colombia, Perú y Cono Sur por su excelente digestibilidad a precio accesible.',
    canMixWithBarf: true,
    mixGuidelines: 'Ideal para familias con presupuesto moderado que quieren complementar con BARF los fines de semana.',
  },
  {
    id: 'nupec',
    name: 'Nupec (Nutrición Científica Consciente)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['MX', 'CO', 'PE'],
    proteinSource: 'Carne de res y pollo, harinas de origen cárnico seleccionado, cereales digestibles',
    pros: 'Formulación veterinaria mexicana de alta palatabilidad con conservadores naturales.',
    notes: 'Marca #1 en México en clínicas veterinarias para dueños que buscan calidad sin pagar precio de importación.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar la comida fresca cruda para la cena y Nupec en la mañana.',
  },
  {
    id: 'vitalcan_complete',
    name: 'Vitalcan Balanced / Complete',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['AR', 'CL', 'PE'],
    proteinSource: 'Harina de pollo y cordero, arroz, pulpa de remolacha',
    pros: 'Excelente industria argentina con balance de Omega 3 y 6 y buena consistencia fecal.',
    notes: 'Referente en Argentina y Cono Sur con líneas específicas para cachorros y adultos.',
    canMixWithBarf: true,
    mixGuidelines: 'Acepta esquema 50/50 con BARF separando turnos.',
  },
  {
    id: 'chunky_super_premium',
    name: 'Chunky / Chunky Delidog (Italcol)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['CO', 'PE'],
    proteinSource: 'Pollo real, salmón, harina de cordero, arroz',
    pros: 'Elaboración colombiana de alta tecnología con nuggets rellenos y sin colorantes agresivos.',
    notes: 'La opción de confianza en Colombia con alto contenido proteico accesible.',
    canMixWithBarf: true,
    mixGuidelines: 'Combinable con caldo de huesos casero o BARF en turnos separados.',
  },
  {
    id: 'nutra_nuggets',
    name: 'Nutra Nuggets (Gold/Platinum)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'CL', 'PE', 'AR'],
    proteinSource: 'Harina de subproductos de pollo de grado calificado, maíz molido, grasa de pollo',
    pros: 'Probada estabilidad en digestión y costo accesible por bulto grande.',
    notes: 'Muy usada en criaderos y hogares con múltiples mascotas.',
    canMixWithBarf: true,
    mixGuidelines: 'Permite alternar con suplementación de carne cruda fresca.',
  },
  {
    id: 'criadores_royal',
    name: 'Criadores / Ownat Classic',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['ES'],
    proteinSource: 'Carne fresca deshidratada (30%), arroz integral, guisantes',
    pros: 'Fabricación española con carne fresca a precio muy competitivo sin colorantes sintéticos.',
    notes: 'Muy popular en España con excelente recepción de palatabilidad.',
    canMixWithBarf: true,
    mixGuidelines: 'Apta para rotación mixta con carnes crudas aptas para consumo humano.',
  },

  // --- ECONÓMICAS ACEPTABLES (Presupuesto ajustado) ---
  {
    id: 'dog_chow_cat_chow',
    name: 'Purina Dog Chow / Cat Chow',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES'],
    proteinSource: 'Harinas cárnicas, maíz, soya y derivados de cereales',
    pros: 'Disponibilidad universal en supermercados y tiendas de barrio; precio muy económico.',
    notes: 'Mayor porcentaje de carbohidratos. Requiere raciones un poco más voluminosas.',
    canMixWithBarf: true,
    mixGuidelines: 'Al tener más cereales, se digiere en 10-12 h. Si vas a dar BARF, hazlo en tomas totalmente separadas (ej. mañana Dog Chow, noche BARF ligero).',
  },
  {
    id: 'pedigree_whiskas',
    name: 'Pedigree / Whiskas',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['CO', 'MX', 'AR', 'CL', 'PE', 'ES'],
    proteinSource: 'Subproductos cárnicos, cereales molidos, harina de soya',
    pros: 'Fácilmente accesible para cualquier presupuesto familiar.',
    notes: 'Contiene colorantes en algunas variedades. Cumple los mínimos nutricionales de mantenimiento.',
    canMixWithBarf: true,
    mixGuidelines: 'Se recomienda complementar con huevo cocido o caldo de huesos sin sal para elevar el perfil de aminoácidos.',
  },
  {
    id: 'mirringo_ringo',
    name: 'Ringo / Mirringo (Económico Colombia)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['CO', 'PE'],
    proteinSource: 'Harina de carne y hueso, subproductos de cereales, grasa animal',
    pros: 'El alimento más económico y accesible del mercado en Colombia y países andinos.',
    notes: 'Adecuado para presupuestos ajustados. Se beneficia enormemente de suplementación con proteína fresca.',
    canMixWithBarf: true,
    mixGuidelines: 'Muy recomendable complementar con dieta mixta (añadir trozos de carne magra cocida o cruda en tomas separadas).',
  },
  {
    id: 'ganador_minino',
    name: 'Ganador / Minino Plus (México)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['MX'],
    proteinSource: 'Harinas de carne de ave y res, cereales seleccionados, grasa estabilizada',
    pros: 'Líder en ventas de supermercado en México; mejor calidad que marcas genéricas.',
    notes: 'La línea Ganador Premium ofrece un salto de calidad a bajo costo.',
    canMixWithBarf: true,
    mixGuidelines: 'Acepta alternancia con BARF en horarios separados.',
  },
  {
    id: 'raza_gati',
    name: 'Raza / Gati (Argentina)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['AR'],
    proteinSource: 'Harinas cárnicas mixtas, maíz y derivados vegetales',
    pros: 'Económico y de amplia llegada en Argentina.',
    notes: 'Opción básica de supermercado.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar de tomas de alimentos crudos por 8 a 10 horas.',
  },
  {
    id: 'cannes_felix',
    name: 'Cannes / Champion Dog / Felix (Chile)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['CL'],
    proteinSource: 'Harinas cárnicas, maíz, subproductos de trigo',
    pros: 'Ampliamente consumido en Chile con precio muy accesible.',
    notes: 'Para perros y gatos de actividad baja o moderada.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar horarios para facilitar la digestión gástrica.',
  },
  {
    id: 'brekkies_friskies',
    name: 'Brekkies / Friskies (España)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['ES', 'EU'],
    proteinSource: 'Cereales, carnes y subproductos animales, extractos de proteínas vegetales',
    pros: 'Económico en hipermercados europeos y españoles.',
    notes: 'Opción básica de mantenimiento.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar tomas para evitar fermentación gástrica dispar.',
  },
  // --- MARCAS DESTACADAS DE EUROPA Y ESTADOS UNIDOS (disponibles también en español) ---
  {
    id: 'edgard_cooper_es',
    name: 'Edgard & Cooper (Europa)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['ES', 'EU'],
    proteinSource: 'Carne fresca europea (pollo de corral, pato, cordero o salmón) sin harinas procesadas',
    pros: 'Marca europea certificada B-Corp con carne 100% fresca, frutas, verduras y empaques biodegradables.',
    notes: 'Muy fácil de encontrar en toda la Unión Europea en versión seca y húmeda.',
    canMixWithBarf: true,
    mixGuidelines: 'Alterna croquetas por la mañana con comida húmeda o dieta fresca/BARF en la noche.',
  },
  {
    id: 'carnilove_brit_es',
    name: 'Carnilove / Brit Care (Europa)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['ES', 'EU'],
    proteinSource: 'Proteínas de origen silvestre (reno, pato, faisán, salmón, cordero) sin cereales ni papa',
    pros: 'Formulación holística europea (Rep. Checa) con alta inclusión de carne y hierbas del bosque.',
    notes: 'Brit Care ofrece además líneas hipoalergénicas de cordero/salmón muy populares en Europa.',
    canMixWithBarf: true,
    mixGuidelines: 'Separar 8 horas de tomas crudas BARF; acepta caldo de huesos tibio como complemento.',
  },
  {
    id: 'lilys_kitchen_es',
    name: "Lily's Kitchen (Europa / UK)",
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['ES', 'EU'],
    proteinSource: 'Carne recién preparada de pollo, pato, cordero o salmón con botánicos y verduras',
    pros: 'Ingredientes naturales reconocibles, sin harinas cárnicas genéricas ni rellenos.',
    notes: 'Excelente línea de latas y bandejas húmedas para hidratación felina y canina.',
    canMixWithBarf: true,
    mixGuidelines: 'Sus bandejas húmedas se combinan fácilmente con croquetas o rotaciones frescas.',
  },
  {
    id: 'josera_es',
    name: 'Josera (Alemania / Europa)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['ES', 'EU'],
    proteinSource: 'Proteína deshidratada de ave, cordero o salmón con arroz y fibra prebiótica',
    pros: 'Fabricación alemana con control de laboratorio propio, gran relación calidad-precio y carbono neutral.',
    notes: 'Muy confiable para digestión sensible y perros activos en toda Europa.',
    canMixWithBarf: true,
    mixGuidelines: 'Compatible con dieta mixta separando croquetas AM y dieta fresca PM.',
  },
  {
    id: 'open_farm_es',
    name: 'Open Farm (Estados Unidos)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US'],
    proteinSource: 'Res de pastoreo, pollo certificado humanitario o salmón salvaje 100% trazable',
    pros: 'Trazabilidad total por lote, carnes certificadas y opciones con granos ancestrales o sin granos.',
    notes: 'Incluye toppers liofilizados y comidas cocidas suaves ideales para rotar proteínas.',
    canMixWithBarf: true,
    mixGuidelines: 'Diseñada para alimentación rotacional; combina muy bien con comida fresca separada 8 horas.',
  },
  {
    id: 'fromm_family_es',
    name: 'Fromm Family (Estados Unidos)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US'],
    proteinSource: 'Pato, salmón, cerdo o pollo inspeccionado USDA con granos integrales',
    pros: 'Empresa familiar desde 1904 con historial impecable de seguridad y fórmulas diseñadas para rotar sabores sin malestar.',
    notes: 'Muy valorada por veterinarios independientes en EE. UU.',
    canMixWithBarf: true,
    mixGuidelines: 'Apta para combinar en horarios separados con comida casera cocida o BARF.',
  },
  {
    id: 'stella_chewys_es',
    name: "Stella & Chewy's (Estados Unidos)",
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US'],
    proteinSource: 'Croquetas recubiertas de carne cruda liofilizada (res, pollo, salmón o cordero)',
    pros: 'Altísima palatabilidad y puente práctico entre croquetas y nutrición cruda con seguridad HPP.',
    notes: 'Excelente para mascotas exigentes con el sabor en EE. UU.',
    canMixWithBarf: true,
    mixGuidelines: 'Sus medallones liofilizados hidratados con agua tibia complementan muy bien la dieta mixta.',
  },
  {
    id: 'blue_buffalo_es',
    name: 'Blue Buffalo (Estados Unidos)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US'],
    proteinSource: 'Pollo deshuesado, cordero o salmón con arroz integral, avena y antioxidantes',
    pros: 'Carne real como primer ingrediente, sin maíz, trigo ni soya y disponible en casi todo EE. UU.',
    notes: 'Buena opción intermedia para mantenimiento diario.',
    canMixWithBarf: true,
    mixGuidelines: 'Mantén 8 horas entre croquetas secas y porciones de carne cruda.',
  },
  {
    id: 'diamond_naturals_es',
    name: 'Diamond Naturals (EE. UU. / Europa)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'EU'],
    proteinSource: 'Pollo de corral, cordero de pastoreo o salmón con superalimentos y probióticos',
    pros: 'Excelente relación calidad-precio por kilo con probióticos específicos por especie.',
    notes: 'Muy popular en hogares con varias mascotas.',
    canMixWithBarf: true,
    mixGuidelines: 'Ideal para alternar con comidas frescas o BARF de fin de semana.',
  },
  {
    id: 'purina_one_es',
    name: 'Purina ONE (EE. UU. / Europa)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'EU', 'ES'],
    proteinSource: 'Pollo, res o salmón real como primer ingrediente con mezcla de croquetas y bocados',
    pros: 'Respaldo científico Purina a precio de supermercado y muy buena aceptación.',
    notes: 'Salto inteligente frente a marcas económicas básicas.',
    canMixWithBarf: true,
    mixGuidelines: 'Compatible con dieta mixta en tomas separadas (mañana y noche).',
  },
  {
    id: 'dog_chow_us_es',
    name: 'Purina Dog Chow / Pedigree / Whiskas (EE. UU. / Europa)',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['US', 'EU'],
    proteinSource: 'Harinas cárnicas, cereales integrales y vitaminas/minerales esenciales',
    pros: 'Cobertura nutricional básica AAFCO/FEDIAF y disponibilidad universal a bajo costo.',
    notes: 'Conviene enriquecer con huevo cocido o caldo de huesos sin sal para elevar la calidad proteica.',
    canMixWithBarf: true,
    mixGuidelines: 'Al tener mayor almidón, separa siempre 10 horas de cualquier comida cruda.',
  },
];

export const COUNTRY_FOOD_CATALOG_EN: PetFoodBrand[] = [
  // --- TOP RECOMMENDED (Vet-Backed / Clinical Super Premium) ---
  {
    id: 'en_royal_canin',
    name: 'Royal Canin (Breed Health & Veterinary)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Highly digestible L.I.P. proteins (dehydrated poultry, hydrolyzed animal proteins)',
    pros: 'WSAVA-compliant science, breed-specific kibble ergonomics, and precision mineral balance.',
    notes: 'Gold standard for feline urinary prevention, sensitive digestion, and targeted joint care.',
    canMixWithBarf: true,
    mixGuidelines: 'For mixed feeding, serve kibble in the morning and gently cooked or raw meals in the evening (8-10 hours apart).',
  },
  {
    id: 'en_hills_science_diet',
    name: "Hill's Science Diet",
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Real chicken, lamb, cracked pearled barley, whole grain brown rice',
    pros: 'Backed by board-certified veterinary nutritionists; proven urinary pH and skin barrier support.',
    notes: 'Clinical benchmark for consistent stool quality, weight management, and healthy longevity.',
    canMixWithBarf: true,
    mixGuidelines: 'Pairs well with an alternating AM/PM mixed schedule or a splash of unsalted bone broth.',
  },
  {
    id: 'en_purina_pro_plan',
    name: 'Purina Pro Plan (Specialized / LiveClear)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Real chicken, salmon, or lamb as #1 ingredient with live probiotics',
    pros: 'Extensive feeding trials, high palatability, colostrum immune support, and wide availability.',
    notes: 'Top veterinarian choice for athletic dogs, sensitive stomachs, and indoor cats.',
    canMixWithBarf: true,
    mixGuidelines: 'Safe to combine with fresh cooked or BARF dinners when meals are spaced 8+ hours apart.',
  },
  {
    id: 'en_farmina_nd',
    name: 'Farmina N&D (Natural & Delicious)',
    tier: 'top_recommended',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'EU'],
    proteinSource: 'Free-range chicken, lamb, wild boar, or cod with ancestral grains or pumpkin',
    pros: 'Low-glycemic European clinical formulation with 90%+ animal-sourced protein and zero artificial preservatives.',
    notes: 'Renowned for superior digestibility and coat shine in both dogs and cats.',
    canMixWithBarf: true,
    mixGuidelines: 'Transitions seamlessly into 50/50 split schedules with raw or gently cooked meat.',
  },

  // --- NATURAL PREMIUM / HOLISTIC ---
  {
    id: 'en_orijen',
    name: 'Orijen (Biologically Appropriate)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: '85% fresh and raw whole-prey animal ingredients (free-run poultry, wild-caught fish, organs)',
    pros: 'Ultra-high animal protein density, freeze-dried liver coating, and zero filler grains.',
    notes: 'Nutrient-dense formula—introduce slowly over 10-14 days for sensitive stomachs.',
    canMixWithBarf: true,
    mixGuidelines: 'Ideal bridge for a 50/50 mixed diet: kibble for breakfast, raw/BARF for dinner.',
  },
  {
    id: 'en_acana',
    name: 'Acana (Regionally Inspired & Wholesome Grains)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: '60-75% fresh/raw poultry, ranch-raised beef, or fish with whole oats or lentils',
    pros: 'Offers both grain-inclusive and grain-free lines crafted in Kentucky and Alberta kitchens.',
    notes: 'Slightly more moderate protein than Orijen, making it easier on sensitive digestive tracts.',
    canMixWithBarf: true,
    mixGuidelines: 'Space raw meals 8 hours from Acana kibble; pairs great with unsalted bone broth or a fully cooked egg.',
  },
  {
    id: 'en_open_farm',
    name: 'Open Farm (Humanely Raised)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: '100% traceable pasture-raised beef, humane chicken, or ocean-caught salmon',
    pros: 'Full lot-level ingredient traceability, Certified Humane meats, and ancient grain or grain-free options.',
    notes: 'Strong eco-ethical sourcing plus matching gently cooked and freeze-dried raw toppers.',
    canMixWithBarf: true,
    mixGuidelines: 'Designed for rotational feeding; pairs smoothly with Open Farm freeze-dried raw or home-cooked meals.',
  },
  {
    id: 'en_instinct_raw_boost',
    name: 'Instinct Raw Boost',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'High-protein kibble blended with real freeze-dried raw meat pieces',
    pros: 'Brings raw nutrition convenience into a scoopable bag with high-pressure pasteurized safety.',
    notes: 'One of the easiest stepping stones before moving to a full raw or fresh-cooked routine.',
    canMixWithBarf: true,
    mixGuidelines: 'Formulated around raw-feeding principles; keep fresh raw dinners separated by at least 8 hours.',
  },
  {
    id: 'en_wellness_core',
    name: 'Wellness CORE',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Deboned turkey, chicken, or whitefish with glucosamine, taurine, and probiotics',
    pros: 'Protein-focused recipes with omega fatty acids for skin, coat, and joint mobility.',
    notes: 'Popular grain-free and Wholesome Grains lines with strong feline wet food offerings.',
    canMixWithBarf: true,
    mixGuidelines: 'Keep dry kibble and fresh raw meals in separate AM/PM feedings.',
  },
  {
    id: 'en_taste_of_the_wild',
    name: 'Taste of the Wild (High Prairie / Prey)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Roasted bison, venison, smoked salmon, or pasture-raised duck',
    pros: 'Novel proteins, species-specific K9 Strain probiotics, and accessible holistic pricing.',
    notes: 'Great option for pets with poultry or wheat sensitivities.',
    canMixWithBarf: true,
    mixGuidelines: 'Separate dry and raw meals by 8 hours to avoid mismatched gastric emptying.',
  },
  {
    id: 'en_fromm_family',
    name: 'Fromm Family Pet Food (Four-Star)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'USDA-inspected duck, salmon, pork, or chicken with Wisconsin cheese and whole grains',
    pros: 'Family-owned since 1904 with an exceptional safety record and easy flavor-rotation formulas.',
    notes: 'Four-Star Nutritionals are specifically designed to rotate proteins without GI upset.',
    canMixWithBarf: true,
    mixGuidelines: 'Pairs nicely with gently cooked lean meats or separated evening BARF portions.',
  },
  {
    id: 'en_merrick',
    name: 'Merrick (Healthy Grains & Backcountry)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'Real deboned beef, Texas-sourced poultry, or salmon with freeze-dried raw bites',
    pros: 'High levels of glucosamine and chondroitin for active dogs, crafted in Texas kitchens.',
    notes: 'Healthy Grains line includes brown rice and oats for balanced fiber.',
    canMixWithBarf: true,
    mixGuidelines: 'Serve dry in the morning and fresh or raw food at night for smooth digestion.',
  },
  {
    id: 'en_tiki_cat',
    name: 'Tiki Cat (Born Carnivore & After Dark)',
    tier: 'natural_premium',
    appliesTo: 'cat',
    countries: ['US', 'CA'],
    proteinSource: 'Shredded real chicken, organ meats (liver, gizzard, heart), and wild-caught fish in broth',
    pros: 'Ultra-low carb, high-moisture prey-model recipes built specifically for obligate carnivores.',
    notes: 'Top feline nutritionist pick for hydration, urinary tract health, and picky cats.',
    canMixWithBarf: true,
    mixGuidelines: 'High-moisture wet pouches can be rotated seamlessly with fresh raw or cooked poultry meals.',
  },
  {
    id: 'en_weruva',
    name: 'Weruva (Classic & B.F.F.)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA', 'AU'],
    proteinSource: 'Human-grade boneless skinless chicken breast, grass-fed beef, and wild-caught fish',
    pros: 'Produced in human-food facilities (BRC-certified) with transparent hydration-rich recipes.',
    notes: 'Excellent low-phosphorus options for senior cats and sensitive dogs.',
    canMixWithBarf: true,
    mixGuidelines: 'Safe as a hydrating topper over kibble or as a standalone fresh-rotation meal.',
  },
  {
    id: 'en_lilys_kitchen',
    name: "Lily's Kitchen (Proper Food for Pets)",
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['GB', 'EU'],
    proteinSource: 'Freshly prepared chicken, duck, lamb, or salmon with botanical herbs and vegetables',
    pros: 'B-Corp certified UK favorite using freshly prepared meat and zero rendered meat meals.',
    notes: 'Widely stocked across UK and European pet stores with both dry and wet lines.',
    canMixWithBarf: true,
    mixGuidelines: 'Wet trays mix safely with kibble; keep raw BARF meals spaced 8 hours from dry kibble.',
  },
  {
    id: 'en_edgard_cooper',
    name: 'Edgard & Cooper',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['GB', 'EU'],
    proteinSource: 'Freshly prepared free-run European chicken, duck, lamb, or Norwegian salmon with fruits and veggies',
    pros: 'B-Corp European brand using 100% fresh meat (no meat meal) and biodegradable packaging.',
    notes: 'Widely available across EU & UK in both dry kibble and high-moisture wet tins.',
    canMixWithBarf: true,
    mixGuidelines: 'Alternate dry morning meals with wet tins or evening fresh/BARF portions.',
  },
  {
    id: 'en_carnilove_brit',
    name: 'Carnilove / Brit Care',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['GB', 'EU'],
    proteinSource: 'Wild-origin meats (reindeer, duck, pheasant, wild boar, salmon) with forest berries and herbs',
    pros: 'Holistic European (Czech) grain-free and potato-free recipes plus Brit Care hypoallergenic lines.',
    notes: 'Strong European favorite for pets with poultry or cereal sensitivities.',
    canMixWithBarf: true,
    mixGuidelines: 'Space raw BARF meals 8 hours apart; pairs nicely with warm unsalted bone broth.',
  },
  {
    id: 'en_stella_chewys',
    name: "Stella & Chewy's (Raw Coated & Dinner Patties)",
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'Grass-fed beef, cage-free poultry, or wild-caught fish coated in freeze-dried raw meat',
    pros: 'High-pressure pasteurized (HPP) raw nutrition convenience with exceptional palatability for picky eaters.',
    notes: 'Leading US bridge between dry kibble and complete raw feeding.',
    canMixWithBarf: true,
    mixGuidelines: 'Rehydrated freeze-dried patties mix seamlessly with fresh or cooked rotation schedules.',
  },
  {
    id: 'en_josera',
    name: 'Josera Pet Food',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['EU'],
    proteinSource: 'Dried poultry, lamb, or salmon protein with rice and prebiotic chicory fiber',
    pros: 'German-engineered, climate-neutral production with strict in-house lab quality control at fair European pricing.',
    notes: 'Dependable everyday and sensitive-digestion formulas across mainland Europe.',
    canMixWithBarf: true,
    mixGuidelines: 'Serve dry in the morning and fresh cooked or BARF meals 8+ hours later.',
  },
  {
    id: 'en_black_hawk',
    name: 'Black Hawk (Australian Holistic)',
    tier: 'natural_premium',
    appliesTo: 'both',
    countries: ['AU'],
    proteinSource: 'Australian-sourced lamb, chicken, kangaroo, or wild-caught fish with emu oil',
    pros: 'Made in regional Australia with local wholefoods, omega-rich oils, and zero artificial colors.',
    notes: 'Leading holistic staple across Australia for both dogs and cats.',
    canMixWithBarf: true,
    mixGuidelines: 'Great for alternating AM kibble with PM fresh Australian kangaroo or chicken BARF.',
  },

  // --- EXCELLENT VALUE (Best Quality / Price) ---
  {
    id: 'en_blue_buffalo',
    name: 'Blue Buffalo (Life Protection & Tastefuls)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'Deboned chicken, lamb, or salmon with brown rice, oatmeal, and LifeSource Bits',
    pros: 'Real meat first, no poultry by-product meals, no corn, wheat, or soy; widely available.',
    notes: 'Cold-formed antioxidant bits help support immune health across all life stages.',
    canMixWithBarf: true,
    mixGuidelines: 'Use in a 50/50 AM/PM split with fresh food or top with warm unsalted bone broth.',
  },
  {
    id: 'en_nutro',
    name: 'Nutro (Wholesome Essentials)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'CA', 'AU'],
    proteinSource: 'Farm-raised chicken, pasture-fed lamb, or salmon with whole brown rice',
    pros: 'Clean non-GMO ingredient philosophy with simple, gentle formulas for everyday digestion.',
    notes: 'Reliable mid-tier option with no chicken by-product meal, corn, wheat, or soy.',
    canMixWithBarf: true,
    mixGuidelines: 'Maintain an 8-hour gap between dry Nutro meals and raw meat portions.',
  },
  {
    id: 'en_diamond_naturals',
    name: 'Diamond Naturals',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'CA', 'AU', 'EU'],
    proteinSource: 'Cage-free chicken, pasture-raised lamb, or wild-caught salmon with superfoods',
    pros: 'Outstanding cost-per-pound value with added species-specific probiotics and omega fatty acids.',
    notes: 'Favorite of multi-pet households seeking clean ingredients without luxury pricing.',
    canMixWithBarf: true,
    mixGuidelines: 'Pairs well with weekend BARF meals or separated evening fresh-cooked portions.',
  },
  {
    id: 'en_iams_proactive',
    name: 'Iams ProActive Health',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Farm-raised chicken or lamb, whole grain sorghum, and beet pulp prebiotic fiber',
    pros: 'Meets WSAVA nutritional guidelines at an accessible everyday supermarket price point.',
    notes: 'Dependable digestibility and hairball/weight-control formulas for cats and dogs.',
    canMixWithBarf: true,
    mixGuidelines: 'Keep raw meals in a separate feeding window; cooked eggs or bone broth can be added directly.',
  },
  {
    id: 'en_purina_one',
    name: 'Purina ONE (SmartBlend / True Instinct)',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Real chicken, beef, or salmon as #1 ingredient with crunchy kibble and tender morsels',
    pros: 'Strong veterinary backing at grocery-store prices with high palatability.',
    notes: 'Smart choice for pet parents upgrading from entry-level supermarket kibble.',
    canMixWithBarf: true,
    mixGuidelines: 'Safe to rotate with fresh cooked or BARF dinners spaced 8-10 hours from kibble.',
  },
  {
    id: 'en_advance_au_eu',
    name: 'Advance Pet Nutrition',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['AU', 'EU'],
    proteinSource: 'Chicken, turkey, or lamb with rice, colostrum, and active immunoglobulins',
    pros: 'Scientifically formulated for Australian and European climates with strong vet endorsement.',
    notes: 'Consistent stool quality and targeted dental and skin formulas.',
    canMixWithBarf: true,
    mixGuidelines: 'Compatible with alternating AM kibble and PM fresh/BARF schedules.',
  },
  {
    id: 'en_harringtons',
    name: 'Harringtons Complete',
    tier: 'excellent_value',
    appliesTo: 'both',
    countries: ['GB'],
    proteinSource: 'Freshly prepared chicken, lamb, or salmon with oats, kelp, and yucca',
    pros: 'Made in Yorkshire with natural ingredients and no artificial colors or flavors at a fair UK price.',
    notes: 'Great everyday value option across UK supermarkets and pet retailers.',
    canMixWithBarf: true,
    mixGuidelines: 'Can be topped with warm bone broth or alternated with evening fresh meals.',
  },

  // --- BUDGET-FRIENDLY (Accessible Everyday) ---
  {
    id: 'en_dog_chow_cat_chow',
    name: 'Purina Dog Chow / Cat Chow',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['US', 'CA'],
    proteinSource: 'Poultry by-product meal, whole grain corn, and soybean meal',
    pros: 'AAFCO-complete nutrition, long safety track record, and budget-friendly big-bag pricing.',
    notes: 'Higher carbohydrate profile; benefits greatly from fresh protein or broth toppers.',
    canMixWithBarf: true,
    mixGuidelines: 'Higher-starch kibble digests in 10-12 hours. Keep raw BARF strictly in a separate meal (AM kibble, PM raw).',
  },
  {
    id: 'en_pedigree_whiskas',
    name: 'Pedigree / Whiskas',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Meat and bone meal, ground whole grains, and animal digest',
    pros: 'Universally available in grocery stores at an entry-level budget.',
    notes: 'Meets baseline maintenance standards; pairing with whole-food toppers boosts amino acid quality.',
    canMixWithBarf: true,
    mixGuidelines: 'Add a fully cooked egg or 2-4 tbsp unsalted bone broth to elevate moisture and protein.',
  },
  {
    id: 'en_friskies_beneful',
    name: 'Purina Friskies / Beneful',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['US', 'CA', 'GB', 'AU', 'EU'],
    proteinSource: 'Poultry and meat by-products, whole grains, and added vitamins/minerals',
    pros: 'Widely accessible; Friskies Classic Pate wet cans offer surprisingly solid low-carb feline value.',
    notes: 'For cats on a tight budget, Friskies Classic Pate wet food is preferred over dry kibble.',
    canMixWithBarf: true,
    mixGuidelines: 'Separate dry kibble from raw meals by 8-10 hours; wet pate rotates easily with fresh meat.',
  },
  {
    id: 'en_optimum_au',
    name: 'Optimum Pet Food',
    tier: 'budget_friendly',
    appliesTo: 'both',
    countries: ['AU'],
    proteinSource: 'Poultry meal, cereal grains, and beet pulp developed with Waltham Centre',
    pros: 'Affordable Australian supermarket option backed by Waltham nutrition science.',
    notes: 'Solid budget staple in Australia; benefits from occasional fresh toppers.',
    canMixWithBarf: true,
    mixGuidelines: 'Serve dry in the morning and fresh or raw food in the evening.',
  },
];

// Default export alias kept for compatibility (ES catalog)
export const COUNTRY_FOOD_CATALOG: PetFoodBrand[] = COUNTRY_FOOD_CATALOG_ES;

export function getCatalogByLang(lang: 'es' | 'en'): PetFoodBrand[] {
  return lang === 'en' ? COUNTRY_FOOD_CATALOG_EN : COUNTRY_FOOD_CATALOG_ES;
}

export interface MixedDietGuide {
  title: string;
  subtitle: string;
  goldenRules: {
    rule: string;
    explanation: string;
    icon: string;
  }[];
  safeMixtures: {
    type: string;
    howTo: string;
    safetyLevel: 'safe' | 'caution' | 'forbidden';
    details: string;
  }[];
}

export const MIXED_DIET_KNOWLEDGE_ES: MixedDietGuide = {
  title: 'Guía de Dieta Mixta: Concentrado / Croquetas + BARF / Natural',
  subtitle: 'Cómo combinar alimentos secos y comida fresca cruda o cocida sin provocar diarreas ni problemas digestivos',
  goldenRules: [
    {
      rule: 'REGLA #1: Separar tomas en horarios diferentes (Mínimo 8 a 10 horas)',
      explanation: 'Las croquetas secas tardan entre 10 y 14 horas en digerirse por su alta cantidad de almidón y fibra vegetal, mientras que la carne cruda (BARF) se digiere en solo 4 a 5 horas por la acidez gástrica (pH 1-2). Si las mezclas juntas en el mismo plato, la carne se queda retenida fermentando con la croqueta, provocando gases, vómitos y diarreas.',
      icon: '⏰',
    },
    {
      rule: 'REGLA #2: Proporción 50/50 o 70/30 (Para ajustar al presupuesto)',
      explanation: 'Si no puedes comprar solo croquetas caras o solo BARF todo el mes: dale el 50% de su ración calculada en croquetas en la mañana, y el 50% de su ración en dieta fresca (carne, vísceras y verduras) en la noche. O croquetas de lunes a viernes y BARF los fines de semana.',
      icon: '⚖️',
    },
    {
      rule: 'REGLA #3: Mezclas Seguras en el MISMO plato',
      explanation: '¿Qué SÍ puedes mezclar directamente en el plato de croquetas sin esperar horas? Caldo de huesos tibio (sin sal, cebolla ni condimentos), huevo entero bien cocido, nunca crudo (1 a 2 veces por semana), kéfir natural sin azúcar, o una cucharada de puré de calabaza/zapallo cocido.',
      icon: '🍲',
    },
    {
      rule: 'REGLA #4: ¿Se pueden mezclar dos marcas de croquetas distintas?',
      explanation: 'SÍ se pueden mezclar dos marcas de croquetas (por ejemplo, una Premium con una Básica para mejorar el sabor y nutrición sin gastar tanto). La clave es que ambas sean de similar densidad o hacer una transición previa para que la flora intestinal se adapte a ambas proteínas.',
      icon: '🔄',
    },
  ],
  safeMixtures: [
    {
      type: 'Croquetas + Caldo de Huesos Natural',
      howTo: 'Añadir 2 a 4 cucharadas de caldo tibio sobre las croquetas al momento de servir.',
      safetyLevel: 'safe',
      details: '100% seguro y muy saludable. Hidrata las croquetas, cuida los riñones y aporta colágeno natural para las articulaciones.',
    },
    {
      type: 'Croquetas + Huevo Bien Cocido',
      howTo: 'Poner un huevo bien cocido, sin sal ni aceite, sobre las croquetas 1 o 2 veces por semana. Nunca crudo: puede tener Salmonella y la clara cruda bloquea la biotina.',
      safetyLevel: 'safe',
      details: 'Aporta la proteína de mayor valor biológico del planeta, biotina y ácidos grasos para un pelaje brillante.',
    },
    {
      type: 'Croquetas (Mañana) + BARF / Carne (Noche)',
      howTo: '50% de la ración diaria en la mañana y 50% de carne fresca cruda o cocida en la noche (8h después).',
      safetyLevel: 'safe',
      details: 'El método ideal recomendado por nutricionistas veterinarios para dueños que quieren dar comida real sin perder la comodidad del concentrado.',
    },
    {
      type: 'Mezclar Marca Top + Marca Económica en el mismo plato',
      howTo: 'Mezclar 50% de concentrado Top (ej. Pro Plan / Nupec) con 50% de concentrado económico (ej. Dog Chow / Ringo / Ganador).',
      safetyLevel: 'safe',
      details: 'Excelente estrategia de ahorro familiar: eleva el porcentaje global de proteína y digestibilidad sin duplicar el presupuesto mensual.',
    },
    {
      type: 'Croquetas Secas + Carne Cruda (BARF) Revueltas en el MISMO Plato',
      howTo: 'Poner mitad croquetas y mitad carne molida cruda juntas en una sola comida.',
      safetyLevel: 'forbidden',
      details: 'NO RECOMENDADO: Tienen tiempos de digestión y pH gástrico radicalmente distintos. Puede causar heces pastosas, vómitos y fermentación bacteriana excesiva.',
    },
  ],
};

export const MIXED_DIET_KNOWLEDGE_EN: MixedDietGuide = {
  title: 'Mixed Feeding Guide: Kibble + Fresh / Raw (BARF)',
  subtitle: 'How to safely combine dry kibble with fresh cooked or raw meals without triggering digestive upset',
  goldenRules: [
    {
      rule: 'RULE #1: Separate Meals by Time (At Least 8 to 10 Hours)',
      explanation: 'Dry kibble takes 10 to 14 hours to digest due to starch and plant fiber, whereas raw meat (BARF) digests in just 4 to 5 hours at a more acidic gastric pH (1-2). Mixing both in the same bowl can slow gastric emptying and cause gas, loose stools, or vomiting in sensitive pets.',
      icon: '⏰',
    },
    {
      rule: 'RULE #2: 50/50 or 70/30 Split (Smart Budget Balance)',
      explanation: 'You do not need an all-or-nothing budget: serve 50% of their calculated daily ration as kibble in the morning and 50% as fresh cooked or raw food in the evening—or feed kibble Monday through Friday and fresh meals on weekends.',
      icon: '⚖️',
    },
    {
      rule: 'RULE #3: Safe Same-Bowl Toppers',
      explanation: 'What CAN you mix directly into kibble without waiting? Warm unsalted bone broth (no onion or garlic), a whole fully cooked egg, never raw (1-2 times per week), plain unsweetened kefir, or a spoonful of plain cooked pumpkin puree.',
      icon: '🍲',
    },
    {
      rule: 'RULE #4: Can You Blend Two Different Kibble Brands?',
      explanation: 'YES—blending a Super Premium kibble with a Budget-Friendly kibble is a smart way to raise overall protein quality and palatability without doubling monthly costs. Introduce the new blend gradually over 7 days so the gut microbiome adapts.',
      icon: '🔄',
    },
  ],
  safeMixtures: [
    {
      type: 'Dry Kibble + Warm Natural Bone Broth',
      howTo: 'Pour 2 to 4 tablespoons of warm, unsalted bone broth over kibble right before serving.',
      safetyLevel: 'safe',
      details: '100% safe and deeply hydrating. Supports kidney health, boosts palatability, and supplies natural joint-supporting collagen.',
    },
    {
      type: 'Dry Kibble + Fully Cooked Egg',
      howTo: 'Top kibble with one fully cooked egg, no salt or oil, 1 to 2 times per week. Never raw: it can carry Salmonella, and raw egg white blocks biotin.',
      safetyLevel: 'safe',
      details: 'Delivers the highest biological-value protein available along with biotin and fatty acids for a glossy coat.',
    },
    {
      type: 'Kibble (Morning) + Fresh / BARF Meal (Evening)',
      howTo: 'Feed 50% of the daily portion as dry kibble in the morning and 50% as fresh cooked or raw meat 8+ hours later.',
      safetyLevel: 'safe',
      details: 'The gold-standard mixed feeding method recommended by veterinary nutritionists to combine fresh nutrition with kibble convenience.',
    },
    {
      type: 'Blending a Top-Tier + Budget Kibble in One Bowl',
      howTo: 'Mix 50% Vet-Backed or Holistic kibble (e.g., Pro Plan / Orijen) with 50% everyday kibble (e.g., Diamond Naturals / Purina ONE).',
      safetyLevel: 'safe',
      details: 'Smart household budget strategy that upgrades amino acid quality and digestibility without breaking the bank.',
    },
    {
      type: 'Dry Kibble + Raw Meat (BARF) Mixed Together in the SAME Bowl',
      howTo: 'Combining half dry kibble and half raw ground meat in a single meal.',
      safetyLevel: 'forbidden',
      details: 'NOT RECOMMENDED: Radically different digestion speeds and stomach pH requirements can cause soft stools, bloating, and excess bacterial fermentation.',
    },
  ],
};

export const MIXED_DIET_KNOWLEDGE: MixedDietGuide = MIXED_DIET_KNOWLEDGE_ES;

export function getMixedDietKnowledge(lang: 'es' | 'en'): MixedDietGuide {
  return lang === 'en' ? MIXED_DIET_KNOWLEDGE_EN : MIXED_DIET_KNOWLEDGE_ES;
}

import { BreedInfo } from '../types';
import { Language } from '../context/LanguageContext';
import { formatWeightRangeString } from '../utils/units';

interface BreedEnOverride {
  name: string;
  predispositions: string[];
  nutritionFocus: string;
  breedTips: string[];
  recommendedFoodTypes?: {
    tier: string;
    why: string;
    brands: string[];
  }[];
}

export const BREEDS_EN: Record<string, BreedEnOverride> = {
  golden_labrador: {
    name: 'Golden Retriever / Labrador Retriever',
    predispositions: [
      'High propensity for overweight due to POMC satiety gene mutation',
      'Hip and elbow dysplasia and early-onset osteoarthritis',
      'Atopic dermatitis and food allergies',
    ],
    nutritionFocus:
      'Controlled calorie density with L-Carnitine to support fat metabolism, plus Glucosamine (≥750 mg/kg) and Chondroitin to protect heavy joints.',
    breedTips: [
      'Always use a slow-feeder bowl: gulping air while devouring food in 30 seconds multiplies the risk of gastric bloat (GDV).',
      'Never leave the food bag within reach; they will overeat to the point of acute gastric dilatation.',
      'Watch treats closely: a single piece of sausage equals an entire burger for their metabolic weight.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Joint & Weight Care)',
        why: 'Controlled calories with glucosamine, chondroitin, and omega-3 EPA/DHA for hip and elbow protection.',
        brands: ['Royal Canin Large', "Hill's Science Diet Large", 'Purina Pro Plan Large', 'Orijen Amazing Grains'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'High-digestibility animal protein with moderate fat to prevent obesity in food-motivated retrievers.',
        brands: ['Blue Buffalo Life Protection', 'Iams ProActive Health Large', 'Nutro Natural Choice'],
      },
    ],
  },
  german_shepherd: {
    name: 'German Shepherd',
    predispositions: [
      'Congenital digestive sensitivity (fast GI transit and recurrent soft stools)',
      'Higher intestinal mucosal permeability',
      'Hip joint and lumbar spine wear',
    ],
    nutritionFocus:
      'Ultra-digestible L.I.P. proteins (≥90%), FOS/MOS prebiotics, and beet pulp fiber to firm up stools and protect the gut lining.',
    breedTips: [
      'Split the daily ration into 2 or 3 meals; German Shepherd stomachs handle one large daily meal poorly.',
      'Add a spoonful of plain cooked pumpkin puree to dry food if you notice occasional loose stools.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Digestive & Hip Support)',
        why: 'Highly digestible L.I.P. proteins, prebiotics (FOS/MOS), and joint support for sensitive GI tracts.',
        brands: ['Royal Canin German Shepherd', 'Purina Pro Plan Sensitive Skin & Stomach', "Hill's Science Diet Large"],
      },
      {
        tier: 'Veterinary Specific',
        why: 'Balanced protein-to-fat ratio with beet pulp fiber for firm stools and steady working energy.',
        brands: ['Diamond Naturals Large Breed', 'Nutro Natural Choice Large', 'Iams Large Breed'],
      },
    ],
  },
  rottweiler: {
    name: 'Rottweiler',
    predispositions: [
      'Extreme joint load on shoulders and knees',
      'Tendency toward heart conditions (aortic stenosis and dilated cardiomyopathy)',
      'Strong appetite with tendency to gain weight with age',
    ],
    nutritionFocus:
      'Enriched with Taurine, L-Carnitine, and EPA/DHA to preserve cardiac muscle and maintain lean muscle mass without excess body fat.',
    breedTips: [
      'Keep your Rottweiler at a lean silhouette with a clearly visible waist when viewed from above.',
      'Avoid high jumps and abrupt high-impact exercise before 18 months of age while growth plates are still closing.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Cardiac & Joint Care)',
        why: 'Enriched with L-carnitine, taurine, and controlled calcium/phosphorus for heavy bone and heart support.',
        brands: ['Royal Canin Rottweiler', 'Purina Pro Plan Sport', "Hill's Science Diet Large"],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Large kibble size to slow gulping and reduce bloat risk while maintaining lean muscle mass.',
        brands: ['Diamond Naturals Large Breed', 'Blue Buffalo Large Breed', 'Taste of the Wild High Prairie'],
      },
    ],
  },
  husky_malamute: {
    name: 'Siberian Husky / Alaskan Malamute',
    predispositions: [
      'Ultra-efficient Nordic metabolism (burns very few calories at rest)',
      'Zinc-responsive dermatosis (hair loss around eyes and nasal scaling)',
      'Seasonal appetite dips or refusal of high-carbohydrate diets',
    ],
    nutritionFocus:
      'High proportion of healthy fats and salmon or lamb proteins, with highly bioavailable chelated zinc and minimal heavy fillers.',
    breedTips: [
      'Do not panic if they eat half their portion some days: huskies naturally self-regulate intake with temperature changes.',
      'Never shave their double coat; salmon-rich nutrition is their natural thermal shield against both cold and heat.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (High-Protein & Coat Zinc)',
        why: 'Bioavailable zinc, omega-3/6 fish oils, and high-quality animal protein for dense double coats and endurance.',
        brands: ['Orijen Six Fish', 'Acana Wild Coast', 'Purina Pro Plan Sport 30/20'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Fish-forward recipes that nourish skin barrier and fuel high aerobic activity.',
        brands: ['Taste of the Wild Pacific Stream', 'Diamond Naturals Skin & Coat', 'Blue Buffalo Wilderness'],
      },
    ],
  },
  great_dane_mastiff: {
    name: 'Great Dane / Mastiff / Saint Bernard (Giant)',
    predispositions: [
      'Extremely rapid skeletal growth in puppies',
      'Highest breed risk for gastric dilatation-volvulus (GDV / bloat)',
      'Shorter lifespan with earlier cardiovascular wear',
    ],
    nutritionFocus:
      'Strict Calcium (0.8%–1.0%) to Phosphorus ratio to prevent hypertrophic osteodystrophy during growth, with giant-sized kibble.',
    breedTips: [
      'Mandatory rest window: no play, running, or walks for 90 minutes before and after meals.',
      'Serve food in 2 or 3 daily meals; never feed the entire daily ration in a single giant bowl.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Giant Breed Formula)',
        why: 'Strict calcium-to-phosphorus control, extra-large kibble to slow eating, and taurine for cardiac health.',
        brands: ['Royal Canin Giant', "Hill's Science Diet Giant", 'Purina Pro Plan Giant Breed'],
      },
      {
        tier: 'Veterinary Specific',
        why: 'Moderate energy density with glucosamine and chondroitin to protect rapid-growing giant joints.',
        brands: ['Diamond Naturals Large Breed', 'Nutro Wholesome Essentials Large', 'Blue Buffalo Large Breed'],
      },
    ],
  },
  pitbull_amstaff: {
    name: 'American Pit Bull Terrier / AmStaff',
    predispositions: [
      'Skin allergies (contact dermatitis and sensitivity to chicken or corn)',
      'Very dense, powerful muscular build',
      'Eye sensitivity or flakiness on muzzle and paws',
    ],
    nutritionFocus:
      'Novel proteins (salmon, duck, venison, or lamb), high zinc concentration, and Omega-3/6 fatty acids to strengthen the skin barrier.',
    breedTips: [
      'If they constantly lick their paws or have a red belly, try eliminating poultry-based formulas and mixed bird meals.',
      'Their dense muscle burns energy quickly; avoid feeding below their MER if they get vigorous daily exercise.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Lean Muscle & Sensitive Skin)',
        why: 'Novel fish or lamb proteins with omega-3s to calm atopic skin allergies and preserve dense muscle.',
        brands: ['Purina Pro Plan Sensitive Skin & Stomach', 'Wellness CORE Ocean', 'Acana Singles'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'High animal protein without artificial dyes or cheap fillers that trigger skin flare-ups.',
        brands: ['Taste of the Wild Pacific Stream', 'Blue Buffalo Basics', 'Diamond Naturals Salmon'],
      },
    ],
  },
  border_collie_australian: {
    name: 'Border Collie / Australian Shepherd',
    predispositions: [
      'Very high metabolic output from constant mental and physical drive',
      'MDR1 gene drug sensitivity',
      'Cruciate ligament and joint wear from jumping and sharp turns',
    ],
    nutritionFocus:
      'High calorie density (≥380 kcal/100g) with 26–30% crude protein and 16–18% fat to sustain stamina without fatigue.',
    breedTips: [
      'Use snuffle mats and puzzle feeders (like KONGs): working to extract kibble calms their hyperactive mind.',
      'If activity drops during winter, reduce the ration by 10% to prevent temporary weight gain.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (High-Performance Fuel)',
        why: 'Sustained-release energy, DHA for cognitive focus, and antioxidants for intense herding agility.',
        brands: ['Purina Pro Plan Sport', 'Orijen Original', 'Royal Canin Medium Active'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Nutrient-dense recipes with balanced fats to maintain lean stamina.',
        brands: ['Taste of the Wild High Prairie', 'Blue Buffalo Wilderness', 'Merrick Backcountry'],
      },
    ],
  },
  beagle: {
    name: 'Beagle',
    predispositions: [
      'Extreme scent drive and voracious appetite leading to severe obesity',
      'Intervertebral disc herniation worsened by excess weight',
      'Recurrent ear infections due to long, closed ear flaps',
    ],
    nutritionFocus:
      'Natural satiating fibers (oats, beet pulp) that keep the stomach full with fewer calories per serving.',
    breedTips: [
      'A Beagle will weigh whatever you let them weigh: measure every meal precisely on a kitchen scale, never by eye.',
      'Keep trash cans completely inaccessible; their powerful nose will drive them to swallow plastic or bones to reach scraps.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Satiety & Weight Control)',
        why: 'Higher dietary fiber and L-carnitine to keep insatiable scent hounds full without weight gain.',
        brands: ['Royal Canin Beagle', "Hill's Science Diet Perfect Weight", 'Purina Pro Plan Weight Management'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Moderate-calorie medium kibble designed to support healthy weight and ear/skin health.',
        brands: ['Blue Buffalo Healthy Weight', 'Nutro Weight Management', 'Iams Healthy Weight'],
      },
    ],
  },
  cocker_spaniel: {
    name: 'Cocker Spaniel (English / American)',
    predispositions: [
      'Chronic ear infections (otitis) triggered by underlying food allergies',
      'Keratoconjunctivitis sicca (dry eye)',
      'Seborrhea and skin odor when fed oxidized fats',
    ],
    nutritionFocus:
      'EPA, DHA, and Biotin to regulate skin sebum production and help prevent inflammation in heavy pendulous ears.',
    breedTips: [
      'Use a narrow, tall spaniel bowl to keep their long ears out of wet food and water.',
      'Check ears weekly: if they smell yeasty or look dark, review their diet right away.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Skin, Ear & Weight Care)',
        why: 'EPA/DHA omega-3s and borage oil to support ear canal skin barrier plus controlled fat levels.',
        brands: ['Royal Canin Cocker Spaniel', "Hill's Science Diet Sensitive Stomach & Skin", 'Purina Pro Plan Salmon'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Gentle fish or lamb protein formulas with fiber to prevent overweight and ear inflammation.',
        brands: ['Blue Buffalo Basics Salmon', 'Wellness Complete Health', 'Nutro Limited Ingredient'],
      },
    ],
  },
  schnauzer: {
    name: 'Schnauzer (Miniature & Standard)',
    predispositions: [
      'Hereditary hyperlipidemia (genetic difficulty clearing blood triglycerides)',
      'High veterinary risk of acute, life-threatening pancreatitis after fatty meals',
      'Calcium oxalate urinary stone formation',
    ],
    nutritionFocus:
      'STRICTLY low-fat diet (≤10–12% fat on a dry matter basis) paired with generous daily hydration.',
    breedTips: [
      'VITAL RULE: Never feed fatty table scraps, fried chicken skin, cheese, or bacon; in a Schnauzer, a single fatty bite can trigger acute pancreatitis requiring hospitalization.',
      'Wipe their beard with a damp cloth after meals to prevent bacterial and yeast buildup.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Veterinary Specific (Low-Fat Pancreas & Urinary Care)',
        why: 'Strictly moderate fat (<12-14%) to prevent hyperlipidemia and pancreatitis, plus urinary mineral balance.',
        brands: ['Royal Canin Miniature Schnauzer', "Hill's Prescription Diet i/d Low Fat", 'Purina Pro Plan Weight Management'],
      },
      {
        tier: 'Super Premium',
        why: 'Low-fat, easily digestible small-bite formulas with balanced minerals for stone prevention.',
        brands: ['Blue Buffalo Healthy Weight Small', 'Wellness CORE Reduced Fat', 'Natural Balance Fat Dogs'],
      },
    ],
  },
  french_bulldog_pug: {
    name: 'French Bulldog / Pug / English Bulldog',
    predispositions: [
      'Brachycephalic airway syndrome (elongated soft palate and narrow nostrils)',
      'Excessive foul flatulence from swallowing air (aerophagia) while eating',
      'Skin-fold dermatitis (intertrigo) on facial wrinkles and tail pocket',
    ],
    nutritionFocus:
      'Ergonomic curved or crescent-shaped kibble for easy lip pickup, low-fermentation L.I.P. proteins, and strict carbohydrate control.',
    breedTips: [
      'Keep weight at the leaner end of the healthy range: just 2 lb of extra weight in a bulldog can cut breathing capacity by up to 25%.',
      'Always dry facial folds with clean gauze after mealtime.',
      'Use flat, slightly elevated bowls so they do not strain their neck while eating.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Veterinary Specific (Brachycephalic & Low-Gas)',
        why: 'Curved kibble shape for easy pickup, ultra-digestible proteins to cut flatulence, and skin-fold omega-3s.',
        brands: ['Royal Canin French Bulldog / Pug', 'Purina Pro Plan Sensitive Skin Small', "Hill's Science Diet Sensitive"],
      },
      {
        tier: 'Super Premium',
        why: 'Limited-ingredient salmon or lamb recipes to minimize food allergies and digestive gas.',
        brands: ['Blue Buffalo Basics Small Breed', 'Wellness Simple Limited Ingredient', 'Natural Balance L.I.D.'],
      },
    ],
  },
  poodle_caniche: {
    name: 'Poodle (Toy / Miniature / Standard)',
    predispositions: [
      'Accelerated dental tartar buildup and early periodontal disease',
      'Premature tooth loss and tooth-root infections',
      'Age-related cataracts and retinal degeneration',
    ],
    nutritionFocus:
      'Salivary calcium chelators (sodium tripolyphosphate) to slow plaque calcification, plus lutein and zeaxanthin for eye health.',
    breedTips: [
      'Brush their teeth at least 3 times a week; dental-focused nutrition helps delay veterinary cleanings under anesthesia.',
      'Offer chilled carrot sticks or safe dental chews as natural plaque-scraping treats.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Coat & Dental Care)',
        why: 'Borage oil, omega-3s, and sulfur amino acids for curly coat health plus tartar-reducing kibble.',
        brands: ['Royal Canin Poodle', "Hill's Science Diet Small & Mini", 'Purina Pro Plan Small Breed'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Highly palatable, nutrient-dense small bites tailored to fast metabolisms.',
        brands: ['Wellness Complete Health Small', 'Blue Buffalo Life Protection Small', 'Merrick Lil’ Plates'],
      },
    ],
  },
  chihuahua_yorkie: {
    name: 'Chihuahua / Yorkshire Terrier',
    predispositions: [
      'Sudden hypoglycemia (dangerous blood sugar drops in toy puppies)',
      'Tracheal collapse when excited or eating too fast',
      'Extremely picky appetite (frequent refusal of plain dry kibble)',
    ],
    nutritionFocus:
      'Concentrated energy density for tiny stomachs with fast metabolisms, natural palatability, and micro-sized kibble.',
    breedTips: [
      'Never let toy puppies go more than 8–10 hours without eating to prevent hypoglycemic crises.',
      'Use a chest harness instead of a neck collar to avoid pressing on their fragile trachea.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Micro-Kibble & Hypoglycemia Prevention)',
        why: 'Extra-small, high-palatability kibble with steady energy density and calcium chelators for dental health.',
        brands: ['Royal Canin X-Small / Chihuahua', "Hill's Science Diet Small & Mini", 'Purina Pro Plan Toy Breed'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Tiny kibble size with omega-6/3 for silky coat and picky-eater appeal.',
        brands: ['Merrick Lil’ Plates', 'Wellness Small Breed', 'Blue Buffalo Small Breed'],
      },
    ],
  },
  pomeranian_small: {
    name: 'Toy Pomeranian (Teacup / Dwarf Spitz)',
    predispositions: [
      'Tracheal collapse (goose-honk cough when excited or gulping food)',
      'Congenital patellar luxation in hind knees (grades I–IV)',
      'Alopecia X (Black Skin Disease) linked to follicular hormone imbalance',
      'Accelerated dental tartar buildup and early tooth loss',
    ],
    nutritionFocus:
      'Highly digestible mini kibble (≤6 mm) with biotin, Omega-3 (EPA/DHA), and organic sulfur for the dense double coat, plus sodium tripolyphosphate for tartar control.',
    breedTips: [
      'Never use a traditional neck collar; even a light tug can damage delicate tracheal rings. Always use an H- or Y-style chest harness.',
      'Brush their double coat 3–4 times weekly. Never shave down to the skin, as coat regrowth may stall (post-clipping alopecia).',
      'For Toy Pomeranian puppies, divide food into 3–4 daily meals to prevent sudden blood sugar drops (hypoglycemia).',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Micro-Kibble & Coat Care)',
        why: 'High-density micro-kibble for rapid toy metabolism, omega-3/6 for double coat, and joint/patella support.',
        brands: ['Royal Canin Pomeranian', "Hill's Science Diet Small & Mini", 'Purina Pro Plan Toy Breed'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Small, gentle bites with biotin and zinc to keep dense undercoats healthy.',
        brands: ['Merrick Lil’ Plates', 'Wellness Complete Health Toy', 'Blue Buffalo Small Breed'],
      },
    ],
  },
  pomeranian_medium: {
    name: 'Medium Pomeranian (Small German Spitz / Kleinspitz)',
    predispositions: [
      'Tendency toward overweight that worsens patellar luxation',
      'Dense coat with heavy undercoat prone to matting',
      'Eye sensitivity and tear staining from hair near the inner eye corner',
    ],
    nutritionFocus:
      'Moderate calorie density for an athletic weight, preventive glucosamine for knee joints, and zinc with fish oil for skin health.',
    breedTips: [
      'Active and clever breed: pair daily meals with walks and scent games to prevent boredom and excessive barking.',
      'Watch treats closely: for a 9–11 lb dog, just two commercial biscuits can equal a quarter of their daily calorie needs.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Small Breed Coat & Dental)',
        why: 'Balanced energy, omega fatty acids for lush coat, and kibble texture that limits plaque buildup.',
        brands: ['Royal Canin Small Adult', 'Purina Pro Plan Small Breed', "Hill's Science Diet Small Bites"],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Digestible poultry or salmon formulas with prebiotic fiber.',
        brands: ['Wellness Complete Health Small', 'Blue Buffalo Life Protection Small', 'Nutro Small Bites'],
      },
    ],
  },
  pomeranian_large: {
    name: 'Large Pomeranian (Medium German Spitz / Mittelspitz)',
    predispositions: [
      'Hearty appetite and tendency toward obesity in mature years',
      'Joint sensitivity and cruciate ligament wear',
      'Heat stress in warm climates due to dense polar-style double coat',
    ],
    nutritionFocus:
      'Highly digestible lean protein (≥26%), satiating prebiotic fiber (FOS and beet pulp), and joint-supporting nutrients for heavier bone structure.',
    breedTips: [
      'On hot days, always provide fresh water and shade; their double coat insulates against cold but can cause overheating during sunny exercise.',
      'Regularly brush out loose undercoat during shedding seasons to keep skin aerated and prevent hot spots.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Active Medium & Coat)',
        why: 'High-quality animal protein, EPA/DHA, and joint-supporting nutrients for energetic spitz breeds.',
        brands: ['Royal Canin Medium Adult', 'Purina Pro Plan Shredded Blend', "Hill's Science Diet Adult"],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Balanced daily kibble with omega-rich oils and zero artificial fillers.',
        brands: ['Blue Buffalo Life Protection', 'Taste of the Wild', 'Nutro Natural Choice'],
      },
    ],
  },
  dachshund_teckel: {
    name: 'Dachshund (Standard / Miniature)',
    predispositions: [
      'Intervertebral Disc Disease (IVDD) due to elongated spine',
      'Severe lumbar strain from even minor weight gain',
      'Strong appetite and persistence when begging for human snacks',
    ],
    nutritionFocus:
      'Balanced calcium and phosphorus with chondroitin sulfate to support spinal discs, combined with strictly moderate calorie density.',
    breedTips: [
      'Every extra ounce of body weight acts like a destructive lever on a Dachshund’s lower spine.',
      'Use ramps for sofas and beds: jumping down from furniture is the #1 trigger of spinal paralysis in this breed.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Spine, Joint & Weight Care)',
        why: 'Strict calorie control plus glucosamine and chondroitin to protect intervertebral discs (IVDD prevention).',
        brands: ['Royal Canin Dachshund', "Hill's Science Diet Perfect Weight Small", 'Purina Pro Plan Small Weight'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Lean protein with moderate fat to keep an elongated back free of excess strain.',
        brands: ['Blue Buffalo Healthy Weight Small', 'Wellness CORE Small Breed', 'Nutro Small Bites'],
      },
    ],
  },
  shih_tzu_maltese: {
    name: 'Shih Tzu / Maltese',
    predispositions: [
      'Chronic tearing with reddish-brown oxidized tear stains (epiphora)',
      'Sensitivity to artificial dyes and synthetic preservatives in kibble',
      'Long silky coat prone to tangles and follicular dryness',
    ],
    nutritionFocus:
      '100% free of artificial dyes, rich in zinc, biotin, linoleic acid, and borage oil to support long silky hair.',
    breedTips: [
      'If you notice brown or rust-colored staining around the eyes or mouth, check the food label for excess iron or artificial dyes.',
      'Use a drip-style water bottle or clean beard bowl to keep facial hair dry and stain-free.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Tear-Stain & Silky Coat)',
        why: 'Clean, dye-free proteins with omega-3/6 and biotin to nourish long coats and minimize tear staining.',
        brands: ['Royal Canin Shih Tzu', "Hill's Science Diet Small & Mini", 'Purina Pro Plan Sensitive Small'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Gentle limited-ingredient small bites for delicate stomachs and picky appetites.',
        brands: ['Wellness Simple Small Breed', 'Merrick Lil’ Plates', 'Blue Buffalo Basics Small'],
      },
    ],
  },
  dog_mixed_small: {
    name: 'Mixed Breed Small (< 22 lb)',
    predispositions: [
      'Fast metabolism with small stomach capacity',
      'Propensity for tartar accumulation on molars',
      'Excellent longevity (often 14–17 years when kept at an ideal weight)',
    ],
    nutritionFocus:
      'Small-bite kibble for easy chewing, moderate energy density, and dental tartar-chelating agents.',
    breedTips: [
      'Weigh portions accurately: in an 11 lb dog, just 0.7 oz of extra food a day equals a human eating two extra desserts daily.',
      'Provide safe dental chews or chew toys to keep gums clean and healthy.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Small Breed Balance)',
        why: 'Calorie-dense small kibble tailored to faster small-dog metabolisms and dental care.',
        brands: ['Purina Pro Plan Small Breed', "Hill's Science Diet Small Bites", 'Royal Canin Small Adult'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Complete AAFCO-balanced nutrition with real meat as the first ingredient.',
        brands: ['Iams Minichunks', 'Blue Buffalo Small Breed', 'Diamond Naturals Small Breed'],
      },
    ],
  },
  dog_mixed_standard: {
    name: 'Mixed Breed Medium (22 - 55 lb)',
    predispositions: [
      'Genetic hybrid vigor (lower incidence of inherited breed anomalies)',
      'Primary risk stems from sedentary lifestyle and excess table treats',
      'Morphological variability depending on ancestral mix',
    ],
    nutritionFocus:
      'Complete maintenance diet with real meat as the #1 ingredient, balanced digestive fiber, and a steady protein-to-fat ratio (24/14).',
    breedTips: [
      'Follow their actual weight and activity level in the calculator: a mixed-breed dog kept at an ideal weight lives up to 4 years longer than an overweight one.',
      'Set consistent mealtimes: predictable routines reduce anxiety and destructive scavenging at home.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Complete Daily Balance)',
        why: 'Balanced animal protein, prebiotics, and omega fatty acids for steady vitality and immunity.',
        brands: ['Purina Pro Plan Adult', "Hill's Science Diet Adult", 'Royal Canin Medium Adult'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Reliable AAFCO-complete recipes with high digestibility and great value.',
        brands: ['Blue Buffalo Life Protection', 'Diamond Naturals Adult', 'Iams ProActive Health'],
      },
    ],
  },
  dog_mixed_large: {
    name: 'Mixed Breed Large (> 55 lb)',
    predispositions: [
      'Greater wear on hips and knees due to heavier body mass',
      'Risk of gastric bloat if gulping food fast or running right after meals',
      'Need for lean muscle-supporting protein without visceral fat buildup',
    ],
    nutritionFocus:
      'Formulas with Glucosamine, Chondroitin, EPA/DHA, and large kibble that encourages slower chewing.',
    breedTips: [
      'Use a slow-feeder bowl and avoid vigorous exercise for one hour before and one hour after meals.',
      'Divide daily food into two meals (morning and evening) to lighten the gastric load.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Large Breed Joint Care)',
        why: 'Controlled calcium/phosphorus, glucosamine, and large kibble for joint and digestive health.',
        brands: ['Purina Pro Plan Large Breed', "Hill's Science Diet Large Breed", 'Royal Canin Large Adult'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Hearty large-breed formulas supporting lean muscle without excess calories.',
        brands: ['Diamond Naturals Large Breed', 'Blue Buffalo Large Breed', 'Iams Large Breed'],
      },
    ],
  },
  cat_european_mixed: {
    name: 'Domestic Shorthair / Mixed Breed Cat',
    predispositions: [
      'Very high obesity risk after spaying/neutering (+200% weight-gain tendency)',
      'Feline Lower Urinary Tract Disease (FLUTD) and struvite crystals from low instinctive thirst',
      'Trichobezoars (hairballs accumulating in the stomach)',
    ],
    nutritionFocus:
      'Strictly controlled urinary pH (6.2–6.5), balanced magnesium and phosphorus, satiating fiber, and essential Taurine (≥1500 mg/kg).',
    breedTips: [
      'GOLDEN FELINE RULE: Cats evolved in the desert and have a low thirst drive. Offer 1 wet food pouch or can daily to give their kidneys vital moisture.',
      'Use a filtered electric water fountain: running water encourages cats to drink up to 3x more.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Veterinary Specific (Urinary & Indoor Care)',
        why: 'High animal protein, essential taurine, and controlled minerals (magnesium/phosphorus) for urinary tract health.',
        brands: ['Royal Canin Indoor / Urinary', "Hill's Science Diet Indoor", 'Purina Pro Plan LiveClear / Indoor'],
      },
      {
        tier: 'Super Premium',
        why: 'Complete feline nutrition with added taurine and hairball-control fiber.',
        brands: ['Iams ProActive Health Indoor', 'Blue Buffalo Indoor Health', 'Wellness Complete Health Cat'],
      },
    ],
  },
  cat_persian_longhair: {
    name: 'Persian / Angora / Longhair Cat',
    predispositions: [
      'Severe hairballs capable of causing intestinal blockage',
      'Polycystic Kidney Disease (PKD)',
      'Brachycephalic jaw structure that makes picking up standard kibble difficult',
    ],
    nutritionFocus:
      'Natural insoluble fibers (psyllium husk) that sweep swallowed hair through the stool, plus almond-shaped kibble for easy pickup.',
    breedTips: [
      'Brushing for 5 minutes daily removes up to 70% of loose hair before your cat swallows it while grooming.',
      'Offer feline hairball malt paste twice a week as a natural lubricating treat.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Hairball & Almond Kibble)',
        why: 'Psyllium fiber for hairball elimination, omega-3/6 for plush coats, and flat-face friendly kibble.',
        brands: ['Royal Canin Persian', "Hill's Science Diet Hairball Control", 'Purina Pro Plan Hairball'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Natural fiber blends with skin-nourishing fish oil for heavy shedders.',
        brands: ['Blue Buffalo Hairball Control', 'Wellness CORE Indoor', 'Iams Hairball Care'],
      },
    ],
  },
  cat_siamese: {
    name: 'Siamese / Oriental Shorthair',
    predispositions: [
      'Active metabolism with a sleek, athletic build',
      'GI sensitivity with regurgitation from eating too fast',
      'Feline bronchial asthma and olfactory sensitivity',
    ],
    nutritionFocus:
      'Tubular-shaped kibble that encourages chewing before swallowing, highly digestible 38% crude protein, and moderate fat.',
    breedTips: [
      'Siamese cats are intellectually curious: use puzzle feeders so they can "hunt" their kibble piece by piece.',
      'Avoid abrupt food switches; they are very sensitive to digestive stress.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Lean Muscle & Sensitive GI)',
        why: 'High protein (36%+) with L-carnitine and prebiotics to sustain a sleek, athletic build.',
        brands: ['Royal Canin Siamese', 'Purina Pro Plan High Protein', 'Orijen Cat & Kitten'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'High-meat, low-carb recipes with taurine and omega-3s.',
        brands: ['Wellness CORE Grain-Free', 'Blue Buffalo Wilderness Cat', 'Acana Meadowland'],
      },
    ],
  },
  cat_maine_coon: {
    name: 'Maine Coon / Norwegian Forest Cat (Giant)',
    predispositions: [
      'Feline Hypertrophic Cardiomyopathy (HCM)',
      'Hip dysplasia (rare in cats, driven by large frame and heavy bone mass)',
      'Extended growth period (full maturity takes 3–4 years)',
    ],
    nutritionFocus:
      'Extra-large ("King Size") kibble suited to strong jaws, enriched with L-Carnitine, Glucosamine, and heart-protective Taurine.',
    breedTips: [
      'A Maine Coon should not rely on tiny standard cat kibble alone, as they tend to swallow it whole without chewing.',
      'Provide tall vertical scratching posts (at least 3 ft high) so they can fully stretch their spine and strengthen hips.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Giant Feline Cardiac & Joint)',
        why: 'Extra-large kibble to encourage chewing, elevated taurine/EPA/DHA for HCM heart support, and joint care.',
        brands: ['Royal Canin Maine Coon', 'Orijen Original Cat', 'Purina Pro Plan True Nature'],
      },
      {
        tier: 'Veterinary Specific',
        why: 'High-protein, nutrient-dense diets supporting large frames and dense coats.',
        brands: ['Wellness CORE Original', 'Acana First Feast', 'Blue Buffalo Wilderness'],
      },
    ],
  },
  cat_bengal: {
    name: 'Bengal Cat',
    predispositions: [
      'Hybrid ancestry (descended from the Asian Leopard Cat)',
      'Severe intolerance to grains, corn, and soy (chronic enteritis)',
      'Lean muscular frame with extraordinarily high daily energy output',
    ],
    nutritionFocus:
      'Ultra-meaty grain-free recipes (at least 40% animal protein) and Omega-rich fats to enhance their signature glossy "glitter" coat.',
    breedTips: [
      'Bengals love water: use wide, heavy ceramic bowls since they often dip paws or play before drinking.',
      'Provide high-speed interactive toys to burn adrenaline so they do not seek food out of boredom.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (Ultra-High Protein & Digestive)',
        why: '40%+ bioavailable animal protein and prebiotics to fuel high athleticism and sensitive Bengal digestion.',
        brands: ['Royal Canin Bengal', 'Orijen Regional Red', 'Acana Grasslands'],
      },
      {
        tier: 'Value & Daily Balance',
        why: 'Meat-first, low-starch formulas that mirror high feline carnivorous needs.',
        brands: ['Tiki Cat Born Carnivore', 'Wellness CORE', 'Instinct Original High Protein'],
      },
    ],
  },
  cat_sphynx: {
    name: 'Sphynx (Hairless Cat)',
    predispositions: [
      'Continuous body-heat loss due to lack of insulating fur',
      'Ultra-fast basal metabolism to maintain 101.3°F (38.5°C) body temperature',
      'Exposed oily skin with active sebum secretion',
    ],
    nutritionFocus:
      'Very high calorie and protein density (elevated digestible fats) to compensate for constant thermoregulation.',
    breedTips: [
      'A Sphynx typically requires around 20% more calories than a furred cat of the exact same weight.',
      'Their skin produces protective oils: wipe gently with hypoallergenic pet wipes and serve meals at room temperature.',
    ],
    recommendedFoodTypes: [
      {
        tier: 'Super Premium (High-Calorie & Skin Barrier)',
        why: 'Higher fat and calorie density to maintain body temperature, plus omega-3/6 and taurine for heart and skin.',
        brands: ['Royal Canin Sphynx', 'Orijen Cat & Kitten', 'Purina Pro Plan High Protein'],
      },
      {
        tier: 'Veterinary Specific',
        why: 'Energy-rich, easily digestible animal-protein formulas for elevated metabolic rate.',
        brands: ['Wellness CORE Kitten/Adult', 'Instinct Original', 'Blue Buffalo Wilderness'],
      },
    ],
  },
};

export function getLocalizedSizeCategory(
  sizeCategory: BreedInfo['sizeCategory'],
  lang: Language
): string {
  if (lang === 'es') return sizeCategory;
  switch (sizeCategory) {
    case 'pequeño':
      return 'Small';
    case 'mediano':
      return 'Medium';
    case 'grande':
      return 'Large';
    case 'gigante':
      return 'Giant';
    case 'felino':
      return 'Feline';
    default:
      return sizeCategory;
  }
}

export function getLocalizedFoodTier(
  tier: string,
  breedId: string,
  tierIndex: number,
  lang: Language
): string {
  if (lang === 'es') return tier;
  const customTier = BREEDS_EN[breedId]?.recommendedFoodTypes?.[tierIndex]?.tier;
  if (customTier) return customTier;
  if (tier.includes('Súper Premium')) return 'Super Premium';
  if (tier.includes('Veterinario')) return 'Veterinary Specific';
  return 'Value & Daily Balance';
}

export function getLocalizedBreed(breed: BreedInfo | undefined, lang: Language): BreedInfo | undefined {
  if (!breed) return undefined;
  if (lang === 'es') return breed;
  const ov = BREEDS_EN[breed.id];
  return {
    ...breed,
    name: ov?.name || breed.name,
    typicalWeight: formatWeightRangeString(breed.typicalWeight, 'en'),
    predispositions: ov?.predispositions || breed.predispositions,
    nutritionFocus: ov?.nutritionFocus || breed.nutritionFocus,
    breedTips: ov?.breedTips || breed.breedTips,
    recommendedFoodTypes: ov?.recommendedFoodTypes
      ? ov.recommendedFoodTypes.map((item, idx) => ({
          tier:
            breed.recommendedFoodTypes[idx]?.tier ??
            (item.tier.includes('Super Premium') ? 'Súper Premium' : 'Económico de Buena Calidad'),
          why: item.why,
          brands: item.brands,
        }))
      : breed.recommendedFoodTypes,
  };
}

export function getLocalizedBreedName(
  breedId: string | undefined,
  breeds: BreedInfo[],
  lang: Language,
  fallbackType: 'dog' | 'cat' = 'dog'
): string {
  const found = breeds.find((b) => b.id === breedId);
  if (!found) {
    if (lang === 'en') return fallbackType === 'dog' ? 'Dog' : 'Cat';
    return fallbackType === 'dog' ? 'Perro' : 'Gato';
  }
  if (lang === 'en') {
    return BREEDS_EN[found.id]?.name || found.name;
  }
  return found.name;
}

import { DetailedGuide } from '../data/tipsGuidesData';
import { HealthGuide } from '../types';

export const DETAILED_CARE_GUIDES_EN: DetailedGuide[] = [
  {
    id: 'dental-care',
    category: 'dental',
    title: 'Dental Care & Tartar Prevention',
    subtitle: 'Protect gums, prevent premature tooth loss, and eliminate bad breath',
    badge: 'Oral Hygiene',
    badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
    frequency: '2 to 3 times per week',
    speciesTarget: 'both',
    dogSpecific: {
      frequency: '2 to 4 times per week (minimum twice weekly)',
      products: [
        'Enzymatic dog toothpaste (poultry or beef flavored)',
        'Soft dual-headed pet toothbrush or silicone finger brush',
        'Natural rubber dental chews or natural deer antlers',
        'Water additive with Ascophyllum nodosum kelp (softens tartar)'
      ],
      steps: [
        {
          title: '1. Gradual acclimation',
          desc: 'Let your dog lick a small dab of enzymatic toothpaste off your finger for 3 days so they associate it with a treat.'
        },
        {
          title: '2. Outer-surface brushing technique',
          desc: 'Lift the upper lip and brush in small circles along the canines and back molars at a 45-degree angle to the gumline. You do not need to pry the jaw open.'
        },
        {
          title: '3. No-rinse enzymatic action',
          desc: 'Veterinary toothpastes require no rinsing, and their active enzymes continue breaking down plaque bacteria after brushing.'
        }
      ],
      donts: [
        'NEVER use human toothpaste: it contains fluoride and xylitol, which are highly toxic and potentially fatal to dogs.',
        'Never give cooked bones: they splinter and can fracture teeth or perforate the stomach.',
        'Do not ignore persistent bad breath (halitosis): it signals advanced oral infection or kidney/liver disease.'
      ]
    },
    catSpecific: {
      frequency: '2 to 3 times per week',
      products: [
        'Soft microfiber finger brush or dampened sterile gauze',
        'Feline enzymatic oral gel flavored with malt or fish',
        'Veterinary 0.12% oral chlorhexidine solution',
        'Crunchy dental treats carrying the VOHC (Veterinary Oral Health Council) seal'
      ],
      steps: [
        {
          title: '1. Finger-brush or gauze massage',
          desc: 'Place a drop of enzymatic gel on gauze or a finger brush and gently rub the outer surfaces of the upper canines and premolars.'
        },
        {
          title: '2. Brushless direct application',
          desc: 'If your cat refuses brushing, dab a drop of oral gel onto their lips; as they lick it off, it spreads across the teeth.'
        },
        {
          title: '3. Regular gum inspection',
          desc: 'Watch for reddened gums or drooling—over 70% of cats older than 3 years develop Feline Odontoclastic Resorptive Lesions (FORL).'
        }
      ],
      donts: [
        'Do not force brushing if your cat becomes highly stressed; switch to passive oral gels.',
        'Never use human oral products containing menthol or alcohol, as they cause chemical burns in the mouth.',
        'Do not ignore if your cat chews on only one side or drops food: it is a clear sign of acute dental pain.'
      ]
    },
    keyTakeaways: [
      {
        title: 'Pet toothpaste is safe to swallow',
        desc: 'Veterinary toothpastes do not foam and are specially formulated to be digested safely.'
      },
      {
        title: 'Risks of untreated tartar',
        desc: 'Oral bacteria enter the bloodstream and can damage the heart (endocarditis) and kidneys.'
      },
      {
        title: 'In-clinic ultrasonic scaling',
        desc: 'Once tartar hardens into brown calculus, brushing alone cannot remove it—a professional veterinary dental cleaning is required.'
      }
    ],
    warningNote: 'If you notice bleeding gums when touched, loose teeth, or pus around the gumline, schedule a veterinary dental exam immediately.'
  },
  {
    id: 'bathing-hygiene',
    category: 'bathing',
    title: 'Bathing Frequency & Safe Grooming Products',
    subtitle: 'Learn how often to bathe, which shampoo to choose, and how to protect the skin barrier',
    badge: 'Hygiene & Bathing',
    badgeColor: 'bg-blue-50 text-blue-800 border-blue-200',
    frequency: 'Dogs: Every 3–6 weeks | Cats: Waterless or emergencies only',
    speciesTarget: 'both',
    dogSpecific: {
      frequency: 'Every 3 to 6 weeks (depending on activity level and coat type)',
      products: [
        'pH-balanced canine shampoo (pH 6.5 to 7.5)',
        'Colloidal oatmeal or aloe vera shampoo for sensitive skin',
        'Detangling conditioner for long or silky coats',
        'Absorbent microfiber towels and a warm/cool-air dryer'
      ],
      steps: [
        {
          title: '1. Pre-bath dry brushing',
          desc: 'Remove tangles and loose debris before wetting the coat—water tightens mats and makes them much harder to comb out.'
        },
        {
          title: '2. Lukewarm water and ear protection',
          desc: 'Use lukewarm water (97–99°F). Place cotton balls gently inside the ear openings to prevent water from entering the ear canal and causing infections.'
        },
        {
          title: '3. Lather and double rinse',
          desc: 'Massage shampoo from neck to tail. Rinse thoroughly with clean water until zero soap residue remains.'
        },
        {
          title: '4. Thorough drying is mandatory',
          desc: 'Towel dry and blow-dry on a medium/cool setting. Trapped moisture near the skin causes fungal growth and "hot spots" (moist dermatitis).'
        }
      ],
      donts: [
        'NEVER use human shampoo or dish soap: human skin is acidic (pH 5.5) and strips a dog’s lipid barrier, triggering dandruff and itching.',
        'Do not bathe weekly with regular shampoo: overwashing dries the skin and worsens odor.',
        'Do not use high heat on a blow-dryer or aim airflow directly at the eyes and nose.'
      ]
    },
    catSpecific: {
      frequency: 'Usually do NOT need water baths (cats groom themselves 3–4 hours daily)',
      products: [
        'No-rinse waterless foaming shampoo formulated for cats',
        'Fragrance-free, alcohol-free pet grooming wipes',
        'Extra-gentle hypoallergenic feline shampoo (only for severe soiling)',
        'Damp grooming massage glove'
      ],
      steps: [
        {
          title: '1. When a bath is truly necessary',
          desc: 'Only bathe a cat with water if they get into toxic/sticky substances or mud, if they are senior with arthritis and cannot groom, or for hairless breeds like Sphynx (every 2–4 weeks).'
        },
        {
          title: '2. Waterless grooming preferred',
          desc: 'Work waterless foam into the coat against the grain, wipe with a soft towel, and brush through. Zero stress and thorough cleanliness.'
        },
        {
          title: '3. If a water bath is unavoidable',
          desc: 'Use a shallow basin with 2–4 inches of lukewarm water, place a towel on the bottom for traction, and pour gently with a pitcher instead of a noisy sprayer.'
        }
      ],
      donts: [
        'NEVER use products with essential oils (tea tree, eucalyptus, lavender, citrus): they are lethal to the feline liver.',
        'Never submerge your cat’s head or allow water into their ears.',
        'Never force a panicked cat into water; switch to unscented wipes and waterless foam.'
      ]
    },
    keyTakeaways: [
      {
        title: 'Pet skin pH is different',
        desc: 'Dogs and cats have a skin pH between 6.5 and 7.5. Human shampoo (pH 5.5) dehydrates and irritates their skin.'
      },
      {
        title: 'Dry ears prevent infections',
        desc: 'The leading cause of post-bath otitis is water trapped inside the L-shaped ear canal.'
      },
      {
        title: 'Sphynx (hairless) cats',
        desc: 'Require regular baths every 15 to 30 days because natural skin oils accumulate without fur to absorb them.'
      }
    ],
    warningNote: 'After bathing, make sure skin folds (Bulldog muzzles, armpits, and groin) are completely dry to prevent yeast and fungal infections.'
  },
  {
    id: 'coat-care',
    category: 'coat',
    title: 'Coat Care, Brushing & Natural Shine',
    subtitle: 'Protocols to prevent mats, feline hairballs, and the secret of Omega-3 fatty acids',
    badge: 'Coat & Grooming',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
    frequency: 'Brushing: 2 to 7 times per week depending on coat',
    speciesTarget: 'both',
    dogSpecific: {
      frequency: 'Short coat: 1–2x/week | Long or double coat: 3–5x/week or daily during shedding',
      products: [
        'Rubber bristle grooming glove (for short coats like Dalmatian, Boxer, Chihuahua)',
        'Soft slicker brush and undercoat deshedding rake (for Husky, Golden, German Shepherd)',
        '100% pure wild salmon oil (rich in EPA and DHA)',
        'Leave-in biphasic detangling conditioning spray'
      ],
      steps: [
        {
          title: '1. Line brushing for double coats',
          desc: 'Part the coat with one hand and brush from the roots outward with an undercoat rake to remove dead undercoat without cutting the protective topcoat.'
        },
        {
          title: '2. Omega-3 supplementation',
          desc: 'Add 1 daily weight-appropriate serving of wild salmon oil to meals. It strengthens hair follicles and can cut seasonal shedding by up to 50%.'
        },
        {
          title: '3. Check high-friction mat zones',
          desc: 'Behind the ears, armpits, under the collar, and inner thighs mat quickly—inspect and comb them every session.'
        }
      ],
      donts: [
        'NEVER SHAVE double-coated dogs (Husky, Pomeranian, Golden Retriever, Samoyed, German Shepherd)! Their coat insulates against both cold and heat—shaving causes post-clipping alopecia and sunburn.',
        'Never rip through tight dry mats on long fur without spraying detangling conditioner first.',
        'Do not give human biotin supplements without veterinary supervision.'
      ]
    },
    catSpecific: {
      frequency: 'Short hair: 2–3x/week | Long hair (Persian, Maine Coon, Angora): Daily',
      products: [
        'Small coated-pin slicker brush and fine-tooth metal comb',
        'Electrostatic silicone grooming mitt for loose fur',
        'Feline malt hairball paste (cheese or fish flavor)',
        'Cat grass (provides natural fiber for digestion)'
      ],
      steps: [
        {
          title: '1. Positive brushing sessions',
          desc: 'Brush in short 3-to-5-minute sessions while petting the head and chin. Reward with a treat when finished.'
        },
        {
          title: '2. Hairball-prevention malt paste',
          desc: 'Give a 1-inch ribbon of malt paste twice weekly (or daily during spring and fall shedding) to lubricate swallowed fur so it passes in the stool.'
        },
        {
          title: '3. Safe detangling on long coats',
          desc: 'If a mat sits tight against the skin, tease it apart with your fingers or a guarded dematting tool. Never use pointed scissors near thin feline skin.'
        }
      ],
      donts: [
        'NEVER cut mats off a cat with scissors: cat skin is paper-thin and elastic, making accidental deep lacerations extremely common.',
        'Do not treat frequent hairball vomiting as normal; large hairballs can cause intestinal blockages requiring surgery.',
        'Avoid sharp-bladed combs that scratch and irritate sensitive skin.'
      ]
    },
    keyTakeaways: [
      {
        title: 'A double coat is a thermal shield',
        desc: 'Outer guard hairs reflect sunlight while the undercoat traps an insulating air layer that keeps dogs cool in summer and warm in winter.'
      },
      {
        title: 'Hairballs (Trichobezoars)',
        desc: 'Malt paste and daily brushing are the only reliable ways to prevent surgical stomach blockages in long-haired cats.'
      },
      {
        title: 'Shine starts from within',
        desc: 'A dull, brittle coat is often the first sign of low-quality protein or insufficient healthy fats in the diet.'
      }
    ],
    warningNote: 'If you spot circular bald patches, scabs, heavy dandruff, or scratch wounds, consult your veterinarian to rule out ringworm, mange, or food allergies.'
  },
  {
    id: 'flea-tick-control',
    category: 'fleas',
    title: 'Flea, Tick & Internal Parasite Control',
    subtitle: 'Guide to oral chewables, spot-on pipettes, collars, and safe household decontamination',
    badge: 'Parasite Control',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    frequency: 'Topicals/Orals: Every 1–3 months | Deworming: Every 3 months',
    speciesTarget: 'both',
    dogSpecific: {
      frequency: 'Chewables: Every 1–3 months | Spot-on: Every 4 weeks | Collar: 6–8 months',
      products: [
        'Oral chewable tablets (Isoxazolines: Bravecto, NexGard, Simparica, Credelio)',
        'Topical spot-on pipettes (Fipronil, Imidacloprid, Permethrin)',
        'Extended-release veterinary flea/tick collars (e.g., Seresto)',
        'Broad-spectrum internal dewormers (Praziquantel, Febantel, Pyrantel)'
      ],
      steps: [
        {
          title: '1. Match protection to lifestyle',
          desc: 'If your dog swims or bathes frequently, oral chewables are more reliable because water does not wash away their effectiveness.'
        },
        {
          title: '2. Proper spot-on application',
          desc: 'Part the fur at the base of the neck and between the shoulder blades until bare skin is visible. Apply the full dose directly onto the skin. Avoid bathing 48 hours before and after.'
        },
        {
          title: '3. Quarterly internal deworming',
          desc: 'Administer an internal dewormer every 3 months to protect against intestinal worms (tapeworms, roundworms) transmitted when fleas are swallowed.'
        }
      ],
      donts: [
        'Avoid cheap grocery-store insecticide collars: they emit irritating fumes and offer weak tick protection.',
        'Never apply spot-on treatments over open wounds or irritated skin.',
        'Never forget that 1 single flea can lay up to 50 eggs a day in your rugs and sofas.'
      ]
    },
    catSpecific: {
      frequency: 'Monthly feline spot-on pipettes | Internal deworming every 3 months',
      products: [
        'Broad-spectrum feline spot-on pipettes (Revolution Plus, Bravecto Plus for Cats, Advantage Multi, Frontline Cat)',
        'Fine-tooth metal flea comb',
        'Feline-specific internal deworming tablets (Milbemycin, Praziquantel)'
      ],
      steps: [
        {
          title: '1. Apply high at the base of the skull',
          desc: 'Part the fur at the highest point of the neck, right at the base of the skull, where your cat cannot reach to lick it off while grooming.'
        },
        {
          title: '2. Ear mite protection',
          desc: 'Modern feline spot-on formulas also eliminate ear mites (Otodectes cynotis), the culprit behind dark waxy buildup and intense ear scratching.'
        },
        {
          title: '3. Deep home environment cleaning',
          desc: 'Vacuum couches, baseboards, and pet beds thoroughly. Wash cat blankets at 140°F (hot cycle) to kill hidden eggs and larvae.'
        }
      ],
      donts: [
        '⚠️ FATAL WARNING: NEVER apply dog spot-on products to cats. PERMETHRIN found in many canine flea products is fatal to cats within minutes (causing tremors, seizures, and death).',
        'Avoid rigid chemical collars or bell collars that risk snagging or poisoning if licked.',
        'Never apply DIY essential oils (such as neem or tea tree oil) to cats—their liver cannot metabolize them.'
      ]
    },
    keyTakeaways: [
      {
        title: 'The 95% environmental rule',
        desc: 'Only 5% of fleas live on your pet as adults; the remaining 95% hide as eggs and larvae throughout your home.'
      },
      {
        title: 'Flea Allergy Dermatitis (FAD)',
        desc: 'Many dogs and cats are allergic to flea saliva—even a single bite can trigger severe itching and widespread hair loss.'
      },
      {
        title: 'Ticks carry bloodborne bacteria',
        desc: 'Ticks transmit Ehrlichia, Anaplasma, and Lyme disease in dogs, causing severe anemia, joint pain, or bleeding disorders.'
      }
    ],
    warningNote: 'In multi-pet homes with dogs and cats, NEVER let your cat groom or sleep against a dog treated with a permethrin spot-on during the first 24 hours.'
  },
  {
    id: 'emergency-first-aid',
    category: 'emergencies',
    title: 'First Aid: Heatstroke & Critical Emergencies',
    subtitle: 'Rapid-response protocols for life-threatening emergencies, poisoning, and wounds at home',
    badge: 'Life-Saving Care',
    badgeColor: 'bg-red-50 text-red-800 border-red-200',
    frequency: 'Immediate Action Guide',
    speciesTarget: 'both',
    dogSpecific: {
      frequency: 'Immediate action within minutes',
      products: [
        'Cool tap water (NEVER ice-cold)',
        'Clean cloths or damp towels',
        'Veterinary digital rectal thermometer',
        'Nearest 24/7 emergency vet clinic phone number saved in your contacts'
      ],
      steps: [
        {
          title: '1. Heatstroke (Body Temp > 105°F)',
          desc: 'Signs: frantic panting, dark red or purple gums/tongue, thick drool, staggering, or collapse. Especially common in Bulldogs, Pugs, Huskies, and parked cars.'
        },
        {
          title: '2. Immediate cooling steps',
          desc: 'Move into shade with a fan. Wet paw pads, neck, armpits, and groin with cool or lukewarm water. Offer small sips of water without forcing.'
        },
        {
          title: '3. Urgent transport with A/C',
          desc: 'Drive immediately to an emergency vet with your car’s air conditioning on high. Never wait to see if it "passes".'
        }
      ],
      donts: [
        'NEVER use ice water or ice packs on heatstroke: extreme cold causes blood vessel constriction (thermal shock), trapping dangerous heat inside vital organs.',
        'NEVER leave your dog in a parked car, not even for 5 minutes with cracked windows: interior temperatures skyrocket past 122°F in minutes.',
        'Never give human medications like acetaminophen (Tylenol), ibuprofen, or aspirin: they are toxic and cause acute liver or kidney failure.'
      ]
    },
    catSpecific: {
      frequency: 'Immediate action within minutes',
      products: [
        'Sturdy hard-shell carrier draped with a light blanket to lower stress',
        'Sterile saline solution for rinsing eyes or minor scrapes',
        'Needleless oral syringe for tiny sips of water if alert',
        '24/7 feline emergency clinic number'
      ],
      steps: [
        {
          title: '1. Urinary Blockage (#1 Emergency in Male Cats)',
          desc: 'Signs: repeated trips to the litter box, painful straining, loud crying, passing no urine or bloody drops, and excessive genital licking. Fatal within 24–48 hours from kidney failure.'
        },
        {
          title: '2. Lily & Toxic Plant Poisoning',
          desc: 'Every part of a true Lily (Lilium) — including pollen groomed off fur — causes irreversible acute kidney failure in cats. Seek emergency care within 6 hours.'
        },
        {
          title: '3. Feline heatstroke',
          desc: 'Cats do NOT normally pant. Open-mouth panting after heat exposure is a severe emergency. Cool paw pads with damp cloths and head to the vet immediately.'
        }
      ],
      donts: [
        'NEVER wait more than 12 hours if a male cat cannot urinate: the bladder can rupture.',
        'Never keep true Lilies anywhere in a home with cats.',
        'Never give acetaminophen (Tylenol) to a cat: even a single pediatric tablet destroys red blood cells (methemoglobinemia) and is fatal.'
      ]
    },
    keyTakeaways: [
      {
        title: 'Skin tent test (Dehydration)',
        desc: 'Gently lift the loose skin over the shoulder blades and release. If it takes longer than 2 seconds to snap back, your pet is dehydrated.'
      },
      {
        title: 'Gastric Dilatation-Volvulus / Bloat (Medium & Large Dogs)',
        desc: 'A swollen, drum-tight belly with unproductive retching or white foam is stomach torsion—a surgical emergency measured in minutes.'
      },
      {
        title: 'Suspected poisoning',
        desc: 'Take a photo of the product label or plant ingested so the veterinary team can administer the exact antidote without delay.'
      }
    ],
    warningNote: 'During any life-threatening emergency, call the veterinary hospital while you are on the way so the team can prepare oxygen and stabilization equipment before you arrive.',
    emergencyStepByStep: [
      'Step 1: Stay calm and secure the area to prevent further injury.',
      'Step 2: For heatstroke, wet armpits, groin, and paws with cool (NOT icy) water.',
      'Step 3: For bleeding wounds, apply firm direct pressure with clean gauze.',
      'Step 4: Never administer human painkillers or medications.',
      'Step 5: Transport immediately to the nearest emergency veterinary clinic.'
    ]
  }
];

export const HEALTH_AND_NUTRITION_GUIDES_EN: HealthGuide[] = [
  {
    id: 'etiquetas',
    title: 'How to Read a Pet Food Label (The Golden Rule)',
    subtitle: 'Spot truly nutritious formulas without falling for front-of-bag marketing',
    badge: 'Value & Health',
    keyPoints: [
      {
        title: 'First ingredient should be a named animal protein',
        desc: 'Look for "Deboned chicken", "Fresh beef", or "Salmon meal". Avoid vague terms like "Poultry by-products" or "Meat and bone meal" without a named species.'
      },
      {
        title: 'Watch out for ingredient splitting',
        desc: 'If a bag lists "Corn", "Corn gluten meal", and "Corn flour" separately, corn is actually the #1 ingredient by weight—not meat.'
      },
      {
        title: 'Life-stage protein and fat benchmarks',
        desc: 'Puppies need at least 28% protein and 15% fat. Adult maintenance dogs thrive on 22–26% protein. Cats require a minimum of 30–36% protein.'
      }
    ],
    warningNote: 'For cats, ALWAYS verify added Taurine on the label. Felines cannot synthesize it, and deficiency leads to irreversible blindness and heart failure.'
  },
  {
    id: 'transicion',
    title: 'The 7-Day Rule for Switching Pet Food',
    subtitle: 'Prevent diarrhea, vomiting, and stomach upset when changing brands or recipes',
    badge: 'Practical Guide',
    keyPoints: [
      {
        title: 'Days 1–2 (75% old / 25% new)',
        desc: 'Allows gut microbiota to recognize the new nutrient profile without digestive shock.'
      },
      {
        title: 'Days 3–4 (50% old / 50% new)',
        desc: 'Monitor stool consistency. If stools stay firm and normal, continue smoothly.'
      },
      {
        title: 'Days 5–6 (25% old / 75% new)',
        desc: 'The digestive tract is now primarily metabolizing the new protein source.'
      },
      {
        title: 'Day 7 onward (100% new)',
        desc: 'Transition completed safely with minimal digestive stress for your pet.'
      }
    ],
    warningNote: 'Never switch abruptly from an economy brand to a super-premium formula or vice versa; sudden jumps in fat content commonly trigger acute gastroenteritis.'
  },
  {
    id: 'ansiedad_comida',
    title: 'Slow Feeders & Preventing Gastric Torsion (Bloat)',
    subtitle: 'Why gulping meals too fast can escalate into a fatal medical emergency',
    badge: 'Vital Safety',
    keyPoints: [
      {
        title: 'The danger of swallowing air (aerophagia)',
        desc: 'Inhaling whole kibble without chewing traps excess air in the stomach. In medium and large deep-chested dogs, this can trigger Gastric Torsion (bloat)—a surgical emergency measured in minutes.'
      },
      {
        title: 'Puzzle bowls and snuffle mats',
        desc: 'Encourage your pet to use their tongue and nose, turning a 30-second inhale into a calm, enriching 10-minute meal.'
      },
      {
        title: 'Mental stimulation and satiety',
        desc: 'Foraging behavior releases calming endorphins and noticeably reduces household anxiety and hyperactivity.'
      }
    ]
  }
];

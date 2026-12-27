import React, { useState } from 'react';
import { Check, CalendarPlus } from 'lucide-react';
import { getLocalDateString } from './reminders/reminderUtils';
import { FoodPicture } from './FoodPicture';
import { BTN, CARD, H2 } from './salud/ui';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';

interface FoodTransitionGuideProps {
  petName?: string;
  petType?: 'dog' | 'cat';
}

export const FoodTransitionGuide: React.FC<FoodTransitionGuideProps> = ({ 
  petName, 
  petType = 'dog' 
}) => {
  const { addReminder } = usePets();
  const { isEn } = useLanguage();
  const resolvedPetName = petName || (isEn ? 'your pet' : 'tu mascota');
  const [addedSchedule, setAddedSchedule] = useState(false);

  const handleProgramTransition = async () => {
    const today = new Date();
    
    // Día 1
    const d1 = new Date(today);
    await addReminder({
      type: 'checkup',
      name: isEn
        ? 'Food Transition D1-2 (75% Old / 25% New)'
        : 'Transición Alimento D1-2 (75% Viejo / 25% Nuevo)',
      dueDate: getLocalDateString(d1),
      dosage: isEn
        ? 'Mix 75% current food with 25% new food'
        : 'Mezcla 75% alimento actual con 25% alimento nuevo',
      completed: false
    });

    // Día 3
    const d3 = new Date(today);
    d3.setDate(d3.getDate() + 2);
    await addReminder({
      type: 'checkup',
      name: isEn
        ? 'Food Transition D3-4 (50% Old / 50% New)'
        : 'Transición Alimento D3-4 (50% Viejo / 50% Nuevo)',
      dueDate: getLocalDateString(d3),
      dosage: isEn
        ? 'Mix 50% current food with 50% new food'
        : 'Mezcla 50% alimento actual con 50% alimento nuevo',
      completed: false
    });

    // Día 5
    const d5 = new Date(today);
    d5.setDate(d5.getDate() + 4);
    await addReminder({
      type: 'checkup',
      name: isEn
        ? 'Food Transition D5-6 (25% Old / 75% New)'
        : 'Transición Alimento D5-6 (25% Viejo / 75% Nuevo)',
      dueDate: getLocalDateString(d5),
      dosage: isEn
        ? 'Mix 25% current food with 75% new food'
        : 'Mezcla 25% alimento actual con 75% alimento nuevo',
      completed: false
    });

    // Día 7
    const d7 = new Date(today);
    d7.setDate(d7.getDate() + 6);
    await addReminder({
      type: 'checkup',
      name: isEn
        ? 'Food Transition Day 7+ (100% New Food)'
        : 'Transición Alimento Día 7+ (100% Nuevo Alimento)',
      dueDate: getLocalDateString(d7),
      dosage: isEn
        ? 'Serve 100% of the new food'
        : 'Servir 100% del nuevo alimento',
      completed: false
    });

    setAddedSchedule(true);
    setTimeout(() => setAddedSchedule(false), 5000);
  };

  const steps = isEn
    ? [
        {
          days: 'Days 1 & 2',
          newFoodPct: 25,
          title: 'Gentle start',
          desc: 'Stomach gets used to new ingredients.',
        },
        {
          days: 'Days 3 & 4',
          newFoodPct: 50,
          title: '50/50 adaptation',
          desc: 'Firm stools and steady energy levels.',
        },
        {
          days: 'Days 5 & 6',
          newFoodPct: 75,
          title: 'Mostly new food',
          desc: 'Gut flora adapted to the new formula.',
        },
        {
          days: 'Day 7 onward',
          newFoodPct: 100,
          title: '100% transitioned',
          desc: 'Full portion with complete digestive safety!',
        },
      ]
    : [
        {
          days: 'Días 1 y 2',
          newFoodPct: 25,
          title: 'Introducción suave',
          desc: 'El estómago reconoce nuevos ingredientes.',
        },
        {
          days: 'Días 3 y 4',
          newFoodPct: 50,
          title: 'Adaptación 50/50',
          desc: 'Heces firmes y niveles de energía constantes.',
        },
        {
          days: 'Días 5 y 6',
          newFoodPct: 75,
          title: 'Predominancia nueva',
          desc: 'Microbiota intestinal aclimatada a la fórmula.',
        },
        {
          days: 'Día 7 en adelante',
          newFoodPct: 100,
          title: 'Transición 100%',
          desc: '¡Ración completa con total seguridad digestiva!',
        },
      ];

  return (
    <section>
      <h2 className={H2}>{isEn ? 'Switch foods in 7 days' : 'Cambiar de comida en 7 días'}</h2>
      <p className="mt-1 text-base text-stone-700 dark:text-stone-300">
        {isEn
          ? `Gradual switch for ${resolvedPetName} without vomiting or diarrhea.`
          : `Cambio gradual para ${resolvedPetName} sin vómitos ni diarrea.`}
      </p>
      <ol className="mt-3 grid grid-cols-2 gap-2.5">
        {steps.map(step => (
          <li key={step.days} className={`${CARD} px-3 pt-3 pb-4 text-center`}>
            <FoodPicture foodId={step.newFoodPct === 100 ? 'plato_croquetas' : `cambio_${step.newFoodPct}`} className="mx-auto h-20 w-20 sm:h-24 sm:w-24" />
            <h3 className="mt-1 text-base font-extrabold leading-tight text-stone-900 dark:text-stone-100">{step.days}</h3>
            <p className="mt-0.5 text-sm font-bold text-[#1f7a4d] dark:text-[#7fd3a6]">{step.newFoodPct}% {isEn ? 'new food' : 'de la nueva'}</p>
            <p className="mt-1 text-sm leading-snug text-stone-700 dark:text-stone-300">{step.desc}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 border-l-2 border-amber-500 pl-3.5 text-base leading-relaxed text-stone-800 dark:text-stone-200">
        {isEn
          ? 'If loose stools occur, hold the current ratio for 2 extra days.'
          : 'Si presenta heces blandas, mantén la misma proporción por 2 días más.'}
      </p>
      <button type="button" onClick={handleProgramTransition} disabled={addedSchedule} className={`${BTN} mt-4 min-h-14! w-full disabled:opacity-100!`}>
        {addedSchedule ? <Check className="h-5 w-5" /> : <CalendarPlus className="h-5 w-5" />}
        {addedSchedule
          ? (isEn ? 'Saved in the calendar' : 'Guardado en el calendario')
          : (isEn ? 'Put these days in the calendar' : 'Poner estos días en el calendario')}
      </button>
    </section>
  );
};

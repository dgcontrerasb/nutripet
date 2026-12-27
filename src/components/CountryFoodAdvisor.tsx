import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { FoodBrands } from './FoodBrands';
import { MixingGuide } from './MixingGuide';
import { PageSheet } from './PageSheet';
import { ProFeatureLock } from './ProFeatureLock';

interface Props {
  onOpenSubscriptionModal: () => void;
}

export const CountryFoodAdvisor: React.FC<Props> = ({ onOpenSubscriptionModal }) => {
  const { activePet, isProOrTrial } = usePets();
  const { isEn } = useLanguage();
  const [view, setView] = useState<'brands' | 'mixing'>('brands');
  const [params, setParams] = useSearchParams();
  const pet = activePet || DEMO_PET_PROFILE;
  const petName = useMemo(() => pet.name.trim() || (isEn ? 'your pet' : 'tu mascota'), [pet.name, isEn]);

  if (!isProOrTrial) {
    return (
      <ProFeatureLock
        featureName={isEn ? 'Pet Food Brands by Region & Mixed Feeding Guide' : 'Marcas por País & Guía de Dieta Mixta'}
        description={
          isEn
            ? 'Access our curated pet food directory ranked by veterinary quality, budget, and country—plus a complete step-by-step mixed feeding and transition guide.'
            : 'Accede a nuestro catálogo de marcas clasificadas por calidad, presupuesto y país de origen, junto con la guía completa para transiciones alimentarias sin diarreas.'
        }
        benefits={
          isEn
            ? [
                'Curated dog & cat brands across the US, Canada, UK, Australia, and EU',
                'Clear quality tiers (Vet-Backed Super Premium, Holistic, Best Value, Budget)',
                'Step-by-step 7-day transition & kibble + fresh/BARF mixing schedule',
              ]
            : [
                'Análisis de marcas disponibles en Colombia, México, Argentina, Chile, Perú y España',
                'Clasificación por gama (Súper Premium, Calidad-Precio, Económicas Aceptables)',
                'Cronograma paso a paso para combinar croquetas y BARF de forma segura',
              ]
        }
        onOpenSubscriptionModal={onOpenSubscriptionModal}
      />
    );
  }

  const select = (id: 'brands' | 'mixing') => {
    setView(id);
    if ([...params.keys()].length > 0) setParams({}, { replace: true, preventScrollReset: true });
  };

  return (
    <PageSheet
      title={isEn ? `Food brands for ${petName}` : `Marcas de comida para ${petName}`}
      band={
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 p-1 lg:max-w-md" role="group" aria-label={isEn ? 'Sections' : 'Secciones'}>
          {([
            ['brands', isEn ? 'Brands' : 'Marcas'],
            ['mixing', isEn ? 'Mixing and switching' : 'Mezclar y cambiar'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => select(id)}
              className={`min-h-11 rounded-xl px-2 text-sm font-bold leading-tight cursor-pointer transition-colors ${
                view === id
                  ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-[0_2px_6px_rgba(68,48,20,0.22)]'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
    >
      {view === 'brands' ? <FoodBrands pet={pet} petName={petName} /> : <MixingGuide pet={pet} petName={petName} />}
    </PageSheet>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePets } from '../context/PetContext';
import type { AppTab, PetProfile } from '../types';
import { POPULAR_BREEDS, getSuggestedIdealWeight } from '../data';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { formatPetAge, isGrowingPet, monthsSince } from '../utils/petAge';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedBreedName } from '../i18n/breedsEn';
import { ExportPetCardModal } from './ExportPetCardModal';
import { FoodPicture } from './FoodPicture';
import { PageSheet } from './PageSheet';
import { PetIdCard3D } from './pet-sheet/PetIdCard3D';
import { PetEditForm } from './pet-sheet/PetEditForm';
import { WeightGoalCard } from './pet-sheet/WeightGoalCard';
import { WeightDialog } from './salud/WeightDialog';
import { askForPet, BTN_LINE, CARD, CARD_TAP, H2 } from './salud/ui';

interface Props {
  onSelectTab: (tab: AppTab) => void;
  onOpenSubscriptionModal?: () => void;
}

/** Edad con años y meses cuando hay fecha de nacimiento exacta. */
const fullAge = (pet: PetProfile, isEn: boolean): string => {
  const months = monthsSince(pet.birthDate);
  if (months === null) return formatPetAge(pet.ageMonths, isEn);
  const rest = months % 12;
  const text = formatPetAge(months, isEn);
  return months > 12 && rest > 0 ? `${text} ${isEn ? 'and' : 'y'} ${formatPetAge(rest, isEn)}` : text;
};

export const PetTechSheet: React.FC<Props> = ({ onSelectTab, onOpenSubscriptionModal }) => {
  const { lang, isEn } = useLanguage();
  const { activePet, savePet, isSavingPet } = usePets();
  const isDemo = !activePet;
  const topRef = useRef<HTMLDivElement>(null);

  /** Copia que se está editando; null cuando solo se está viendo la ficha. */
  const [draft, setDraft] = useState<PetProfile | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showWeight, setShowWeight] = useState(false);
  const [savedName, setSavedName] = useState<string | null>(null);

  useEffect(() => {
    setDraft(null);
    setShowWeight(false);
    setSavedName(null);
  }, [activePet?.id]);

  useEffect(() => {
    if (!savedName) return;
    const timer = setTimeout(() => setSavedName(null), 4000);
    return () => clearTimeout(timer);
  }, [savedName]);

  const pet: PetProfile = activePet || (isEn
    ? {
        ...DEMO_PET_PROFILE,
        veterinarian: 'Dr. Camila Morales (VetCare Clinic)',
        ownerName: 'NutriPet Demo Family',
        allergies: 'Sensitivity to chicken proteins and gluten grains',
        knownDiseases: 'Prone to ear infections',
        emergencyContact: '+57 310 000 0000 (Emergency Contact)',
        notes: 'Cheerful and active pet. Carefully dry ears after every bath.'
      }
    : DEMO_PET_PROFILE);

  const backToTop = () => topRef.current?.scrollIntoView({ block: 'start' });
  const startEdit = () => {
    if (!activePet) return askForPet();
    setDraft(activePet);
    backToTop();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !activePet) return;
    const name = draft.name.trim() || activePet.name;
    await savePet({ ...draft, name });
    setDraft(null);
    setSavedName(name);
    backToTop();
  };

  const breedName = POPULAR_BREEDS.some(b => b.id === pet.breedId)
    ? getLocalizedBreedName(pet.breedId, POPULAR_BREEDS, lang, pet.type)
    : pet.breedCustom || (isEn ? 'Mixed breed' : 'Mestizo o criollo');
  const targetKg = isGrowingPet(pet) ? null : getSuggestedIdealWeight(pet) || null;

  const care: Array<{ picture: string; title: string; text: string }> = [
    { picture: 'vacuna', title: isEn ? 'Vaccines and deworming' : 'Vacunas y desparasitación', text: isEn ? 'Dates and reminders' : 'Fechas y avisos' },
    { picture: 'cepillo', title: isEn ? 'Bath and hygiene' : 'Baño e higiene', text: isEn ? 'Brushing, nails and baths' : 'Cepillado, uñas y baños' }
  ];

  const details: Array<[string, string | undefined]> = [
    [isEn ? 'Known conditions' : 'Enfermedades', pet.knownDiseases?.trim()],
    [isEn ? 'Care notes' : 'Notas de cuidado', pet.notes?.trim()]
  ];

  return (
    <div ref={topRef} className="scroll-mt-24">
      {draft ? (
        <PageSheet title={isEn ? `Edit ${activePet?.name}` : `Editar a ${activePet?.name}`}>
          <PetEditForm draft={draft} setDraft={setDraft} isSaving={isSavingPet} onSubmit={handleSave} onCancel={() => { setDraft(null); backToTop(); }} />
        </PageSheet>
      ) : (
        <PageSheet
          title={isEn ? `${pet.name}’s card` : `Ficha de ${pet.name}`}
          subtitle={isDemo ? (isEn ? 'Example with a sample pet' : 'Ejemplo con una mascota de muestra') : (isEn ? 'ID, emergency details and weight' : 'Carnet, datos de emergencia y peso')}
          action={<button type="button" onClick={startEdit} className={BTN_LINE}>{isDemo ? (isEn ? 'Add my pet' : 'Registrar la mía') : (isEn ? 'Edit' : 'Editar')}</button>}
        >
          <p role="status" className={savedName ? 'mb-4 flex items-center gap-2 text-base font-bold text-[#1f7a4d] dark:text-[#7fd3a6]' : 'sr-only'}>
            {savedName && <><CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />{isEn ? `${savedName}’s details were saved` : `Se guardaron los datos de ${savedName}`}</>}
          </p>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
            <div className="min-w-0 space-y-8">
              <PetIdCard3D
                pet={pet}
                breedName={breedName}
                age={fullAge(pet, isEn)}
                isDemo={isDemo}
                isExportModalOpen={showExportModal}
                onOpenExportModal={() => (isDemo ? askForPet() : setShowExportModal(true))}
                onStartEdit={startEdit}
              />

              <section>
                <h2 className={H2}>{isEn ? 'Good to know' : 'Para tener en cuenta'}</h2>
                <dl className={`${CARD} mt-3 space-y-4 p-4 sm:p-5`}>
                  {details.map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-sm font-bold text-stone-900 dark:text-stone-100">{label}</dt>
                      <dd className="mt-0.5 whitespace-pre-line text-base leading-relaxed text-stone-700 dark:text-stone-300 break-words">{value || (isEn ? 'Not recorded' : 'Sin registrar')}</dd>
                    </div>
                  ))}
                  <div>
                    <dt className="text-sm font-bold text-stone-900 dark:text-stone-100">{isEn ? 'Normal values at rest' : 'Valores normales en reposo'}</dt>
                    <dd className="mt-0.5 text-base leading-relaxed text-stone-700 dark:text-stone-300">
                      {isEn ? 'Temperature 100.4 to 102.2 °F. 15 to 30 breaths per minute.' : 'Temperatura de 38 a 39 °C. De 15 a 30 respiraciones por minuto.'}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            <div className="min-w-0 space-y-8">
              <WeightGoalCard
                key={pet.id}
                pet={pet}
                targetKg={targetKg}
                onLogWeight={() => (isDemo ? askForPet() : setShowWeight(true))}
                onOpenHistory={() => onSelectTab('medical')}
              />

              <section>
                <h2 className={H2}>{isEn ? 'Care' : 'Cuidados'}</h2>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {care.map(c => (
                    <button key={c.picture} type="button" onClick={() => onSelectTab('reminders')} className={`${CARD_TAP} flex min-w-0 flex-col items-center px-2 pt-3 pb-4 text-center sm:flex-row sm:gap-3 sm:px-4 sm:text-left`}>
                      <FoodPicture foodId={c.picture} className="h-20 w-20 shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-base font-bold leading-tight text-stone-900 dark:text-stone-100">{c.title}</span>
                        <span className="mt-1 block text-sm leading-snug text-stone-600 dark:text-stone-400">{c.text}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </PageSheet>
      )}

      {showWeight && activePet && <WeightDialog pet={activePet} onClose={() => setShowWeight(false)} />}

      <ExportPetCardModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onOpenSubscriptionModal={onOpenSubscriptionModal}
      />
    </div>
  );
};

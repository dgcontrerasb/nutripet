import React, { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePets } from '../context/PetContext';
import { PetProfile } from '../types';
import { POPULAR_BREEDS, getSuggestedIdealWeight } from '../data';
import { ExportPetCardModal } from './ExportPetCardModal';
import { DEMO_PET_PROFILE, DEMO_WEIGHT_LOGS } from '../data/demoPet';
import { useLanguage } from '../context/LanguageContext';
import { displayWeightValue } from '../utils/units';
import { getLocalizedBreedName } from '../i18n/breedsEn';
import { PetIdCard3D } from './pet-sheet/PetIdCard3D';
import { PreventiveHealthBoard } from './pet-sheet/PreventiveHealthBoard';
import { WeightControlSection } from './pet-sheet/WeightControlSection';
import { PetEditForm } from './pet-sheet/PetEditForm';

interface Props {
  onOpenSubscriptionModal?: () => void;
}

export const PetTechSheet: React.FC<Props> = ({ onOpenSubscriptionModal }) => {
  const { lang, isEn } = useLanguage();
  const { activePet, savePet, isSavingPet, weightLogs, addWeightLog, deleteWeightLog, isProOrTrial } = usePets();
  const handleOpenSub = onOpenSubscriptionModal || (() => {});

  const isDemo = !activePet;
  const targetPet = activePet || DEMO_PET_PROFILE;

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<PetProfile | null>(targetPet);
  const [showExportModal, setShowExportModal] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Sincronizar estado cuando cambia la mascota activa
  useEffect(() => {
    setFormData(targetPet);
    setIsEditing(false);
  }, [activePet?.id]);

  if (!formData) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-stone-200">
        <p className="text-stone-500 font-medium">{isEn ? 'No pet selected.' : 'No hay ninguna mascota seleccionada.'}</p>
      </div>
    );
  }

  // Cálculo automático de edad según fecha de nacimiento
  const calculateAge = (birthDateStr?: string) => {
    if (!birthDateStr) return null;
    const birth = new Date(birthDateStr);
    if (isNaN(birth.getTime())) return null;

    const now = new Date();
    let years = now.getFullYear() - birth.getFullYear();
    let months = now.getMonth() - birth.getMonth();

    if (months < 0) {
      years--;
      months += 12;
    }

    if (years === 0 && months === 0) {
      const diffTime = Math.abs(now.getTime() - birth.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return isEn
        ? `${diffDays} ${diffDays === 1 ? 'day' : 'days'} old`
        : `${diffDays} ${diffDays === 1 ? 'día' : 'días'} de nacido`;
    }

    if (years === 0) {
      return isEn
        ? `${months} ${months === 1 ? 'month' : 'months'}`
        : `${months} ${months === 1 ? 'mes' : 'meses'}`;
    }

    if (months === 0) {
      return isEn
        ? `${years} ${years === 1 ? 'year' : 'years'}`
        : `${years} ${years === 1 ? 'año' : 'años'}`;
    }

    return isEn
      ? `${years} ${years === 1 ? 'year' : 'years'} and ${months} ${months === 1 ? 'month' : 'months'}`
      : `${years} ${years === 1 ? 'año' : 'años'} y ${months} ${months === 1 ? 'mes' : 'meses'}`;
  };

  const autoAge = calculateAge(formData.birthDate);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    if (!formData) return;

    const cleanName = formData.name.trim() || activePet?.name || (isEn ? 'My Pet' : 'Mi Mascota');
    const finalFormData = { ...formData, name: cleanName };

    await savePet(finalFormData);
    setFormData(finalFormData);
    setIsEditing(false);
    setSaveFeedback(isEn ? `${cleanName}'s profile saved successfully!` : `¡Datos de ${cleanName} guardados exitosamente!`);
    setTimeout(() => setSaveFeedback(null), 4000);
  };

  const currentBreedInfo = POPULAR_BREEDS.find(b => b.id === formData.breedId);
  const fullBreedName = currentBreedInfo
    ? getLocalizedBreedName(formData.breedId, POPULAR_BREEDS, lang, formData.type)
    : (formData.breedCustom || (isEn ? 'Mixed Breed' : 'Mestizo / Criollo'));

  const suggestedIdealWeight = getSuggestedIdealWeight(formData);
  const effectiveIdealWeight = formData.idealWeightKg || suggestedIdealWeight || formData.weightKg;

  // Localización de notas de ejemplo para la mascota demo en inglés
  const demoWeightNotesEn: Record<string, string> = {
    'demo-w1': 'Initial weigh-in. Diagnosed as overweight (+6.2 lb above ideal target).',
    'demo-w2': 'Portion adjusted to 6.3 oz/day. Steady favorable reduction.',
    'demo-w3': 'Good digestive response and higher energy on walks.',
    'demo-w4': 'Current weigh-in. Only 3.3 lb away from optimal weight target.',
  };

  // Datos de curva de peso e historial sincronizados con el peso actual del perfil
  const activeWeightLogs = isDemo
    ? (isEn
        ? DEMO_WEIGHT_LOGS.map(w => ({ ...w, notes: demoWeightNotesEn[w.id] ?? w.notes }))
        : DEMO_WEIGHT_LOGS)
    : weightLogs.filter(w => w.petId === targetPet.id);
  const baseSortedLogs = activeWeightLogs.length > 0
    ? [...activeWeightLogs].sort((a, b) => a.date.localeCompare(b.date))
    : [{
        id: 'init',
        petId: targetPet.id,
        date: targetPet.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
        weightKg: targetPet.weightKg,
      }];

  const todayIso = new Date().toISOString().split('T')[0];
  const lastLog = baseSortedLogs[baseSortedLogs.length - 1];
  const hasProfileWeightDivergence =
    !isDemo &&
    targetPet.weightKg > 0 &&
    Math.abs((lastLog?.weightKg || 0) - targetPet.weightKg) > 0.05;

  const sortedWeightLogs = hasProfileWeightDivergence
    ? [
        ...baseSortedLogs,
        {
          id: 'profile-current',
          petId: targetPet.id,
          date: todayIso >= lastLog.date ? todayIso : lastLog.date,
          weightKg: targetPet.weightKg,
          notes: isEn ? 'Current profile weight' : 'Peso actual del perfil',
        },
      ]
    : baseSortedLogs;

  const currentWeight = formData.weightKg || sortedWeightLogs[sortedWeightLogs.length - 1].weightKg;

  const getWeightStatus = () => {
    if (!effectiveIdealWeight || !currentWeight) return null;
    const diff = currentWeight - effectiveIdealWeight;
    const pct = (diff / effectiveIdealWeight) * 100;

    if (pct > 10) {
      return {
        label: isEn
          ? `Overweight (+${displayWeightValue(diff, lang)} lb)`
          : `Sobrepeso (+${diff.toFixed(1)} kg)`,
        color: 'text-amber-800 bg-amber-50 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      };
    }
    if (pct < -10) {
      return {
        label: isEn
          ? `Underweight (-${displayWeightValue(Math.abs(diff), lang)} lb)`
          : `Bajo peso (-${Math.abs(diff).toFixed(1)} kg)`,
        color: 'text-blue-800 bg-blue-50 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
      };
    }
    return {
      label: isEn ? 'Optimal Weight ✨' : 'Peso Óptimo ✨',
      color: 'text-emerald-800 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    };
  };

  const weightStatus = getWeightStatus();

  // Datos de contacto SOS con fallback seguro y localización demo en inglés
  const vetName = isDemo && isEn
    ? 'Dr. Camila Morales (VetCare Clinic)'
    : (formData.veterinarian?.trim() || (isEn ? 'Dr. Alex Rivera' : 'Pepito Perez'));
  const vetPhone = formData.veterinarianPhone?.trim() || '3213902708';
  const ownerName = isDemo && isEn
    ? 'NutriPet Demo Family'
    : (formData.ownerName?.trim() || (isEn ? 'Responsible Owner' : 'Tutor Responsable'));
  const ownerPhone = formData.ownerPhone?.trim() || vetPhone || '3213902708';
  const allergyText = isDemo && isEn
    ? 'Sensitivity to chicken proteins and gluten grains'
    : (formData.allergies?.trim() || (isEn ? 'Chicken' : 'Al pollo'));
  const emergencyContactText = isDemo && isEn
    ? '+57 310 000 0000 (Emergency Contact)'
    : formData.emergencyContact;
  const notesText = isDemo && isEn
    ? 'Cheerful and active pet. Carefully dry ears after every bath.'
    : (formData.notes || (isEn ? 'Sociable pet with a good temperament. No reactive behaviors recorded.' : 'Paciente sociable y de buen temperamento. Sin conductas reactivas registradas.'));

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {saveFeedback && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 shadow-2xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{saveFeedback}</span>
        </div>
      )}

      {!isEditing ? (
        <div className="space-y-4">
          {/* ARQUITECTURA DE REJILLA ASIMÉTRICA: COCKPIT CLÍNICO (COLUMNA SUPERIOR) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <PetIdCard3D
              formData={formData}
              targetPetId={targetPet.id}
              targetPetPublicId={targetPet.publicId}
              targetPetName={targetPet.name}
              fullBreedName={fullBreedName}
              autoAge={autoAge}
              effectiveIdealWeight={effectiveIdealWeight}
              weightStatus={weightStatus}
              vetName={vetName}
              vetPhone={vetPhone}
              ownerName={ownerName}
              ownerPhone={ownerPhone}
              allergyText={allergyText}
              emergencyContactText={emergencyContactText}
              isDemo={isDemo}
              onOpenExportModal={() => setShowExportModal(true)}
              onStartEdit={() => setIsEditing(true)}
            />

            <PreventiveHealthBoard
              petName={formData.name}
              weightKg={formData.weightKg}
              allergyText={allergyText}
              notesText={notesText}
            />
          </div>

          {/* BASE INFERIOR: CONTROL DE PESO SALUDABLE (ANCHO COMPLETO - COL-SPAN-12) */}
          <WeightControlSection
            petName={formData.name}
            targetPetId={targetPet.id}
            targetPetWeightKg={targetPet.weightKg}
            effectiveIdealWeight={effectiveIdealWeight}
            sortedWeightLogs={sortedWeightLogs}
            isDemo={isDemo}
            isProOrTrial={isProOrTrial}
            onAddWeightLog={addWeightLog}
            onDeleteWeightLog={deleteWeightLog}
            onOpenSubscriptionModal={handleOpenSub}
          />
        </div>
      ) : (
        <PetEditForm
          formData={formData}
          setFormData={setFormData}
          activePet={activePet}
          autoAge={autoAge}
          isSavingPet={isSavingPet}
          onSubmit={handleSave}
          onCancel={() => {
            setFormData(activePet);
            setIsEditing(false);
          }}
        />
      )}

      {/* MODAL PARA EXPORTAR E IMPRIMIR EL CARNET DE SALUD PDF */}
      <ExportPetCardModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onOpenSubscriptionModal={onOpenSubscriptionModal}
      />
    </div>
  );
};

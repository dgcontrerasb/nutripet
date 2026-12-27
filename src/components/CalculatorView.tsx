import React, { useState } from 'react';
import {
  Camera,
  Trash2,
  Share2,
  ChevronDown,
  Droplets,
  Activity
} from 'lucide-react';
import { PetProfile, CalculationResult, BreedInfo, AppTab } from '../types';
import { UnifiedFoodCalculator } from './UnifiedFoodCalculator';
import { FoodTransitionGuide } from './FoodTransitionGuide';
import { PetHealthTimeline } from './PetHealthTimeline';
import {
  displayWeightValue,
  formatWeight,
  formatWaterRange,
  lbToKg,
  weightUnit,
  sanitizeDecimalInput,
  parseDecimalInput,
  validateWeightBySpecies
} from '../utils/units';
import { PageSheet, SHEET } from './PageSheet';
import { FoodPicture } from './FoodPicture';
import { BTN, CARD, H2 } from './salud/ui';
import { RationChangeNotice } from './RationChangeNotice';
import { RationSummary } from './RationSummary';
import { allergyRisk } from '../utils/brandProteins';
import { BirthDateField } from './BirthDateField';
import { AGE_OPTIONS_MONTHS, ageFieldsFromMonths, formatPetAge, hasExactBirthDate, isGrowingPet } from '../utils/petAge';

/** Campo sin fondo blanco, para que se vea como el resto de la página. */
const FIELD =
  'min-h-12 rounded-xl border border-stone-400 dark:border-stone-600 bg-transparent dark:bg-[#1c241f] px-3 text-base text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-900 dark:focus:ring-stone-100';

export interface CalculatorViewProps {
  lang: 'es' | 'en';
  isEn: boolean;
  profile: PetProfile;
  setProfile: React.Dispatch<React.SetStateAction<PetProfile>>;
  activePet: PetProfile | null;
  isProfileEmpty: boolean;
  result: CalculationResult;
  activeDiet: 'kibble' | 'mixed' | 'barf';
  onDietSelectGlobal: (diet: 'kibble' | 'mixed' | 'barf') => void;
  calculatorSubTab: 'budget' | 'biometrics' | 'breed';
  setCalculatorSubTab: React.Dispatch<React.SetStateAction<'budget' | 'biometrics' | 'breed'>>;
  selectedBreedInfo: BreedInfo | undefined;
  availableBreeds: BreedInfo[];
  photoLoadError: boolean;
  setPhotoLoadError: React.Dispatch<React.SetStateAction<boolean>>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onPhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onTypeChange: (type: 'dog' | 'cat') => void;
  weightInputText: string;
  onWeightInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onWeightAdjust: (delta: number) => void;
  weightValidationError: string | null;
  setWeightValidationError: React.Dispatch<React.SetStateAction<string | null>>;
  idealWeightInputText: string;
  setIdealWeightInputText: React.Dispatch<React.SetStateAction<string>>;
  suggestedIdealWeightKg: number;
  isSavingPet: boolean;
  saveSuccessMessage: string | null;
  setSaveSuccessMessage: React.Dispatch<React.SetStateAction<string | null>>;
  onSavePet: (pet: PetProfile) => Promise<void>;
  onOpenBiometricsEditor: () => void;
  onOpenQuickCreatePet: (type?: 'dog' | 'cat') => void;
  onOpenShareModal: () => void;
  onSelectTab: (tab: AppTab) => void;
}

export const CalculatorView: React.FC<CalculatorViewProps> = ({
  lang,
  isEn,
  profile,
  setProfile,
  activePet,
  isProfileEmpty,
  result,
  activeDiet,
  onDietSelectGlobal,
  calculatorSubTab,
  setCalculatorSubTab,
  selectedBreedInfo,
  availableBreeds,
  photoLoadError,
  setPhotoLoadError,
  fileInputRef,
  onPhotoUpload,
  onRemovePhoto,
  onTypeChange,
  weightInputText,
  onWeightInputChange,
  onWeightAdjust,
  weightValidationError,
  setWeightValidationError,
  idealWeightInputText,
  setIdealWeightInputText,
  suggestedIdealWeightKg,
  isSavingPet,
  saveSuccessMessage,
  setSaveSuccessMessage,
  onSavePet,
  onOpenBiometricsEditor,
  onOpenQuickCreatePet,
  onOpenShareModal,
  onSelectTab
}) => {
  const petLabel = profile.name.trim() || (isEn ? 'my pet' : 'mi mascota');
  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);
  // Mismo redondeo que en Inicio
  const waterText = isEn
    ? waterRange.text
    : `${Math.round(result.waterDailyMl.min / 10) * 10} a ${Math.round(result.waterDailyMl.max / 10) * 10}`;
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);

  const currentAgeMonths = profile.ageMonths ?? 24;
  const [birthDateOpenFor, setBirthDateOpenFor] = useState<string | null>(null);
  const showBirthDate = hasExactBirthDate(profile) || birthDateOpenFor === profile.id;
  const ageOptions = AGE_OPTIONS_MONTHS.includes(currentAgeMonths)
    ? AGE_OPTIONS_MONTHS
    : [...AGE_OPTIONS_MONTHS, currentAgeMonths].sort((a, b) => a - b);

  return (
    <div className={`${SHEET} animate-fade-in space-y-8 px-4 pt-5 pb-8 sm:px-8 sm:pt-7 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start xl:gap-12 xl:space-y-0`}>
      {/* En pantallas anchas: la cantidad a la izquierda y el resto a la derecha */}
      <div className="xl:sticky xl:top-20 min-w-0 space-y-4 xl:sticky xl:top-20">
        {/* 1. RACIÓN: el nombre y la cantidad */}
        <PageSheet
          bare
          id="print-pet-sheet"
          title={isEn ? `How much to give ${petLabel}` : `Cuánto darle a ${petLabel}`}
          subtitle={
            <>
              <p>
                {selectedBreedInfo ? selectedBreedInfo.name : (isEn ? 'Mixed Breed' : 'Mestizo / Criollo')}
                {' · '}
                <strong className="font-bold whitespace-nowrap">{formatWeight(profile.weightKg, lang)}</strong>
                {isProfileEmpty && (isEn ? ' · Sample pet' : ' · Mascota de ejemplo')}
              </p>
              {(profile.isEstimatedProfile || isProfileEmpty) && (
                <button
                  type="button"
                  onClick={onOpenBiometricsEditor}
                  className="inline-flex min-h-10 items-center gap-1 font-bold text-amber-900 dark:text-amber-300 underline underline-offset-2 cursor-pointer no-print"
                >
                  <span>{isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}</span>
                </button>
              )}
            </>
          }
          action={
            <button
              type="button"
              onClick={onOpenShareModal}
              aria-label={isEn ? 'Share Profile' : 'Compartir Ficha'}
              title={isEn ? 'Share Profile' : 'Compartir Ficha'}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-300 dark:border-stone-600 text-stone-900 dark:text-stone-100 cursor-pointer hover:border-stone-900"
            >
              <Share2 className="h-5 w-5" />
            </button>
          }
        >
          <div className="space-y-5">
            {!isProfileEmpty && <RationChangeNotice pet={profile} diet={activeDiet} />}
            <RationSummary
              profile={profile}
              result={result}
              diet={activeDiet}
              onDietChange={onDietSelectGlobal}
              onKibbleKcalChange={isProfileEmpty
                ? undefined
                : kibbleKcalPer100g => setProfile(prev => ({ ...prev, kibbleKcalPer100g }))}
              onActivityChange={isProfileEmpty ? undefined : activity => setProfile(prev => ({ ...prev, activity }))}
            />

            {profile.stage === 'puppy_kitten' && (
              <p className="text-xs text-stone-700 dark:text-stone-300 border-l-2 border-amber-500 pl-3">
                {(profile.ageMonths ?? 0) < 2
                  ? (isEn
                      ? 'Under 2 months old: this amount does not replace milk or weaning. Follow your veterinarian’s feeding plan.'
                      : 'Menor de 2 meses: esta cantidad no reemplaza la leche ni el destete. Sigue el plan de tu veterinario.')
                  : (isEn
                      ? 'Growing portion: weigh again every 2 weeks and confirm the amount with your veterinarian.'
                      : 'Ración de crecimiento: pésalo cada 2 semanas y confirma la cantidad con tu veterinario.')}
              </p>
            )}

            {/* Línea práctica esencial (Agua) + revelación progresiva de detalle técnico (MER/RER) */}
            <div className="pt-3.5 border-t border-stone-900/8 dark:border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <div className="flex items-center gap-2.5">
                  <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <div className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-sm font-semibold text-stone-600 dark:text-stone-400">
                      {isEn ? 'Daily water:' : 'Agua diaria:'}
                    </span>
                    <span className="tabular-nums text-sm font-extrabold text-stone-900 dark:text-stone-100">
                      {waterText} <span className="text-xs font-medium text-stone-500 dark:text-stone-400">{waterRange.unit}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTechnicalDetails((prev) => !prev)}
                  aria-expanded={showTechnicalDetails}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer no-print"
                >
                  <span>
                    {showTechnicalDetails
                      ? (isEn ? 'Hide technical details' : 'Ocultar detalle técnico')
                      : (isEn ? 'Technical details (MER · RER)' : 'Ver detalle técnico (MER · RER)')}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showTechnicalDetails ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              {showTechnicalDetails && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-0 sm:divide-x divide-stone-900/10 dark:divide-white/10 pt-3 border-t border-dashed border-stone-900/10 dark:border-white/10 animate-fade-in">
                  <div className="sm:pr-4 flex sm:block items-baseline justify-between">
                    <span className="text-2xs font-semibold text-stone-500 dark:text-stone-400 block">
                      {isEn ? 'Daily Energy (MER)' : 'Calorías diarias (MER)'}
                    </span>
                    <span className="tabular-nums text-sm sm:text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                      {result.mer} <span className="text-2xs font-normal text-stone-500">kcal/d</span>
                    </span>
                  </div>

                  <div className="sm:px-4 flex sm:block items-baseline justify-between">
                    <span className="text-2xs font-semibold text-stone-500 dark:text-stone-400 block">
                      {isEn ? 'Resting Energy (RER)' : 'Metabolismo basal (RER)'}
                    </span>
                    <span className="tabular-nums text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                      {result.rer} <span className="text-2xs font-normal text-stone-500">kcal</span>
                    </span>
                  </div>

                  <div className="sm:pl-4 flex sm:block items-baseline justify-between">
                    <span className="text-2xs font-semibold text-stone-500 dark:text-stone-400 block">
                      {isEn ? 'Metabolic Basis' : 'Base metabólica'}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                      {profile.neutered
                        ? (isEn ? 'Neutered' : 'Esterilizado')
                        : (isEn ? 'Intact' : 'Sin esterilizar')}
                      {' · '}
                      {profile.ageMonths
                        ? formatPetAge(profile.ageMonths, isEn)
                        : (isEn ? 'Adult' : 'Adulto')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </PageSheet>

        {/* Banner claro de modo ejemplo fuera del hero para máxima visibilidad */}
        {isProfileEmpty && (
          <div className={`${CARD} flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between no-print`}>
            <p className="text-sm font-semibold leading-snug text-stone-800 dark:text-stone-200">
              {isEn
                ? 'Demo preview (Boby) · Create your pet in 30 seconds to unlock weight, species, and personalized portions.'
                : 'Vista de ejemplo (Boby) · Crea tu mascota en 30 segundos para editar especie, peso y raciones personalizadas.'}
            </p>
            <button
              type="button"
              onClick={() => onOpenQuickCreatePet()}
              className={`${BTN} shrink-0`}
            >
              {isEn ? 'Create pet' : 'Crear mascota'}
            </button>
          </div>
        )}

      </div>

      <div className="min-w-0 space-y-4">
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 p-1 no-print" role="group" aria-label={isEn ? 'Calculator sections' : 'Secciones de calculadora'}>
          {([
            ['budget', activeDiet === 'barf' ? (isEn ? 'Cost' : 'Gasto') : isEn ? 'Bag & cost' : 'Saco y gasto'],
            ['biometrics', isEn ? 'Pet details' : 'Sus datos'],
            ['breed', isEn ? 'Breed & switch' : 'Raza y cambio']
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={calculatorSubTab === id}
              onClick={() => setCalculatorSubTab(id)}
              className={`min-h-11 rounded-xl px-1.5 text-sm font-bold leading-tight cursor-pointer transition-colors ${
                calculatorSubTab === id
                  ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-[0_2px_6px_rgba(68,48,20,0.22)]'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {label}
              {id === 'biometrics' && profile.isEstimatedProfile && !isProfileEmpty && (
                <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
        {/* 2. CONTENIDO DE LA PESTAÑA ACTIVA */}
        <div id="calculator-biometrics-box" className="no-print">
          {/* SUB-VISTA 1: PRESUPUESTO Y SACO (DISTILLED, CERO CARD-IN-CARD) */}
          {calculatorSubTab === 'budget' && (
            <div id="unified-food-calculator-section" className="animate-fade-in">
              <UnifiedFoodCalculator petName={profile.name} petType={profile.type} allergies={profile.allergies} result={result} diet={activeDiet} />
            </div>
          )}

          {/* SUB-VISTA 2: EDITOR BIOMÉTRICO LIMPIO (UNA SOLA SUPERFICIE, CERO CARD-IN-CARD) */}
          {calculatorSubTab === 'biometrics' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 ">
                <div>
                  <h2 className={H2}>
                    {isEn ? `${petLabel}’s details` : `Datos de ${petLabel}`}
                  </h2>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    {isEn ? 'The portion is calculated from these details.' : 'Con estos datos calculamos la porción.'}
                  </p>
                </div>
                {profile.isEstimatedProfile && !isProfileEmpty && (
                  <span className="text-sm font-bold text-amber-900 dark:text-amber-300">
                    {isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 xl:grid-cols-1 xl:gap-6">
                {/* Columna A: Foto + Nombre + Especie + Raza */}
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-16 rounded-2xl border border-stone-900/10 dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                      {profile.photoUrl && !photoLoadError ? (
                        <img
                          src={profile.photoUrl}
                          alt=""
                          onError={() => setPhotoLoadError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <FoodPicture foodId={profile.type === 'cat' ? 'gato' : 'perro'} className="h-full w-full" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <input
                        type="text"
                        value={profile.name}
                        readOnly={isProfileEmpty}
                        onClick={() => {
                          if (isProfileEmpty) onOpenQuickCreatePet(profile.type);
                        }}
                        onChange={e => {
                          if (isProfileEmpty) {
                            onOpenQuickCreatePet(profile.type);
                            return;
                          }
                          setProfile(prev => ({ ...prev, name: e.target.value }));
                        }}
                        placeholder={isEn ? 'Pet name' : 'Nombre de la mascota'}
                        aria-label={isEn ? 'Pet name' : 'Nombre de la mascota'}
                        className={`${FIELD} w-full font-bold`}
                      />

                      <div className="flex flex-wrap items-center gap-2.5">
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={onPhotoUpload}
                          className="hidden"
                          id="upload-pet-photo"
                        />
                        <label
                          htmlFor={isProfileEmpty ? undefined : 'upload-pet-photo'}
                          onClick={(e) => {
                            if (isProfileEmpty) {
                              e.preventDefault();
                              onOpenQuickCreatePet(profile.type);
                            }
                          }}
                          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
                        >
                          <Camera className="w-3 h-3 text-stone-500 dark:text-stone-400" />
                          {profile.photoUrl
                            ? (isEn ? 'Change photo' : 'Cambiar foto')
                            : (isEn ? 'Upload photo' : 'Subir foto')}
                        </label>
                        {profile.photoUrl && !isProfileEmpty && (
                          <button
                            type="button"
                            onClick={onRemovePhoto}
                            className="min-h-11 text-sm font-semibold text-rose-700 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> {isEn ? 'Remove' : 'Quitar'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onTypeChange('dog')}
                      className={`min-h-12 px-3 rounded-xl border text-base font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        profile.type === 'dog'
                          ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100 text-stone-900 dark:text-stone-100'
                          : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <FoodPicture foodId="perro" className="h-8 w-8" />{isEn ? 'Dog' : 'Perro'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onTypeChange('cat')}
                      className={`min-h-12 px-3 rounded-xl border text-base font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        profile.type === 'cat'
                          ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100 text-stone-900 dark:text-stone-100'
                          : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 hover:border-stone-500'
                      }`}
                    >
                      <FoodPicture foodId="gato" className="h-8 w-8" />{isEn ? 'Cat' : 'Gato'}
                    </button>
                  </div>

                  <select
                    value={profile.breedId}
                    onChange={e => {
                      if (isProfileEmpty) {
                        onOpenQuickCreatePet(profile.type);
                        return;
                      }
                      setProfile(prev => ({ ...prev, breedId: e.target.value }));
                    }}
                    aria-label={isEn ? 'Breed' : 'Raza'}
                    className={`${FIELD} w-full cursor-pointer`}
                  >
                    {!selectedBreedInfo && (
                      <option value={profile.breedId}>{isEn ? 'Mixed Breed' : 'Mestizo / Criollo'}</option>
                    )}
                    {availableBreeds.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name.includes(b.typicalWeight) ? b.name : `${b.name} (${b.typicalWeight})`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Columna B: Peso + Esterilizado + Edad/Actividad + Condición + Peso Meta */}
                <div className="space-y-5">
                  {/* Peso Actual + Esterilizado en la misma fila */}
                  <div className="space-y-1">
                    <label className="mb-1.5 block text-sm font-bold text-stone-800 dark:text-stone-200">
                      {isEn ? 'Current Weight & Status' : 'Peso Actual y Estado'}
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          readOnly={isProfileEmpty}
                          onClick={() => {
                            if (isProfileEmpty) onOpenQuickCreatePet(profile.type);
                          }}
                          value={weightInputText}
                          onChange={onWeightInputChange}
                          aria-label={isEn ? 'Current Weight' : 'Peso Actual'}
                          className={`${FIELD} w-22 text-center font-extrabold tabular-nums`}
                        />
                        <span className="text-base font-bold text-stone-700 dark:text-stone-300">{weightUnit(lang)}</span>
                        <button
                          type="button"
                          onClick={() => onWeightAdjust(isEn ? -1 : -0.5)}
                          aria-label={isEn ? 'Decrease weight' : 'Disminuir peso'}
                          className="h-12 w-12 rounded-xl border border-stone-300 dark:border-stone-600 text-xl font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:border-stone-900"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => onWeightAdjust(isEn ? 1 : 0.5)}
                          aria-label={isEn ? 'Increase weight' : 'Aumentar peso'}
                          className="h-12 w-12 rounded-xl border border-stone-300 dark:border-stone-600 text-xl font-bold text-stone-900 dark:text-stone-100 cursor-pointer hover:border-stone-900"
                        >
                          +
                        </button>
                      </div>

                      {!isProfileEmpty && (
                        <button
                          type="button"
                          onClick={() => setProfile(prev => ({ ...prev, neutered: !prev.neutered, isEstimatedProfile: false }))}
                          className={`min-h-12 px-4 rounded-xl border text-base font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            profile.neutered
                              ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100 text-stone-900 dark:text-stone-100'
                              : 'border-stone-900/15 dark:border-white/15 text-stone-700 dark:text-stone-300 hover:border-stone-500'
                          }`}
                        >
                          {profile.neutered
                            ? (isEn ? 'Neutered' : 'Esterilizado')
                            : (isEn ? 'Not neutered' : 'Sin esterilizar')}
                        </button>
                      )}
                    </div>
                    {weightValidationError && (
                      <p className="text-sm font-semibold text-rose-700 dark:text-rose-400">
                        {weightValidationError}
                      </p>
                    )}
                  </div>

                  {/* Edad (la actividad se elige junto a la ración) */}
                  {!isProfileEmpty && (
                    <div className="space-y-1">
                      <span className="mb-1.5 block text-sm font-bold text-stone-800 dark:text-stone-200">
                        {isEn ? 'Age' : 'Edad'}
                      </span>
                      <div>
                        {showBirthDate ? (
                          <BirthDateField
                            key={profile.id}
                            birthDate={profile.birthDate}
                            isEn={isEn}
                            onCommit={birthDate => setProfile(prev => ({ ...prev, birthDate, isEstimatedProfile: false }))}
                          />
                        ) : <select
                          value={currentAgeMonths}
                          onChange={e => {
                            const months = Number(e.target.value);
                            setProfile(prev => ({ ...prev, ...ageFieldsFromMonths(months), isEstimatedProfile: false }));
                          }}
                          aria-label={isEn ? 'Age' : 'Edad'}
                          className={`${FIELD} w-full min-w-0 cursor-pointer`}
                        >
                          {ageOptions.map(months => (
                            <option key={months} value={months}>
                              {formatPetAge(months, isEn)}
                            </option>
                          ))}
                        </select>}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-stone-700 dark:text-stone-300">
                        {hasExactBirthDate(profile) && (
                          <span>
                            {isEn ? `Current age: ${formatPetAge(currentAgeMonths, isEn)}` : `Edad actual: ${formatPetAge(currentAgeMonths, isEn)}`}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (!showBirthDate) {
                              setBirthDateOpenFor(profile.id);
                              return;
                            }
                            setBirthDateOpenFor(null);
                            if (profile.birthDate) {
                              setProfile(prev => ({ ...prev, birthDate: '', ...ageFieldsFromMonths(currentAgeMonths) }));
                            }
                          }}
                          className="min-h-11 font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 cursor-pointer"
                        >
                          {showBirthDate
                            ? (isEn ? 'I don’t know the date' : 'No sé la fecha')
                            : (isEn ? 'Use birth date' : 'Poner fecha de nacimiento')}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Condición Corporal + Peso Meta */}
                  {!isProfileEmpty && (
                    <div className="space-y-5">
                      <div className="space-y-1">
                        <span className="mb-1.5 block text-sm font-bold text-stone-800 dark:text-stone-200">
                          {isEn ? 'Body Condition' : 'Condición Corporal'}
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: 'underweight', es: 'Bajo peso', en: 'Underweight' },
                              { id: 'ideal', es: 'Ideal', en: 'Ideal' },
                              { id: 'overweight', es: 'Sobrepeso', en: 'Overweight' },
                            ] as const
                          ).map(opt => {
                            const active = (profile.condition || 'ideal') === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setProfile(prev => ({
                                    ...prev,
                                    condition: opt.id,
                                    isEstimatedProfile: false,
                                  }))
                                }
                                className={`min-h-12 px-1.5 rounded-xl border text-sm font-bold leading-tight transition-colors cursor-pointer text-center ${
                                  active
                                    ? 'border-stone-900 dark:border-stone-100 ring-1 ring-stone-900 dark:ring-stone-100 text-stone-900 dark:text-stone-100'
                                    : 'border-stone-900/15 dark:border-white/15 text-stone-700 dark:text-stone-300 hover:border-stone-500'
                                }`}
                              >
                                {isEn ? opt.en : opt.es}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor="ideal-weight-input"
                          className="mb-1.5 block text-sm font-bold text-stone-800 dark:text-stone-200"
                        >
                          {isEn ? 'Target Weight (optional)' : 'Peso Meta (opcional)'}
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            id="ideal-weight-input"
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            value={idealWeightInputText}
                            placeholder={String(displayWeightValue(suggestedIdealWeightKg, lang))}
                            onChange={e => {
                              const sanitized = sanitizeDecimalInput(e.target.value);
                              setIdealWeightInputText(sanitized);
                              if (!sanitized.trim()) {
                                setProfile(prev => ({ ...prev, idealWeightKg: undefined }));
                                return;
                              }
                              const parsed = parseDecimalInput(sanitized);
                              if (parsed !== null && parsed > 0) {
                                const kg = isEn ? lbToKg(parsed) : Number(parsed.toFixed(2));
                                setProfile(prev => ({ ...prev, idealWeightKg: kg }));
                              }
                            }}
                            className={`${FIELD} w-22 text-center font-extrabold tabular-nums`}
                          />
                          <span className="text-base font-bold text-stone-700 dark:text-stone-300">{weightUnit(lang)}</span>
                          {!isGrowingPet(profile) && <button
                            type="button"
                            onClick={() => {
                              setProfile(prev => ({ ...prev, idealWeightKg: suggestedIdealWeightKg }));
                              setIdealWeightInputText(String(displayWeightValue(suggestedIdealWeightKg, lang)));
                            }}
                            className="min-h-11 text-sm font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 cursor-pointer"
                          >
                            {isEn
                              ? `Suggest (${formatWeight(suggestedIdealWeightKg, lang)})`
                              : `Sugerir (${formatWeight(suggestedIdealWeightKg, lang)})`}
                          </button>}
                          {idealWeightInputText && (
                            <button
                              type="button"
                              onClick={() => {
                                setIdealWeightInputText('');
                                setProfile(prev => ({ ...prev, idealWeightKg: undefined }));
                              }}
                              className="min-h-11 text-sm font-semibold text-stone-700 dark:text-stone-300 underline underline-offset-4 cursor-pointer"
                            >
                              {isEn ? 'Auto' : 'Automático'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        if (isProfileEmpty || !activePet) {
                          onOpenQuickCreatePet(profile.type);
                          return;
                        }
                        const parsed = parseDecimalInput(weightInputText);
                        const resolvedKg = parsed !== null ? (isEn ? lbToKg(parsed) : Number(parsed.toFixed(2))) : null;
                        const err = validateWeightBySpecies(resolvedKg, profile.type, lang);
                        if (err || resolvedKg === null) {
                          setWeightValidationError(err);
                          return;
                        }
                        let resolvedIdealKg: number | undefined = undefined;
                        if (idealWeightInputText.trim()) {
                          const parsedIdeal = parseDecimalInput(idealWeightInputText);
                          const candidateIdealKg = parsedIdeal !== null
                            ? (isEn ? lbToKg(parsedIdeal) : Number(parsedIdeal.toFixed(2)))
                            : null;
                          const idealErr = validateWeightBySpecies(candidateIdealKg, profile.type, lang);
                          if (idealErr || candidateIdealKg === null) {
                            setWeightValidationError(idealErr);
                            return;
                          }
                          resolvedIdealKg = candidateIdealKg;
                        }
                        const updatedProfile: PetProfile = {
                          ...profile,
                          weightKg: resolvedKg,
                          idealWeightKg: resolvedIdealKg,
                          isEstimatedProfile: false,
                        };
                        setProfile(updatedProfile);
                        await onSavePet(updatedProfile);
                        setSaveSuccessMessage(isEn ? 'Profile saved!' : '¡Perfil guardado!');
                        setTimeout(() => setSaveSuccessMessage(null), 3000);
                      }}
                      disabled={isSavingPet}
                      className={`${BTN} min-h-14! w-full`}
                    >
                      {isProfileEmpty
                        ? (isEn ? '+ Register my real pet' : '+ Registrar mi mascota real')
                        : (isSavingPet
                            ? (isEn ? 'Saving...' : 'Guardando...')
                            : (isEn ? 'Save details' : 'Guardar datos'))}
                    </button>
                    {saveSuccessMessage && (
                      <span className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
                        {saveSuccessMessage}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-VISTA 3: NUTRICIÓN POR RAZA + REGLA DE LOS 7 DÍAS */}
          {calculatorSubTab === 'breed' && (
            <div className="space-y-9 animate-fade-in">
              {selectedBreedInfo && (
                <section>
                  <h2 className={H2}>{isEn ? 'Food for this breed' : 'Comida para su raza'}</h2>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">{selectedBreedInfo.name} · {isEn ? 'based on' : 'según'} FEDIAF / NRC</p>
                  {allergyRisk('', profile.allergies) && (
                    <p role="alert" className="mt-3 rounded-2xl bg-[#fde8e6] dark:bg-[#3d1916] px-4 py-3 text-sm leading-snug text-[#7f1610] dark:text-[#ffc9c2]">
                      <strong>{isEn ? `${petLabel} has an allergy: ${profile.allergies}.` : `${petLabel} tiene alergia: ${profile.allergies}.`}</strong>{' '}
                      {isEn
                        ? 'We removed the brands that name it. Many bags contain it without saying so on the front: read all the ingredients before buying.'
                        : 'Quitamos las marcas que la nombran. Muchos sacos la llevan sin decirlo al frente: lee todos los ingredientes antes de comprar.'}
                    </p>
                  )}
                  <ul className="mt-3 space-y-3">
                    {selectedBreedInfo.recommendedFoodTypes.map((tier, idx) => {
                      const brands = tier.brands.filter(brand => allergyRisk(brand, profile.allergies) !== 'mentions');
                      if (brands.length === 0) return null;
                      const isSuper = tier.tier.includes('Súper Premium') || tier.tier.includes('Super Premium');
                      return (
                        <li key={idx} className={`${CARD} p-4`}>
                          <div className="flex items-center gap-3">
                            <FoodPicture foodId={isSuper ? 'bolsa_super' : 'bolsa_valor'} className="h-16 w-16 shrink-0" />
                            <div className="min-w-0">
                              <h3 className="font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">
                                {isSuper ? (isEn ? 'Super premium' : 'Súper premium') : (isEn ? 'Best value' : 'Calidad-precio')}
                              </h3>
                              <p className="mt-0.5 text-sm font-semibold leading-snug text-stone-800 dark:text-stone-200">{brands.join(', ')}</p>
                            </div>
                          </div>
                          {allergyRisk(tier.why, profile.allergies) !== 'mentions' && (
                            <p className="mt-3 text-base leading-relaxed text-stone-700 dark:text-stone-300">{tier.why}</p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              <FoodTransitionGuide
                petName={profile.name}
                petType={profile.type}
              />
            </div>
          )}
        </div>
        <div className="no-print">
          <button
            type="button"
            onClick={() => setShowTimeline((prev) => !prev)}
            aria-expanded={showTimeline}
            className={`${CARD} flex min-h-14 w-full items-center justify-between px-4 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer`}
          >
            <span className="inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-stone-900 dark:text-emerald-400" />
              <span>{isEn ? 'Recent activity' : 'Actividad reciente'}</span>
            </span>
            <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform ${showTimeline ? 'rotate-180' : ''}`} />
          </button>
          {showTimeline && (
            <div className="mt-2 animate-fade-in">
              <PetHealthTimeline profile={profile} onSelectTab={onSelectTab} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

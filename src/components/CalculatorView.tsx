import React, { useState } from 'react';
import {
  Camera,
  Trash2,
  MessageCircle,
  Award,
  ChevronRight,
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
  displayPortionValue,
  formatWeight,
  formatWaterRange,
  lbToKg,
  portionUnit,
  weightUnit,
  sanitizeDecimalInput,
  parseDecimalInput,
  validateWeightBySpecies
} from '../utils/units';
import { BirthDateField } from './BirthDateField';
import { AGE_OPTIONS_MONTHS, ageFieldsFromMonths, formatPetAge, hasExactBirthDate, isGrowingPet } from '../utils/petAge';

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
  const pUnit = portionUnit(lang);
  const kibbleDaily = result.kibbleDailyGrams;
  const barfDaily = result.barfBreakdown?.totalGrams || Math.round(kibbleDaily * 2.1);
  const mixedKibble = Math.round(kibbleDaily * 0.5);
  const mixedFresh = Math.round(barfDaily * 0.5);
  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showMobileTimeline, setShowMobileTimeline] = useState(false);

  const currentAgeMonths = profile.ageMonths ?? 24;
  const [birthDateOpenFor, setBirthDateOpenFor] = useState<string | null>(null);
  const showBirthDate = hasExactBirthDate(profile) || birthDateOpenFor === profile.id;
  const ageOptions = AGE_OPTIONS_MONTHS.includes(currentAgeMonths)
    ? AGE_OPTIONS_MONTHS
    : [...AGE_OPTIONS_MONTHS, currentAgeMonths].sort((a, b) => a - b);

  return (
    <div className="w-full animate-fade-in flex flex-col xl:flex-row items-start gap-5">
      {/* COLUMNA PRINCIPAL FLUIDA (Móvil 100% · Desktop equilibrado junto al rail derecho) */}
      <div className="flex-1 min-w-0 w-full space-y-4">
        {/* 1. IDEA B: CABECERA VERDE DELGADA (#143826) + CUERPO BLANCO COMPACTO + PESTAÑAS INTEGRADAS */}
        <section
          id="print-pet-sheet"
          className="overflow-hidden rounded-2xl bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 shadow-2xs"
        >
          {/* Franja superior verde bosque delgada (~56px): solo identidad + acciones */}
          <div className="bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/20 overflow-hidden shrink-0 flex items-center justify-center">
                {profile.photoUrl && !photoLoadError ? (
                  <img
                    src={profile.photoUrl}
                    alt=""
                    onError={() => setPhotoLoadError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl" aria-hidden="true">
                    {profile.type === 'dog' ? '🐶' : '🐱'}
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <h1 className="font-editorial text-lg sm:text-xl font-semibold text-white leading-tight">
                    {profile.name || (isEn ? 'My Pet' : 'Mi Mascota')}
                  </h1>
                  {isProfileEmpty && (
                    <span className="text-2xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/30">
                      {isEn ? 'Demo preview' : 'Vista de ejemplo'}
                    </span>
                  )}
                  {(profile.isEstimatedProfile || isProfileEmpty) && (
                    <button
                      type="button"
                      onClick={onOpenBiometricsEditor}
                      className="inline-flex items-center gap-1 text-2xs font-semibold px-2 py-0.5 rounded-full bg-white/12 hover:bg-white/20 text-amber-200 border border-white/15 transition-colors cursor-pointer"
                    >
                      <span>{isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
                <p className="text-2xs sm:text-xs text-emerald-100/85 leading-snug">
                  {selectedBreedInfo ? selectedBreedInfo.name : (isEn ? 'Mixed Breed' : 'Mestizo / Criollo')}
                  {' · '}
                  <strong className="font-tabular text-white font-semibold whitespace-nowrap">{formatWeight(profile.weightKg, lang)}</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
              <button
                type="button"
                onClick={onOpenShareModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 fill-current text-[#25D366]" />
                <span>{isEn ? 'Share Profile' : 'Compartir Ficha'}</span>
              </button>
            </div>
          </div>

          {/* Cuerpo blanco compacto: Protagonista único + calorías y agua en línea */}
          <div className="px-4 sm:px-6 pt-4 pb-4 space-y-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-2xs font-mono font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                  <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>
                    {isEn ? 'Official Daily Ration · FEDIAF / NRC' : 'Ración Diaria Oficial · FEDIAF / NRC'}
                  </span>
                </div>

                {activeDiet === 'kibble' && (
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-tabular text-4xl sm:text-[44px] font-black tracking-tight text-[#143826] dark:text-emerald-300 leading-none">
                        {displayPortionValue(kibbleDaily, lang)}
                      </span>
                      <span className="text-base font-bold text-stone-600 dark:text-stone-300">
                        {pUnit} / {isEn ? 'day' : 'día'}
                      </span>
                      <span className="font-editorial italic text-sm sm:text-base text-stone-500 dark:text-stone-400">
                        {isEn ? 'dry kibble' : 'de croquetas'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {isEn
                        ? `Split into ${result.mealsPerDay} meals of ${displayPortionValue(result.gramsPerMeal, lang)} ${pUnit}`
                        : `Dividido en ${result.mealsPerDay} tomas de ${result.gramsPerMeal} ${pUnit}`}
                    </p>
                  </div>
                )}

                {activeDiet === 'mixed' && (
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="font-tabular text-3xl sm:text-4xl font-black tracking-tight text-[#143826] dark:text-emerald-300 leading-none">
                        {displayPortionValue(mixedKibble, lang)} {pUnit}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-stone-500 dark:text-stone-400">
                        {isEn ? 'kibble +' : 'croquetas +'}
                      </span>
                      <span className="font-tabular text-3xl sm:text-4xl font-black tracking-tight text-emerald-700 dark:text-amber-300 leading-none">
                        {displayPortionValue(mixedFresh, lang)} {pUnit}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-stone-500 dark:text-stone-400">
                        {isEn ? 'fresh / day' : 'natural / día'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {isEn ? 'Balanced 50 / 50 mixed ration' : 'Combinación balanceada 50 / 50 diaria'}
                    </p>
                  </div>
                )}

                {activeDiet === 'barf' && (
                  <div>
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-tabular text-4xl sm:text-[44px] font-black tracking-tight text-[#143826] dark:text-emerald-300 leading-none">
                        {displayPortionValue(barfDaily, lang)}
                      </span>
                      <span className="text-base font-bold text-stone-600 dark:text-stone-300">
                        {pUnit} / {isEn ? 'day' : 'día'}
                      </span>
                      <span className="font-editorial italic text-sm sm:text-base text-stone-500 dark:text-stone-400">
                        {isEn ? '100% raw / BARF' : 'dieta natural BARF'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                      {isEn
                        ? `Split into ${result.mealsPerDay} meals of ${displayPortionValue(Math.round(barfDaily / result.mealsPerDay), lang)} ${pUnit}`
                        : `Dividido en ${result.mealsPerDay} tomas de ${Math.round(barfDaily / result.mealsPerDay)} ${pUnit}`}
                    </p>
                  </div>
                )}
              </div>

              {/* Selector de dieta limpio sobre superficie clara */}
              <div className="inline-grid grid-cols-3 gap-1 p-1 rounded-xl bg-stone-100 dark:bg-stone-800/90 border border-stone-900/8 dark:border-white/10 self-start md:self-auto shrink-0 no-print">
                {(['kibble', 'mixed', 'barf'] as const).map((dietOpt) => {
                  const isSelected = activeDiet === dietOpt;
                  const label =
                    dietOpt === 'kibble'
                      ? (isEn ? 'Kibble' : 'Croquetas')
                      : dietOpt === 'mixed'
                        ? (isEn ? 'Mixed' : 'Mixta')
                        : 'BARF';
                  return (
                    <button
                      key={dietOpt}
                      type="button"
                      onClick={() => onDietSelectGlobal(dietOpt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#143826] text-white shadow-2xs'
                          : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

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
                    <span className="text-2xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {isEn ? 'Daily water:' : 'Agua diaria:'}
                    </span>
                    <span className="font-tabular text-sm font-extrabold text-stone-900 dark:text-stone-100">
                      {waterRange.text} <span className="text-xs font-medium text-stone-500 dark:text-stone-400">{waterRange.unit}</span>
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowTechnicalDetails((prev) => !prev)}
                  aria-expanded={showTechnicalDetails}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-[#143826] dark:hover:text-emerald-300 transition-colors cursor-pointer no-print"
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
                    <span className="text-2xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                      {isEn ? 'Daily Energy (MER)' : 'Calorías diarias (MER)'}
                    </span>
                    <span className="font-tabular text-sm sm:text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                      {result.mer} <span className="text-2xs font-normal text-stone-500">kcal/d</span>
                    </span>
                  </div>

                  <div className="sm:px-4 flex sm:block items-baseline justify-between">
                    <span className="text-2xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
                      {isEn ? 'Resting Energy (RER)' : 'Metabolismo basal (RER)'}
                    </span>
                    <span className="font-tabular text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                      {result.rer} <span className="text-2xs font-normal text-stone-500">kcal</span>
                    </span>
                  </div>

                  <div className="sm:pl-4 flex sm:block items-baseline justify-between">
                    <span className="text-2xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block">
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

          {/* Barra de 3 pestañas integrada: pills en wrap en móvil (sin scroll ni cortes) y underline en sm+ */}
          <nav
            aria-label={isEn ? 'Calculator sections' : 'Secciones de calculadora'}
            className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-7 px-3.5 py-2.5 sm:px-6 sm:py-0 bg-stone-50/90 dark:bg-stone-900/60 border-t border-stone-900/8 dark:border-white/10 no-print"
          >
            <button
              type="button"
              onClick={() => setCalculatorSubTab('budget')}
              className={`px-3 py-1.5 sm:px-0 sm:py-3 rounded-xl sm:rounded-none text-xs sm:text-sm font-bold whitespace-nowrap border sm:border-0 sm:border-b-2 transition-colors cursor-pointer ${
                calculatorSubTab === 'budget'
                  ? 'bg-[#143826] text-white border-[#143826] sm:bg-transparent sm:border-[#143826] dark:sm:border-emerald-400 sm:text-[#143826] dark:sm:text-emerald-300'
                  : 'bg-white dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 sm:bg-transparent sm:dark:bg-transparent sm:border-transparent sm:text-stone-500 sm:dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span className="sm:hidden">{isEn ? 'Bag & Budget' : 'Presupuesto'}</span>
              <span className="hidden sm:inline">{isEn ? 'Bag & Budget' : 'Presupuesto y saco'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCalculatorSubTab('biometrics')}
              className={`px-3 py-1.5 sm:px-0 sm:py-3 rounded-xl sm:rounded-none text-xs sm:text-sm font-bold whitespace-nowrap border sm:border-0 sm:border-b-2 transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                calculatorSubTab === 'biometrics'
                  ? 'bg-[#143826] text-white border-[#143826] sm:bg-transparent sm:border-[#143826] dark:sm:border-emerald-400 sm:text-[#143826] dark:sm:text-emerald-300'
                  : 'bg-white dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 sm:bg-transparent sm:dark:bg-transparent sm:border-transparent sm:text-stone-500 sm:dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span className="sm:hidden">{isEn ? 'Pet Profile' : 'Biometría'}</span>
              <span className="hidden sm:inline">{isEn ? 'Adjust Pet Profile' : 'Ajustar perfil biométrico'}</span>
              {profile.isEstimatedProfile && !isProfileEmpty && (
                <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setCalculatorSubTab('breed')}
              className={`px-3 py-1.5 sm:px-0 sm:py-3 rounded-xl sm:rounded-none text-xs sm:text-sm font-bold whitespace-nowrap border sm:border-0 sm:border-b-2 transition-colors cursor-pointer ${
                calculatorSubTab === 'breed'
                  ? 'bg-[#143826] text-white border-[#143826] sm:bg-transparent sm:border-[#143826] dark:sm:border-emerald-400 sm:text-[#143826] dark:sm:text-emerald-300'
                  : 'bg-white dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 sm:bg-transparent sm:dark:bg-transparent sm:border-transparent sm:text-stone-500 sm:dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <span className="sm:hidden">{isEn ? 'Breed & Guide' : 'Raza y guía'}</span>
              <span className="hidden sm:inline">{isEn ? 'Breed & 7-Day Transition' : 'Raza y transición (7 días)'}</span>
            </button>
          </nav>
        </section>

        {/* Banner claro de modo ejemplo fuera del hero para máxima visibilidad */}
        {isProfileEmpty && (
          <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 no-print">
            <p className="text-xs font-semibold text-amber-900 dark:text-amber-200 leading-snug">
              {isEn
                ? 'Demo preview (Boby) · Create your pet in 30 seconds to unlock weight, species, and personalized portions.'
                : 'Vista de ejemplo (Boby) · Crea tu mascota en 30 segundos para editar especie, peso y raciones personalizadas.'}
            </p>
            <button
              type="button"
              onClick={() => onOpenQuickCreatePet()}
              className="px-3.5 py-1.5 rounded-lg bg-[#143826] hover:bg-[#1a4a32] text-white text-xs font-bold shrink-0 self-start sm:self-auto cursor-pointer transition-colors"
            >
              {isEn ? 'Create pet' : 'Crear mascota'}
            </button>
          </div>
        )}

        {/* 2. CONTENIDO DE LA PESTAÑA ACTIVA */}
        <div id="calculator-biometrics-box" className="no-print">
          {/* SUB-VISTA 1: PRESUPUESTO Y SACO (DISTILLED, CERO CARD-IN-CARD) */}
          {calculatorSubTab === 'budget' && (
            <div id="unified-food-calculator-section" className="animate-fade-in">
              <UnifiedFoodCalculator
                distilled
                kibbleDailyGrams={result.kibbleDailyGrams}
                barfDailyGrams={barfDaily}
                petName={profile.name}
                petType={profile.type}
                selectedDiet={activeDiet}
                onDietChange={onDietSelectGlobal}
              />
            </div>
          )}

          {/* SUB-VISTA 2: EDITOR BIOMÉTRICO LIMPIO (UNA SOLA SUPERFICIE, CERO CARD-IN-CARD) */}
          {calculatorSubTab === 'biometrics' && (
            <div className="bg-white/95 dark:bg-stone-900/90 border border-stone-900/10 dark:border-white/10 rounded-2xl p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-900/8 dark:border-white/10">
                <div>
                  <h2 className="font-heading font-extrabold text-sm sm:text-base text-stone-900 dark:text-stone-100 leading-tight">
                    {isEn ? 'Biometric & Metabolic Profile' : 'Perfil Biométrico y Metabólico'}
                  </h2>
                  <p className="text-2xs sm:text-xs text-stone-500 dark:text-stone-400">
                    {isEn ? `Adjust ${profile.name}’s real physiological data` : `Ajusta los datos fisiológicos reales de ${profile.name}`}
                  </p>
                </div>
                {profile.isEstimatedProfile && !isProfileEmpty && (
                  <span className="text-2xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                    {isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-5">
                {/* Columna A: Foto + Nombre + Especie + Raza */}
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-900/10 dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                      {profile.photoUrl && !photoLoadError ? (
                        <img
                          src={profile.photoUrl}
                          alt=""
                          onError={() => setPhotoLoadError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xl" aria-hidden="true">
                          {profile.type === 'dog' ? '🐶' : '🐱'}
                        </span>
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
                        className="w-full px-3 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-bold text-stone-900 dark:text-stone-100 text-sm"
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
                          className="inline-flex items-center gap-1 text-2xs font-bold text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 transition-colors cursor-pointer"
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
                            className="text-2xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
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
                      className={`py-1.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        profile.type === 'dog'
                          ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                          : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 bg-transparent hover:bg-stone-50 dark:hover:bg-stone-800'
                      }`}
                    >
                      <span>{isEn ? '🐶 Dog' : '🐶 Perro'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onTypeChange('cat')}
                      className={`py-1.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        profile.type === 'cat'
                          ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                          : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 bg-transparent hover:bg-stone-50 dark:hover:bg-stone-800'
                      }`}
                    >
                      <span>{isEn ? '🐱 Cat' : '🐱 Gato'}</span>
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
                    className="w-full px-3 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold text-stone-800 dark:text-stone-100 text-xs cursor-pointer"
                  >
                    {!selectedBreedInfo && (
                      <option value={profile.breedId}>{isEn ? 'Mixed Breed' : 'Mestizo / Criollo'}</option>
                    )}
                    {availableBreeds.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.typicalWeight})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Columna B: Peso + Esterilizado + Edad/Actividad + Condición + Peso Meta */}
                <div className="space-y-3">
                  {/* Peso Actual + Esterilizado en la misma fila */}
                  <div className="space-y-1">
                    <label className="block text-2xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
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
                          className="w-20 px-2.5 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 font-extrabold font-tabular text-sm text-center bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
                        />
                        <span className="text-xs font-bold text-stone-500">{weightUnit(lang)}</span>
                        <button
                          type="button"
                          onClick={() => onWeightAdjust(isEn ? -1 : -0.5)}
                          aria-label={isEn ? 'Decrease weight' : 'Disminuir peso'}
                          className="w-8 h-8 rounded-lg border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-800 hover:bg-stone-100 font-black text-sm cursor-pointer"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => onWeightAdjust(isEn ? 1 : 0.5)}
                          aria-label={isEn ? 'Increase weight' : 'Aumentar peso'}
                          className="w-8 h-8 rounded-lg border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-800 hover:bg-stone-100 font-black text-sm cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {!isProfileEmpty && (
                        <button
                          type="button"
                          onClick={() => setProfile(prev => ({ ...prev, neutered: !prev.neutered, isEstimatedProfile: false }))}
                          className={`ml-auto px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            profile.neutered
                              ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                              : 'border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'
                          }`}
                        >
                          {profile.neutered
                            ? (isEn ? '✓ Neutered' : '✓ Esterilizado')
                            : (isEn ? 'Not neutered' : 'Sin esterilizar')}
                        </button>
                      )}
                    </div>
                    {weightValidationError && (
                      <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                        {weightValidationError}
                      </p>
                    )}
                  </div>

                  {/* Edad + Actividad en 2 columnas */}
                  {!isProfileEmpty && (
                    <div className="space-y-1">
                      <span className="block text-2xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                        {isEn ? 'Age & Activity' : 'Edad y Actividad'}
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-xs">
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
                          className="px-2.5 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
                        >
                          {ageOptions.map(months => (
                            <option key={months} value={months}>
                              {formatPetAge(months, isEn)}
                            </option>
                          ))}
                        </select>}

                        <select
                          value={profile.activity || 'moderate'}
                          onChange={e => setProfile(prev => ({ ...prev, activity: e.target.value as PetProfile['activity'], isEstimatedProfile: false }))}
                          aria-label={isEn ? 'Activity level' : 'Nivel de actividad'}
                          className="px-2.5 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
                        >
                          <option value="low">{isEn ? 'Calm' : 'Tranquilo'}</option>
                          <option value="moderate">{isEn ? 'Moderate' : 'Moderado'}</option>
                          <option value="high">{isEn ? 'Very Active' : 'Muy Activo'}</option>
                        </select>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-2xs text-stone-600 dark:text-stone-300">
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
                          className="py-1 font-bold text-[#143826] dark:text-emerald-400 underline cursor-pointer"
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
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <span className="block text-2xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                          {isEn ? 'Body Condition' : 'Condición Corporal'}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 text-xs">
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
                                className={`px-2 py-1.5 rounded-xl border font-bold transition-colors cursor-pointer text-center ${
                                  active
                                    ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                                    : 'border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800'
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
                          className="block text-2xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400"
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
                            className="w-20 px-2.5 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 font-extrabold font-tabular text-sm text-center bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
                          />
                          <span className="text-xs font-bold text-stone-500">{weightUnit(lang)}</span>
                          {!isGrowingPet(profile) && <button
                            type="button"
                            onClick={() => {
                              setProfile(prev => ({ ...prev, idealWeightKg: suggestedIdealWeightKg }));
                              setIdealWeightInputText(String(displayWeightValue(suggestedIdealWeightKg, lang)));
                            }}
                            className="text-2xs font-bold text-[#143826] dark:text-emerald-400 hover:underline cursor-pointer"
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
                              className="text-2xs font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline cursor-pointer"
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
                      className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      {isProfileEmpty
                        ? (isEn ? '+ Register my real pet' : '+ Registrar mi mascota real')
                        : (isSavingPet
                            ? (isEn ? 'Saving...' : 'Guardando...')
                            : (isEn ? 'Save Biometric Data' : 'Guardar Datos Biométricos'))}
                    </button>
                    {saveSuccessMessage && (
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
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
            <div className="space-y-4 animate-fade-in">
              {selectedBreedInfo && (
                <div className="bg-white/95 dark:bg-stone-900/90 border border-stone-900/10 dark:border-white/10 rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-900/8 dark:border-white/10">
                    <h3 className="font-heading font-extrabold text-sm sm:text-base text-stone-900 dark:text-stone-100">
                      {isEn ? 'Breed-Specific Nutrition · ' : 'Nutrición Específica · '}
                      <span className="text-emerald-700 dark:text-emerald-400">{selectedBreedInfo.name}</span>
                    </h3>
                    <span className="text-2xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      FEDIAF / NRC
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:divide-x divide-stone-900/10 dark:divide-white/10">
                    {selectedBreedInfo.recommendedFoodTypes.map((tier, idx) => {
                      const isSuper = tier.tier.includes('Súper Premium') || tier.tier.includes('Super Premium');
                      return (
                        <div
                          key={idx}
                          className={`space-y-2.5 ${idx > 0 ? 'md:pl-5 pt-4 md:pt-0 border-t md:border-t-0 border-stone-900/8 dark:border-white/10' : ''}`}
                        >
                          <span
                            className={`inline-block text-2xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              isSuper
                                ? 'bg-[#143826] text-white'
                                : 'bg-stone-200 dark:bg-stone-800 text-stone-800 dark:text-stone-200'
                            }`}
                          >
                            {isSuper
                              ? (isEn ? '★ Super Premium' : '★ Súper Premium')
                              : (isEn ? '⚖ Best Value' : '⚖ Calidad-Precio')}
                          </span>
                          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-prose">
                            {tier.why}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {tier.brands.map((brand, bIdx) => (
                              <span
                                key={bIdx}
                                className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-2xs font-bold text-stone-800 dark:text-stone-200"
                              >
                                {brand}
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <FoodTransitionGuide
                petName={profile.name}
                petType={profile.type}
              />
            </div>
          )}
        </div>
        {/* Revelación progresiva de Salud & Actividad en móvil/tablet (< xl) */}
        <div className="xl:hidden no-print">
          <button
            type="button"
            onClick={() => setShowMobileTimeline((prev) => !prev)}
            aria-expanded={showMobileTimeline}
            className="w-full px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 flex items-center justify-between text-xs font-bold text-stone-800 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-900/80 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#143826] dark:text-emerald-400" />
              <span>{isEn ? 'Health & Recent Activity' : 'Salud & Actividad reciente'}</span>
            </span>
            <ChevronDown className={`w-4 h-4 text-stone-500 transition-transform ${showMobileTimeline ? 'rotate-180' : ''}`} />
          </button>
          {showMobileTimeline && (
            <div className="mt-2 animate-fade-in">
              <PetHealthTimeline profile={profile} onSelectTab={onSelectTab} />
            </div>
          )}
        </div>
      </div>

      {/* RAIL DERECHO EN PANTALLAS GRANDES: MEDIDOR RADIAL + TIMELINE COMPACTO */}
      <aside className="hidden xl:block w-72 shrink-0 xl:sticky xl:top-0">
        <PetHealthTimeline profile={profile} onSelectTab={onSelectTab} />
      </aside>
    </div>
  );
};

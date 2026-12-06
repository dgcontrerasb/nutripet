import React, { useState, useEffect } from 'react';
import { PetProfile, CalculationResult, AppTab, DietType } from '../types';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { POPULAR_BREEDS, getSuggestedIdealWeight } from '../data';
import { getLocalizedBreed } from '../i18n/breedsEn';
import {
  displayWeightValue,
  displayPortionValue,
  formatWaterRange,
  portionUnit,
  weightUnit
} from '../utils/units';
import {
  Scale,
  Sparkles,
  Droplets,
  Flame,
  Activity,
  ChevronRight,
  ShieldCheck,
  Heart,
  Calendar,
  CheckCircle2,
  Clock,
  Utensils
} from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';
import { RadialHealthGauge } from './RadialHealthGauge';

interface Props {
  profile: PetProfile;
  result: CalculationResult;
  onSelectTab?: (tab: AppTab) => void;
  onEditBiometrics?: () => void;
  className?: string;
}

export const PetProfileHUD: React.FC<Props> = ({
  profile,
  result,
  onSelectTab,
  onEditBiometrics,
  className = ''
}) => {
  const isDog = profile.type === 'dog';
  const { activePet } = usePets();
  const { lang, isEn } = useLanguage();
  const isDemoPet = !activePet || profile.id === 'demo_pet_otb' || profile.id === 'defaultpet';
  const [imgError, setImgError] = useState<boolean>(false);
  useEffect(() => {
    setImgError(false);
  }, [profile.photoUrl]);
  const [hudDiet, setHudDiet] = useState<DietType>(
    profile.diet === 'barf' ? 'barf' : profile.diet === 'mixed' ? 'mixed' : 'kibble'
  );

  // Información de Raza y Pesos Clínicos
  const selectedBreedInfo = getLocalizedBreed(
    POPULAR_BREEDS.find(b => b.id === profile.breedId),
    lang
  );
  const breedDisplayName = selectedBreedInfo
    ? selectedBreedInfo.name
    : (profile.breedCustom || (isEn ? 'Registered Breed' : 'Raza Certificada'));
  const suggestedIdeal = getSuggestedIdealWeight(profile);
  const targetWeightKg = Number((profile.idealWeightKg || suggestedIdeal || profile.weightKg || 1).toFixed(1));
  const currentWeightKg = Number((profile.weightKg || 0).toFixed(1));

  const targetWeightDisplay = displayWeightValue(targetWeightKg, lang);
  const currentWeightDisplay = displayWeightValue(currentWeightKg, lang);
  const wUnit = weightUnit(lang);
  const pUnit = portionUnit(lang);
  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);

  // Diferencia y Score de Salud Biométrico
  const weightDiffKg = Number((currentWeightKg - targetWeightKg).toFixed(1));
  const weightDiffDisplay = Number((currentWeightDisplay - targetWeightDisplay).toFixed(1));
  const deviationRatio = targetWeightKg > 0 ? Math.abs(weightDiffKg) / targetWeightKg : 0;
  const healthScorePercentage = Math.round(Math.max(25, Math.min(100, (1 - deviationRatio) * 100)));

  // Gramajes oficiales limpios
  const safeKibble = result.kibbleDailyGrams;
  const safeBarf = result.barfBreakdown?.totalGrams || Math.round(safeKibble * 2.1);
  const mixedKibble = Math.round(safeKibble * 0.5);
  const mixedFresh = Math.round(safeBarf * 0.5);

  // Diagnóstico Clínico Dinámico
  const getConditionMeta = () => {
    if (weightDiffKg > targetWeightKg * 0.05) {
      return {
        text: isEn
          ? `Overweight (+${Math.abs(weightDiffDisplay)} ${wUnit})`
          : `Sobrepeso (+${Math.abs(weightDiffDisplay)} ${wUnit})`,
        badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200',
        barColor: 'bg-amber-500',
        scheme: 'amber' as const
      };
    }
    if (weightDiffKg < -(targetWeightKg * 0.05)) {
      return {
        text: isEn
          ? `Underweight (${weightDiffDisplay} ${wUnit})`
          : `Bajo peso (${weightDiffDisplay} ${wUnit})`,
        badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200',
        barColor: 'bg-blue-500',
        scheme: 'blue' as const
      };
    }
    return {
      text: isEn ? 'Healthy Optimal Weight' : 'Peso Óptimo Saludable',
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200',
      barColor: 'bg-emerald-500',
      scheme: 'forest' as const
    };
  };

  const conditionMeta = getConditionMeta();

  return (
    <aside className={`w-full space-y-4 no-print select-none ${className}`}>
      <div id="pet-profile-hud-card" className="bg-white/95 dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-3xl p-5 shadow-sm space-y-4 transition-all">

        {/* 1. CABECERA: PASAPORTE CLÍNICO CON FOTO, STATUS Y MICROCHIP */}
        <div id="pet-hud-identity-header" className="relative pb-4 border-b border-stone-100 dark:border-stone-800 flex items-start gap-3.5">
          <div className="relative">
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-stone-100 dark:bg-stone-800 border-2 border-emerald-500/30 overflow-hidden flex items-center justify-center shrink-0 shadow-md">
              {profile.photoUrl && !imgError ? (
                <img
                  src={profile.photoUrl}
                  alt=""
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl" aria-hidden="true">{isDog ? '🐶' : '🐱'}</span>
              )}
            </div>
            <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-black shadow-xs">
              ✓
            </span>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="font-heading font-black text-lg text-stone-900 dark:text-stone-100 truncate leading-tight">
                  {profile.name || (isEn ? 'My Pet' : 'Mi Mascota')}
                </h2>
                {isDemoPet && (
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                    {isEn ? 'Demo preview' : 'Vista de ejemplo'}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shrink-0">
                {isDog ? (isEn ? 'Canine' : 'Canino') : (isEn ? 'Feline' : 'Felino')}
              </span>
            </div>

            <p className="text-xs font-semibold text-stone-600 dark:text-stone-400 truncate">
              {breedDisplayName}
            </p>

            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 flex-wrap">
              <span className="inline-flex items-center gap-1 font-semibold text-stone-700 dark:text-stone-300">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                {profile.neutered
                  ? (isEn ? 'Spayed/Neutered' : 'Esterilizado')
                  : (isEn ? 'Not neutered' : 'Sin esterilizar')}
              </span>
              <span>•</span>
              <span>
                {profile.ageMonths
                  ? (isEn ? `${Math.floor(profile.ageMonths / 12)} yrs` : `${Math.floor(profile.ageMonths / 12)} años`)
                  : (isEn ? 'Adult' : 'Adulto')}
              </span>
              <span>•</span>
              <span className="capitalize">
                {(() => {
                  const act = String(profile.activity || '').toLowerCase();
                  if (act === 'high' || act === 'active' || act === 'intense') return isEn ? 'Very Active' : 'Muy Activo';
                  if (act === 'sedentary' || act === 'low' || act === 'calm') return isEn ? 'Calm' : 'Tranquilo';
                  return isEn ? 'Moderate' : 'Moderado';
                })()}
              </span>
            </div>

            {(profile.isEstimatedProfile || isDemoPet) && (
              <button
                type="button"
                onClick={() => {
                  if (isDemoPet) {
                    window.dispatchEvent(new Event('nutripet_open_add_pet'));
                  } else if (onEditBiometrics) {
                    onEditBiometrics();
                  } else if (onSelectTab) {
                    onSelectTab('calculator');
                  }
                }}
                className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-950/80 border border-amber-200/80 dark:border-amber-800/60 px-2 py-0.5 rounded-full transition-colors cursor-pointer"
              >
                <span>{isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* 2. TERMÓMETRO VISUAL: CONDICIÓN CORPORAL & COMPARATIVA DE PESO */}
        <div className="p-3.5 rounded-2xl bg-stone-50/80 dark:bg-stone-850/60 border border-stone-200/70 dark:border-stone-800 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1">
              <Scale className="w-3.5 h-3.5 text-emerald-600" />
              {isEn ? 'Weight Curve' : 'Curva de Peso'}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${conditionMeta.badge}`}>
              {conditionMeta.text}
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl font-black text-stone-900 dark:text-stone-100 font-tabular">
                {currentWeightDisplay} <span className="text-xs font-normal text-stone-500">{wUnit}</span>
              </span>
              <span className="text-[10px] text-stone-400 block">{isEn ? 'Current Weight' : 'Peso Actual'}</span>
            </div>
            <div className="text-right">
              <span className="text-sm font-bold text-stone-700 dark:text-stone-300 font-tabular">
                {targetWeightDisplay} <span className="text-[10px] font-normal text-stone-500">{wUnit}</span>
              </span>
              <span className="text-[10px] text-stone-400 block">{isEn ? 'Ideal Target Weight' : 'Peso Objetivo Ideal'}</span>
            </div>
          </div>

          {/* Barra Visual Proporcional */}
          <div className="space-y-1">
            <div className="w-full h-2 rounded-full bg-stone-200 dark:bg-stone-700 overflow-hidden relative">
              <div 
                className={`h-full ${conditionMeta.barColor} rounded-full transition-all duration-500`}
                style={{ width: `${healthScorePercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-[9px] text-stone-400 font-mono">
              <span>{isEn ? 'Underweight' : 'Bajo peso'}</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">{isEn ? 'FEDIAF Range' : 'Rango FEDIAF'}</span>
              <span>{isEn ? 'Overweight' : 'Sobrepeso'}</span>
            </div>
          </div>
        </div>

        {/* 3. DOSIS NUTRICIONAL DIARIA CON TABS TRIPARTITAS INTERACTIVAS */}
        <div id="pet-hud-ration-card" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              {isEn ? 'Official Daily Ration' : 'Ración Diaria Oficial'}
            </span>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
              {isEn ? `${result.mealsPerDay} meals / day` : `${result.mealsPerDay} tomas al día`}
            </span>
          </div>

          {/* Selector de 3 Opciones dentro del HUD */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setHudDiet('kibble')}
              className={`py-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
                hudDiet === 'kibble'
                  ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-xs font-black'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              {isEn ? '🥣 Kibble' : '🥣 Croquetas'}
            </button>
            <button
              type="button"
              onClick={() => setHudDiet('mixed')}
              className={`py-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
                hudDiet === 'mixed'
                  ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-xs font-black'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              {isEn ? '🥩 Mixed' : '🥩 Mixta'}
            </button>
            <button
              type="button"
              onClick={() => setHudDiet('barf')}
              className={`py-1.5 rounded-lg transition-all text-center truncate cursor-pointer ${
                hudDiet === 'barf'
                  ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-300 shadow-xs font-black'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
              }`}
            >
              {isEn ? '🥗 Raw/BARF' : '🥗 BARF'}
            </button>
          </div>

          {/* Tarjeta de Ración Activa */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 space-y-1.5 animate-fade-in">
            {hudDiet === 'kibble' && (
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">
                    {isEn ? '100% Dry Kibble' : '100% Croquetas Secas'}
                  </span>
                  <span className="text-2xl font-black text-emerald-950 dark:text-emerald-100 font-tabular">
                    <AnimatedCounter value={displayPortionValue(safeKibble, lang)} decimals={isEn ? 1 : 0} />{' '}
                    <span className="text-xs font-normal text-stone-500 font-sans">{pUnit} / {isEn ? 'day' : 'día'}</span>
                  </span>
                </div>
                <div className="text-right text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                  {isEn
                    ? `${result.mealsPerDay} meals of ${displayPortionValue(result.gramsPerMeal, lang)} ${pUnit}`
                    : `${result.mealsPerDay} tomas de ${result.gramsPerMeal}${pUnit}`}
                </div>
              </div>
            )}

            {hudDiet === 'mixed' && (
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300 block">
                  {isEn ? 'Balanced 50 / 50 Mix' : 'Combinación Balanceada 50 / 50'}
                </span>
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <div className="p-1.5 rounded-lg bg-white/80 dark:bg-stone-900/80 text-center">
                    <span className="text-[9px] text-stone-500 block uppercase font-bold">{isEn ? '🥣 Kibble' : '🥣 Croquetas'}</span>
                    <span className="text-sm font-black text-emerald-800 dark:text-emerald-300 font-tabular">
                      {displayPortionValue(mixedKibble, lang)} {pUnit}/d
                    </span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-white/80 dark:bg-stone-900/80 text-center">
                    <span className="text-[9px] text-stone-500 block uppercase font-bold">{isEn ? '🥩 Fresh Food' : '🥩 Comida Real'}</span>
                    <span className="text-sm font-black text-amber-700 dark:text-amber-300 font-tabular">
                      {displayPortionValue(mixedFresh, lang)} {pUnit}/d
                    </span>
                  </div>
                </div>
              </div>
            )}

            {hudDiet === 'barf' && (
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-300 block">
                    {isEn ? '100% Natural Raw / BARF' : '100% Dieta Biológica Natural'}
                  </span>
                  <span className="text-2xl font-black text-amber-950 dark:text-amber-100 font-tabular">
                    <AnimatedCounter value={displayPortionValue(safeBarf, lang)} decimals={isEn ? 1 : 0} />{' '}
                    <span className="text-xs font-normal text-stone-500 font-sans">{pUnit} / {isEn ? 'day' : 'día'}</span>
                  </span>
                </div>
                <div className="text-right text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                  {isEn
                    ? `${result.barfBreakdown?.percentage || 2.5}% body weight`
                    : `${result.barfBreakdown?.percentage || 2.5}% peso corporal`}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4. BALANZA METABÓLICA: CALORÍAS RER/MER Y AGUA CLÍNICA */}
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-100 dark:border-stone-800">
          <div className="p-3 rounded-2xl bg-[#faf8f5] dark:bg-[#151c17] border border-stone-200/80 dark:border-stone-800 text-center">
            <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-stone-500 mb-0.5">
              <Flame className="w-3 h-3 text-amber-500" />
              <span>{isEn ? 'Daily (MER)' : 'Gasto (MER)'}</span>
            </div>
            <span className="text-base font-black text-stone-900 dark:text-stone-100 font-tabular">
              {result.mer} <span className="text-[10px] font-normal text-stone-400">kcal/d</span>
            </span>
            <span className="text-[9px] text-stone-400 block mt-0.5">
              {isEn ? `Base RER: ${result.rer} kcal` : `Base RER: ${result.rer} kcal`}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-[#faf8f5] dark:bg-[#151c17] border border-stone-200/80 dark:border-stone-800 text-center">
            <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-stone-500 mb-0.5">
              <Droplets className="w-3 h-3 text-blue-500" />
              <span>{isEn ? 'Daily Water' : 'Agua Diaria'}</span>
            </div>
            <span className="text-base font-black text-stone-900 dark:text-stone-100 font-tabular">
              {waterRange.text} <span className="text-[10px] font-normal text-stone-400">{waterRange.unit}</span>
            </span>
            <span className="text-[9px] text-stone-400 block mt-0.5">
              {isEn ? '~1 fl oz/lb/day' : '50-60 ml/kg/día'}
            </span>
          </div>
        </div>

        {/* 5. GAUGE CIRCULAR RADIAL DE SALUD INTEGRAL */}
        <RadialHealthGauge 
          value={healthScorePercentage}
          label={isEn ? 'Biometric Index' : 'Índice Biométrico'}
          sublabel={`${currentWeightDisplay} / ${targetWeightDisplay} ${wUnit}`}
          statusText={conditionMeta.text}
          colorScheme={conditionMeta.scheme}
        />

        {/* 6. BOTÓN DE ACCIÓN RÁPIDA: AJUSTAR PESO CENTRADO */}
        {onSelectTab && (
          <div className="pt-2 border-t border-stone-100 dark:border-stone-800 flex justify-center">
            <button
              type="button"
              onClick={() => onSelectTab('calculator')}
              className="w-full py-2.5 px-4 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 text-stone-800 dark:text-stone-200 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-95"
            >
              <Scale className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isEn ? 'Adjust Weight' : 'Ajustar Peso'}</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
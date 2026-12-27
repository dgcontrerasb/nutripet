import React, { useState, useEffect } from 'react';
import { PetProfile, CalculationResult, AppTab } from '../types';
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
import { SlidersHorizontal, Droplets } from 'lucide-react';
import { isGrowingPet } from '../utils/petAge';

interface Props {
  profile: PetProfile;
  result: CalculationResult;
  onSelectTab?: (tab: AppTab) => void;
  onEditBiometrics?: () => void;
  className?: string;
}

/**
 * Franja horizontal compacta de contexto de mascota para vistas internas.
 * Sustituye a la columna lateral biométrica repetida (recupera ~30% de ancho en desktop
 * y se mantiene en 1 renglón limpio en móvil).
 */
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

  const selectedBreedInfo = getLocalizedBreed(
    POPULAR_BREEDS.find(b => b.id === profile.breedId),
    lang
  );
  const breedDisplayName = selectedBreedInfo
    ? selectedBreedInfo.name
    : (profile.breedCustom || (isEn ? 'Registered Breed' : 'Raza registrada'));

  const suggestedIdeal = getSuggestedIdealWeight(profile);
  const targetWeightKg = Number((profile.idealWeightKg || suggestedIdeal || profile.weightKg || 1).toFixed(1));
  const currentWeightKg = Number((profile.weightKg || 0).toFixed(1));
  const currentWeightDisplay = displayWeightValue(currentWeightKg, lang);
  const wUnit = weightUnit(lang);
  const pUnit = portionUnit(lang);
  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);

  const weightDiffKg = Number((currentWeightKg - targetWeightKg).toFixed(1));
  const conditionMeta = isGrowingPet(profile)
    ? {
        label: isEn ? 'Growing' : 'En crecimiento',
        pill: 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
      }
    : weightDiffKg > targetWeightKg * 0.05
      ? {
          label: isEn ? 'Overweight' : 'Sobrepeso',
          pill: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60'
        }
      : weightDiffKg < -(targetWeightKg * 0.05)
      ? {
          label: isEn ? 'Underweight' : 'Bajo peso',
          pill: 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-200/80 dark:border-sky-800/60'
        }
      : {
          label: isEn ? 'Optimal' : 'Peso óptimo',
          pill: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/60'
        };

  // Ración diaria coherente con la dieta seleccionada en el perfil
  const safeKibble = result.kibbleDailyGrams;
  const safeBarf = result.barfBreakdown?.totalGrams || Math.round(safeKibble * 2.1);
  const rationSummary =
    profile.diet === 'barf'
      ? `${displayPortionValue(safeBarf, lang)} ${pUnit}/${isEn ? 'd' : 'día'} BARF`
      : profile.diet === 'mixed'
      ? `${displayPortionValue(Math.round(safeKibble * 0.5), lang)} + ${displayPortionValue(Math.round(safeBarf * 0.5), lang)} ${pUnit}`
      : `${displayPortionValue(safeKibble, lang)} ${pUnit}/${isEn ? 'd' : 'día'}`;

  const handleAdjust = () => {
    if (isDemoPet) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
    } else if (onEditBiometrics) {
      onEditBiometrics();
    } else if (onSelectTab) {
      onSelectTab('calculator');
    }
  };

  return (
    <div
      id="pet-profile-hud-strip"
      className={`w-full no-print select-none flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-2xl bg-white/85 dark:bg-[#161f1a]/90 border border-stone-200/80 dark:border-stone-800 ${className}`}
    >
      {/* Identidad compacta */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 overflow-hidden flex items-center justify-center shrink-0">
          {profile.photoUrl && !imgError ? (
            <img
              src={profile.photoUrl}
              alt=""
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-sm" aria-hidden="true">{isDog ? '🐶' : '🐱'}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-wrap">
          <span className="font-heading font-bold text-sm text-stone-900 dark:text-stone-100 break-words max-w-[110px] sm:max-w-[160px]">
            {profile.name || (isEn ? 'My Pet' : 'Mi Mascota')}
          </span>

          {isDemoPet && (
            <span className="text-2xs font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 shrink-0">
              {isEn ? 'Demo' : 'Ejemplo'}
            </span>
          )}

          <span className="hidden md:inline text-xs text-stone-400 dark:text-stone-600">·</span>
          <span className="hidden md:inline text-xs text-stone-500 dark:text-stone-400 break-words max-w-[180px]">
            {breedDisplayName}
          </span>

          <span className="hidden sm:inline text-xs text-stone-300 dark:text-stone-700">·</span>
          <span className="text-xs font-bold text-stone-800 dark:text-stone-200 font-tabular shrink-0 whitespace-nowrap">
            {currentWeightDisplay} {wUnit}
          </span>

          <span className={`hidden sm:inline-flex text-2xs font-bold px-2 py-0.5 rounded-full border shrink-0 ${conditionMeta.pill}`}>
            {conditionMeta.label}
          </span>
        </div>
      </div>

      {/* Métricas clave + botón ajustar */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 text-xs font-tabular">
          <span className="font-bold text-emerald-800 dark:text-emerald-300">
            {rationSummary}
          </span>

          <span className="hidden lg:inline-flex items-center gap-1 text-stone-500 dark:text-stone-400 font-medium">
            <Droplets className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            {waterRange.text} {waterRange.unit}
          </span>
        </div>

        {(onEditBiometrics || onSelectTab || isDemoPet) && (
          <button
            type="button"
            onClick={handleAdjust}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-stone-200/90 dark:border-stone-700 bg-stone-50/80 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer shrink-0"
            title={isDemoPet ? (isEn ? 'Create your pet profile' : 'Crear perfil de tu mascota') : (isEn ? 'Adjust weight & biometrics' : 'Ajustar peso y perfil')}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">
              {isDemoPet
                ? (isEn ? 'Create mine' : 'Crear la mía')
                : (isEn ? 'Adjust' : 'Ajustar')}
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

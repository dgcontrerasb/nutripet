import React, { useState } from 'react';
import { AlertCircle, FileText, Sparkles, Droplets } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatWeight, mlToFlOz } from '../../utils/units';

interface PreventiveHealthBoardProps {
  petName: string;
  weightKg: number;
  allergyText: string;
  notesText: string;
}

export const PreventiveHealthBoard: React.FC<PreventiveHealthBoardProps> = ({
  petName,
  weightKg,
  allergyText,
  notesText,
}) => {
  const { lang, isEn } = useLanguage();

  // Estados interactivos para checklist preventivo mensual
  const [preventiveChecks, setPreventiveChecks] = useState<Record<string, boolean>>({
    deworming: false,
    pipette: false,
    dental: false,
    grooming: false,
  });

  const togglePreventiveCheck = (key: string) => {
    setPreventiveChecks(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Pauta hídrica calculada en cliente
  const dailyWaterMl = Math.round(weightKg * 55);

  return (
    <div className="lg:col-span-7 xl:col-span-8 space-y-3.5">

      {/* Módulo 1: Alergia & Alerta Médica Destacada */}
      {allergyText ? <div className="bg-white dark:bg-[#1a231d] rounded-2xl border border-rose-200/80 dark:border-rose-900/60 p-4 shadow-2xs flex items-start gap-3">
        <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5 border border-rose-100 dark:border-rose-900/40">
          <AlertCircle className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-2xs font-mono font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
              {isEn ? 'Active Allergy & Dietary Restriction' : 'Alergia & Restricción Alimentaria Activa'}
            </span>
            <span className="px-2 py-0.5 rounded-md text-2xs font-black bg-rose-100 text-rose-800 border border-rose-200 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800">
              {allergyText}
            </span>
          </div>
          <p className="text-xs text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">
            {isEn ? (
              <>
                <strong>Alert for daycares, veterinarians, and caregivers:</strong> {petName} must not consume treats, snacks, or kibble made with this protein or its by-products to prevent acute skin or digestive reactions.
              </>
            ) : (
              <>
                <strong>Alerta para guarderías, veterinarios y cuidadores:</strong> {petName} no debe consumir premios, snacks ni piensos formulados con esta proteína o subproductos derivados para prevenir cuadros dérmicos o digestivos agudos.
              </>
            )}
          </p>
        </div>
      </div> : (
        <div className="bg-white dark:bg-[#1a231d] rounded-2xl border border-stone-200 dark:border-stone-800 p-4 shadow-2xs flex items-start gap-3">
          <div className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 shrink-0 mt-0.5 border border-stone-200 dark:border-stone-700">
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block">
              {isEn ? 'Allergies: not recorded' : 'Alergias: sin registrar'}
            </span>
            <p className="text-xs text-stone-700 dark:text-stone-300 mt-1 leading-relaxed">
              {isEn
                ? `If ${petName} has an allergy, add it with "Edit" so it shows here and on the SOS card.`
                : `Si ${petName} tiene alguna alergia, agrégala en "Editar" para que aparezca aquí y en la ficha SOS.`}
            </p>
          </div>
        </div>
      )}

      {/* Módulo 2: Plan de Cuidado Preventivo Mensual (Micro-checklist interactivo) */}
      <div className="bg-white dark:bg-[#1a231d] rounded-2xl border border-stone-200 dark:border-stone-800 shadow-2xs p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wide text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{isEn ? 'Monthly Preventive Care Plan' : 'Plan de Cuidado Preventivo Mensual'}</span>
          </span>
          <span className="text-2xs text-stone-400 font-mono">
            {isEn ? 'Tap to update status' : 'Toca para actualizar estado'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {/* Desparasitación Interna */}
          <button
            type="button"
            onClick={() => togglePreventiveCheck('deworming')}
            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
              preventiveChecks.deworming
                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-stone-50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">💊</span>
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {isEn ? 'Internal Deworming' : 'Desparasitación Interna'}
              </span>
            </div>
            <span className={`text-2xs font-black px-2 py-0.5 rounded-full border ${
              preventiveChecks.deworming
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 border-amber-200'
            }`}>
              {preventiveChecks.deworming
                ? (isEn ? 'Up to date ✓' : 'Al día ✓')
                : (isEn ? 'Not marked' : 'Sin marcar')}
            </span>
          </button>

          {/* Pipeta / Antipulgas */}
          <button
            type="button"
            onClick={() => togglePreventiveCheck('pipette')}
            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
              preventiveChecks.pipette
                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/80 dark:border-amber-800/60'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🛡️</span>
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {isEn ? 'Flea & Tick Prevention' : 'Pipeta / Antipulgas'}
              </span>
            </div>
            <span className={`text-2xs font-black px-2 py-0.5 rounded-full border ${
              preventiveChecks.pipette
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300'
            }`}>
              {preventiveChecks.pipette
                ? (isEn ? 'Up to date ✓' : 'Al día ✓')
                : (isEn ? 'Not marked' : 'Sin marcar')}
            </span>
          </button>

          {/* Higiene Dental & Sarro */}
          <button
            type="button"
            onClick={() => togglePreventiveCheck('dental')}
            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
              preventiveChecks.dental
                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-stone-50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🦷</span>
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {isEn ? 'Dental & Tartar Care' : 'Higiene Dental & Sarro'}
              </span>
            </div>
            <span className={`text-2xs font-black px-2 py-0.5 rounded-full border ${
              preventiveChecks.dental
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 border-amber-200'
            }`}>
              {preventiveChecks.dental
                ? (isEn ? 'Up to date ✓' : 'Al día ✓')
                : (isEn ? 'Not marked' : 'Sin marcar')}
            </span>
          </button>

          {/* Cepillado de Manto */}
          <button
            type="button"
            onClick={() => togglePreventiveCheck('grooming')}
            className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
              preventiveChecks.grooming
                ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                : 'bg-stone-50 dark:bg-stone-900/40 border-stone-200 dark:border-stone-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="text-base">✨</span>
              <span className="font-bold text-stone-800 dark:text-stone-200">
                {isEn ? 'Coat Brushing' : 'Cepillado de Manto'}
              </span>
            </div>
            <span className={`text-2xs font-black px-2 py-0.5 rounded-full border ${
              preventiveChecks.grooming
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 border-amber-200'
            }`}>
              {preventiveChecks.grooming
                ? (isEn ? 'Up to date ✓' : 'Al día ✓')
                : (isEn ? 'Not marked' : 'Sin marcar')}
            </span>
          </button>
        </div>
      </div>

      {/* Módulo 3: Pauta Hídrica Diaria & Signos de Referencia */}
      <div className="bg-white dark:bg-[#1a231d] rounded-2xl border border-stone-200 dark:border-stone-800 shadow-2xs p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wide text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-blue-500" />
            <span>{isEn ? 'Hydration Guide & Reference Vital Signs' : 'Pauta Hídrica & Signos Fisiológicos de Referencia'}</span>
          </span>
          <span className="shrink-0 whitespace-nowrap text-2xs font-mono font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200/80 dark:border-blue-800/60">
            {isEn ? `~${mlToFlOz(dailyWaterMl)} fl oz / day` : `~${dailyWaterMl} ml / día`}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 leading-snug">
            <span className="font-bold text-blue-950 dark:text-blue-200 block text-2xs">
              {isEn ? '💧 Suggested Hydration:' : '💧 Hidratación sugerida:'}
            </span>
            <p className="text-2xs text-stone-600 dark:text-stone-300 mt-0.5">
              {isEn ? (
                <>
                  ~<strong>{mlToFlOz(dailyWaterMl)} fl oz daily</strong> (~3 to 4 bowls of clean, fresh water per day for {formatWeight(weightKg, lang)}).
                </>
              ) : (
                <>
                  ~<strong>{dailyWaterMl} ml diarios</strong> (~3 a 4 tazones de agua limpia y fresca al día para sus {formatWeight(weightKg, lang)}).
                </>
              )}
            </p>
          </div>

          <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800 leading-snug">
            <span className="font-bold text-stone-900 dark:text-stone-100 block text-2xs">
              {isEn ? '🌡️ Typical Vital Signs:' : '🌡️ Signos Vitales Típicos:'}
            </span>
            <p className="text-2xs text-stone-600 dark:text-stone-400 mt-0.5 font-mono">
              {isEn
                ? 'Temp: 100.4 - 102.2 °F • Resp: 15-30 bpm (resting)'
                : 'Temp: 38.0 - 39.0 °C • Resp: 15-30 rpm (reposo)'}
            </p>
          </div>
        </div>
      </div>

      {/* Módulo 4: Notas y Observaciones Clínicas */}
      <div className="bg-white dark:bg-[#1a231d] rounded-2xl border border-stone-200 dark:border-stone-800 shadow-2xs p-4 flex items-start gap-3">
        <div className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 shrink-0 mt-0.5 border border-stone-200 dark:border-stone-700">
          <FileText className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-2xs font-mono font-black uppercase tracking-wider text-stone-400 block">
            {isEn ? 'Owner Notes & Behavioral Observations' : 'Notas del Tutor & Observaciones de Comportamiento'}
          </span>
          <p className="text-xs text-stone-700 dark:text-stone-300 font-medium mt-1 leading-relaxed">
            {notesText || (isEn ? 'No notes recorded.' : 'Sin notas registradas.')}
          </p>
        </div>
      </div>

    </div>
  );
};

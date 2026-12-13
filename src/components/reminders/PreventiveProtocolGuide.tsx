import React, { useState } from 'react';
import { Sparkles, ChevronDown } from 'lucide-react';
import { PetProfile, Reminder } from '../../types';

interface PreventiveProtocolGuideProps {
  petType: PetProfile['type'];
  petAgeLabel: string;
  isEn: boolean;
  defaultOpen?: boolean;
  onAddQuickTemplate: (
    name: string,
    type: Reminder['type'],
    defaultDays: number,
    dosage?: string
  ) => void;
}

export const PreventiveProtocolGuide: React.FC<PreventiveProtocolGuideProps> = ({
  petType,
  petAgeLabel,
  isEn,
  defaultOpen = true,
  onAddQuickTemplate
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xs no-print">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs sm:text-sm truncate">
              {isEn
                ? `Suggested Preventive Templates (${petType === 'dog' ? 'Dogs' : 'Cats'})`
                : `Esquema Preventivo Sugerido (${petType === 'dog' ? 'Perros' : 'Gatos'})`}
            </h4>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              {isEn
                ? `Stage: ${petAgeLabel} · Schedule common vaccines or deworming in 1 click`
                : `Etapa: ${petAgeLabel} · Agenda vacunas o antiparasitarios comunes en 1 clic`}
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-stone-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x divide-stone-900/10 dark:divide-white/10 pt-4 mt-4 border-t border-stone-900/8 dark:border-white/10 animate-fade-in">
        {/* Columna 1: Vacunas Esenciales Inmunológicas */}
        <div className="md:pr-4 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800 uppercase">
                {isEn ? '💉 Immunization' : '💉 Inmunización'}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-500">{isEn ? 'Annual' : 'Anual'}</span>
            </div>
            <h5 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs">
              {petType === 'dog'
                ? (isEn ? 'Rabies & DHPP Core' : 'Antirrábica & Polivalente')
                : (isEn ? 'FVRCP & Rabies' : 'Triple Felina & Antirrábica')}
            </h5>
            <p className="text-[11px] text-stone-600 dark:text-stone-300 mt-1 leading-snug">
              {petType === 'dog'
                ? (isEn
                    ? 'Protection against rabies, parvovirus, distemper, adenovirus, and leptospirosis.'
                    : 'Protección contra rabia, parvovirus, moquillo, adenovirus y leptospirosis.')
                : (isEn
                    ? 'Protection against panleukopenia, rhinotracheitis, calicivirus, and rabies.'
                    : 'Protección contra panleucopenia, rinotraqueitis, calicivirus y rabia.')}
            </p>
          </div>

          <div className="space-y-1.5 pt-1">
            {petType === 'dog' ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onAddQuickTemplate(
                      isEn ? 'Annual Rabies Vaccine' : 'Vacuna Antirrábica Anual',
                      'vaccine',
                      365,
                      isEn ? '1 annual dose' : '1 dosis anual'
                    )
                  }
                  className="w-full py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-900 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
                >
                  <span>{isEn ? '+ Schedule Rabies' : '+ Agendar Antirrábica'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddQuickTemplate(
                      isEn ? 'Canine DHPP+L Core Vaccine' : 'Vacuna Polivalente Canina (Sextuple)',
                      'vaccine',
                      365,
                      isEn ? '1 annual dose' : '1 dosis anual'
                    )
                  }
                  className="w-full py-1.5 px-2 bg-purple-50 hover:bg-purple-100/90 text-purple-900 border border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-200 dark:border-purple-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
                >
                  <span>{isEn ? '+ Schedule DHPP' : '+ Agendar Polivalente'}</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    onAddQuickTemplate(
                      isEn ? 'Feline FVRCP Core Vaccine' : 'Vacuna Triple Felina RPC',
                      'vaccine',
                      365,
                      isEn ? '1 annual dose' : '1 dosis anual'
                    )
                  }
                  className="w-full py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100/90 text-emerald-900 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
                >
                  <span>{isEn ? '+ Schedule FVRCP' : '+ Agendar Triple Felina'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddQuickTemplate(
                      isEn ? 'Feline Rabies Vaccine' : 'Vacuna Antirrábica Felina',
                      'vaccine',
                      365,
                      isEn ? '1 annual dose' : '1 dosis anual'
                    )
                  }
                  className="w-full py-1.5 px-2 bg-purple-50 hover:bg-purple-100/90 text-purple-900 border border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-200 dark:border-purple-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
                >
                  <span>{isEn ? '+ Schedule Rabies' : '+ Agendar Antirrábica'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Columna 2: Antiparasitario Dual */}
        <div className="md:px-4 pt-4 md:pt-0 border-t md:border-t-0 border-stone-900/8 dark:border-white/10 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 uppercase">
                {isEn ? '🛡️ Antiparasitic' : '🛡️ Antiparasitario'}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-500">30d - 90d</span>
            </div>
            <h5 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs">
              {isEn ? 'Spot-On, Chewables & Dewormer' : 'Pipetas, Pastillas & Desparasitante'}
            </h5>
            <p className="text-[11px] text-stone-600 dark:text-stone-300 mt-1 leading-snug">
              {isEn
                ? 'Monthly flea/tick prevention and quarterly internal deworming based on body weight.'
                : 'Control mensual para pulgas/garrapatas y purga gastrointestinal trimestral según peso corporal.'}
            </p>
          </div>

          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() =>
                onAddQuickTemplate(
                  petType === 'dog'
                    ? (isEn ? 'Flea & Tick Spot-On / Chewable' : 'Pipeta o Pastilla Antipulgas / Garrapatas')
                    : (isEn ? 'Feline Flea Spot-On' : 'Pipeta Antipulgas Felina'),
                  'deworming',
                  30,
                  petType === 'dog'
                    ? (isEn ? '1 monthly dose' : '1 dosis mensual')
                    : (isEn ? '1 topical pipette on neck' : '1 pipeta en cuello')
                )
              }
              className="w-full py-1.5 px-2 bg-amber-50 hover:bg-amber-100/90 text-amber-900 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
            >
              <span>{isEn ? '+ Flea & Tick (30 days)' : '+ Antipulgas (30 días)'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onAddQuickTemplate(
                  petType === 'dog'
                    ? (isEn ? 'Oral Internal Dewormer' : 'Desparasitante Interno Oral')
                    : (isEn ? 'Feline Internal Dewormer' : 'Desparasitante Interno Felino'),
                  'deworming',
                  90,
                  isEn ? '1 dose by weight' : '1 dosis según peso'
                )
              }
              className="w-full py-1.5 px-2 bg-stone-100 hover:bg-stone-200/90 text-stone-800 border border-stone-200 dark:bg-stone-700/60 dark:text-stone-200 dark:border-stone-600 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
            >
              <span>{isEn ? '+ Deworming (90 days)' : '+ Desparasitación (90 días)'}</span>
            </button>
          </div>
        </div>

        {/* Columna 3: Salud Integral & Controles Clínicos */}
        <div className="md:pl-4 pt-4 md:pt-0 border-t md:border-t-0 border-stone-900/8 dark:border-white/10 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 uppercase">
                {isEn ? '🩺 Checkups & Care' : '🩺 Controles & Salud'}
              </span>
              <span className="text-[10px] font-mono font-bold text-stone-500">{isEn ? 'Semi-Annual' : 'Semestral'}</span>
            </div>
            <h5 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-xs">
              {petType === 'dog'
                ? (isEn ? 'Bordetella & Wellness Exam' : 'Tos de Perreras & Chequeo')
                : (isEn ? 'FeLV & Wellness Exam' : 'Leucemia & Chequeo')}
            </h5>
            <p className="text-[11px] text-stone-600 dark:text-stone-300 mt-1 leading-snug">
              {petType === 'dog'
                ? (isEn
                    ? 'Semi-annual wellness checkup and respiratory kennel cough booster.'
                    : 'Evaluación semestral del bienestar y refuerzo respiratorio.')
                : (isEn
                    ? 'Preventive veterinary checkup and feline leukemia (FeLV) protection.'
                    : 'Chequeo veterinario preventivo y control de bolas de pelo.')}
            </p>
          </div>

          <div className="space-y-1.5 pt-1">
            <button
              type="button"
              onClick={() =>
                onAddQuickTemplate(
                  isEn ? 'General Veterinary Checkup' : 'Control Veterinario General',
                  'checkup',
                  180,
                  isEn ? 'Preventive wellness exam' : 'Chequeo preventivo'
                )
              }
              className="w-full py-1.5 px-2 bg-blue-50 hover:bg-blue-100/90 text-blue-900 border border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-800/80 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
            >
              <span>{isEn ? '+ Vet Checkup (180d)' : '+ Control Veterinario (180d)'}</span>
            </button>
            {petType === 'dog' ? (
              <button
                type="button"
                onClick={() =>
                  onAddQuickTemplate(
                    isEn ? 'Bordetella (Kennel Cough) Vaccine' : 'Vacuna Contra Tos de Perreras',
                    'vaccine',
                    180,
                    isEn ? '1 semi-annual dose' : '1 dosis semestral'
                  )
                }
                className="w-full py-1.5 px-2 bg-stone-100 hover:bg-stone-200/90 text-stone-800 border border-stone-200 dark:bg-stone-700/60 dark:text-stone-200 dark:border-stone-600 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
              >
                <span>{isEn ? '+ Bordetella (180d)' : '+ Tos de Perreras (180d)'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onAddQuickTemplate(
                    isEn ? 'Feline Leukemia (FeLV) Vaccine' : 'Vacuna Leucemia Felina',
                    'vaccine',
                    365,
                    isEn ? '1 annual dose' : '1 dosis anual'
                  )
                }
                className="w-full py-1.5 px-2 bg-stone-100 hover:bg-stone-200/90 text-stone-800 border border-stone-200 dark:bg-stone-700/60 dark:text-stone-200 dark:border-stone-600 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-2xs"
              >
                <span>{isEn ? '+ FeLV Leukemia (Annual)' : '+ Leucemia FeLV (Anual)'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

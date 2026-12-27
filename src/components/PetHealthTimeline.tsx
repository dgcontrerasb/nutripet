import React, { useMemo, useState } from 'react';
import { PetProfile, AppTab } from '../types';
import { usePets } from '../context/PetContext';
import { useLanguage, Language } from '../context/LanguageContext';
import { RadialHealthGauge } from './RadialHealthGauge';
import { getSuggestedIdealWeight } from '../data';
import { DEMO_WEIGHT_LOGS, demoDate } from '../data/demoPet';
import { displayWeightValue, formatWeight, weightUnit } from '../utils/units';
import {
  Activity,
  Scale,
  Stethoscope,
  ShieldCheck,
  Sparkles,
  Clock,
  ClipboardList,
  ChevronRight
} from 'lucide-react';
import { isGrowingPet } from '../utils/petAge';

interface PetHealthTimelineProps {
  profile: PetProfile;
  onSelectTab?: (tab: AppTab) => void;
  className?: string;
}

interface TimelineEvent {
  id: string;
  date: string;
  timestamp: number;
  category: 'weight' | 'medical' | 'reminder' | 'bath';
  title: string;
  subtitle: string;
  badgeText: string;
  badgeClass: string;
  icon: React.ReactNode;
}

const formatDate = (dateStr: string, lang: Language): string => {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length < 3) return dateStr;
    const [, m, d] = parts;
    const months =
      lang === 'en'
        ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        : ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const monthIdx = parseInt(m, 10) - 1;
    return lang === 'en'
      ? `${months[monthIdx] || m} ${parseInt(d, 10)}`
      : `${parseInt(d, 10)} ${months[monthIdx] || m}`;
  } catch {
    return dateStr;
  }
};

export const PetHealthTimeline: React.FC<PetHealthTimelineProps> = ({
  profile,
  onSelectTab,
  className = ''
}) => {
  const { weightLogs, medicalRecords, reminders, bathLogs } = usePets();
  const { lang, isEn } = useLanguage();
  const [showAllEvents, setShowAllEvents] = useState(false);

  // Biometría y condición física calculada
  const suggestedIdeal = getSuggestedIdealWeight(profile);
  const targetWeightKg = Number((profile.idealWeightKg || suggestedIdeal || profile.weightKg || 1).toFixed(1));
  const currentWeightKg = Number((profile.weightKg || 0).toFixed(1));
  const weightDiffKg = Number((currentWeightKg - targetWeightKg).toFixed(1));
  const targetWeightDisplay = displayWeightValue(targetWeightKg, lang);
  const currentWeightDisplay = displayWeightValue(currentWeightKg, lang);
  const weightDiffDisplay = Number((currentWeightDisplay - targetWeightDisplay).toFixed(1));
  const wUnit = weightUnit(lang);
  const deviationRatio = targetWeightKg > 0 ? Math.abs(weightDiffKg) / targetWeightKg : 0;
  const healthScorePercentage = Math.round(Math.max(25, Math.min(100, (1 - deviationRatio) * 100)));

  const isGrowing = isGrowingPet(profile);
  const conditionMeta = useMemo(() => {
    if (isGrowing) {
      return { text: isEn ? 'Growing' : 'En crecimiento', scheme: 'forest' as const };
    }
    if (weightDiffKg > targetWeightKg * 0.05) {
      return {
        text: isEn
          ? `Overweight (+${Math.abs(weightDiffDisplay)} ${wUnit})`
          : `Sobrepeso (+${Math.abs(weightDiffDisplay)} ${wUnit})`,
        scheme: 'amber' as const
      };
    }
    if (weightDiffKg < -(targetWeightKg * 0.05)) {
      return {
        text: isEn
          ? `Underweight (${weightDiffDisplay} ${wUnit})`
          : `Bajo peso (${weightDiffDisplay} ${wUnit})`,
        scheme: 'blue' as const
      };
    }
    return {
      text: isEn ? 'Optimal Weight' : 'Peso Óptimo',
      scheme: 'forest' as const
    };
  }, [isGrowing, weightDiffKg, targetWeightKg, weightDiffDisplay, wUnit, isEn]);

  // Unificación cronológica de eventos reales de la mascota
  const timelineEvents = useMemo(() => {
    const events: TimelineEvent[] = [];

    // 1. Registros de peso
    const isDemo = profile.id === 'demo_pet_otb';
    const petWeights = isDemo ? DEMO_WEIGHT_LOGS : (weightLogs || []).filter(w => w.petId === profile.id);
    const demoWeightNotesEn: Record<string, string> = {
      'demo-w1': 'Initial weigh-in. Overweight diagnosis (+6.2 lb over ideal goal).',
      'demo-w2': 'Ration adjusted to 6.3 oz/day. Steady healthy reduction.',
      'demo-w3': 'Good digestive response and higher energy on walks.',
      'demo-w4': 'Current weight. Just 3.3 lb away from optimal target.',
    };

    petWeights.forEach(w => {
      events.push({
        id: `weight-${w.id}`,
        date: w.date,
        timestamp: new Date(w.date).getTime() || 0,
        category: 'weight',
        title: formatWeight(w.weightKg, lang),
        subtitle:
          isDemo && isEn && demoWeightNotesEn[w.id]
            ? demoWeightNotesEn[w.id]
            : w.notes?.trim()
              ? w.notes
              : isEn
                ? 'Weight check recorded'
                : 'Control de peso registrado',
        badgeText: isEn ? 'WEIGHT' : 'PESO',
        badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/60 dark:border-blue-900/40',
        icon: <Scale className="w-3 h-3 text-blue-600 dark:text-blue-400" />
      });
    });

    if (isDemo) {
      events.push({
        id: 'demo-med-1',
        date: demoDate(-26),
        timestamp: new Date(demoDate(-26)).getTime(),
        category: 'medical',
        title: isEn ? 'Nutrition & Ear Checkup' : 'Evaluación Nutricional & Oídos',
        subtitle: isEn
          ? 'Dr. Camila Morales • Healthy ear canal & balanced diet.'
          : 'Dra. Camila Morales • Conducto auditivo sano y dieta balanceada.',
        badgeText: isEn ? 'VISIT' : 'CONSULTA',
        badgeClass: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-900/40',
        icon: <Stethoscope className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
      });
      events.push({
        id: 'demo-rem-1',
        date: demoDate(-26),
        timestamp: new Date(demoDate(-26)).getTime(),
        category: 'reminder',
        title: isEn ? 'Annual Core DHPP Booster' : 'Refuerzo Anual Polivalente Canina',
        subtitle: isEn
          ? 'VetCare Clinic • Preventive schedule up to date.'
          : 'Clínica VetCare • Esquema preventivo al día.',
        badgeText: isEn ? 'VACCINE' : 'VACUNA',
        badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-900/40',
        icon: <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
      });
    }

    // 2. Expediente médico y consultas
    const petMedicals = (medicalRecords || []).filter(m => m.petId === profile.id);
    petMedicals.forEach(m => {
      const isSurgery = m.type === 'surgery';
      const isExam = m.type === 'exam' || m.type === 'xray';
      const isPrescription = m.type === 'prescription' || m.type === 'treatment';
      const badge = isEn
        ? (isSurgery ? 'SURGERY' : isExam ? 'EXAM' : isPrescription ? 'RX' : 'VISIT')
        : (isSurgery ? 'CIRUGÍA' : isExam ? 'EXAMEN' : isPrescription ? 'RECETA' : 'CONSULTA');

      events.push({
        id: `medical-${m.id}`,
        date: m.date,
        timestamp: new Date(m.date).getTime() || 0,
        category: 'medical',
        title: m.title || (isEn ? 'Vet Consultation' : 'Consulta Veterinaria'),
        subtitle: m.diagnosis?.trim() || m.veterinarian?.trim() || m.notes?.trim() || (isEn ? 'Veterinary care' : 'Atención veterinaria'),
        badgeText: badge,
        badgeClass: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-900/40',
        icon: <Stethoscope className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
      });
    });

    // 3. Recordatorios y vacunas
    const petReminders = (reminders || []).filter(r => r.petId === profile.id);
    petReminders.forEach(r => {
      const badge = isEn
        ? (r.type === 'vaccine' ? 'VACCINE' : r.type === 'deworming' ? 'DEWORM' : 'CARE')
        : (r.type === 'vaccine' ? 'VACUNA' : r.type === 'deworming' ? 'DESPARASIT.' : 'PREVENCIÓN');

      events.push({
        id: `reminder-${r.id}`,
        date: r.dueDate,
        timestamp: new Date(r.dueDate).getTime() || 0,
        category: 'reminder',
        title: r.name,
        subtitle: r.completed
          ? (isEn ? 'Reminder completed' : 'Recordatorio completado')
          : (r.notes?.trim() || (isEn ? 'Preventive reminder' : 'Recordatorio preventivo')),
        badgeText: badge,
        badgeClass: 'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200/60 dark:border-amber-900/40',
        icon: <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
      });
    });

    // 4. Registros de higiene y baño
    const petBaths = (bathLogs || []).filter(b => b.petId === profile.id);
    petBaths.forEach(b => {
      const typeLabel = isEn
        ? b.type === 'medicated'
          ? 'Medicated Bath'
          : b.type === 'grooming'
          ? 'Grooming / Trim'
          : b.type === 'dry_wash'
          ? 'Dry Wash'
          : 'Routine Bath'
        : b.type === 'medicated'
          ? 'Baño Medicado'
          : b.type === 'grooming'
          ? 'Peluquería / Corte'
          : b.type === 'dry_wash'
          ? 'Baño en Seco'
          : 'Baño de Rutina';

      events.push({
        id: `bath-${b.id}`,
        date: b.date,
        timestamp: new Date(b.date).getTime() || 0,
        category: 'bath',
        title: typeLabel,
        subtitle: b.shampooUsed
          ? `${isEn ? 'Shampoo' : 'Champú'}: ${b.shampooUsed}`
          : (b.notes?.trim() || (isEn ? 'Hygiene logged' : 'Higiene registrada')),
        badgeText: isEn ? 'HYGIENE' : 'HIGIENE',
        badgeClass: 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200/60 dark:border-teal-900/40',
        icon: <Sparkles className="w-3 h-3 text-teal-600 dark:text-teal-400" />
      });
    });

    // Orden descendente (más reciente primero)
    return events.sort((a, b) => b.timestamp - a.timestamp);
  }, [weightLogs, medicalRecords, reminders, bathLogs, profile.id, lang, isEn]);

  return (
    <div className={`bg-white dark:bg-[#151c17] rounded-2xl border border-stone-200/80 dark:border-stone-800 p-4 space-y-4 shadow-2xs ${className}`}>
      {/* Cabecera del Módulo */}
      <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#143826]/10 dark:bg-[#3f6e58]/25 flex items-center justify-center text-[#143826] dark:text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100 font-mono">
              {isEn ? 'Health & Activity' : 'Salud & Actividad'}
            </h3>
            <p className="text-2xs text-stone-500 dark:text-stone-400">
              {isEn ? 'Continuous clinical tracking' : 'Monitoreo clínico continuo'}
            </p>
          </div>
        </div>
        <span className="shrink-0 whitespace-nowrap text-2xs font-mono px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border border-stone-200/80 dark:border-stone-700">
          {timelineEvents.length} {isEn ? (timelineEvents.length === 1 ? 'event' : 'events') : (timelineEvents.length === 1 ? 'evento' : 'eventos')}
        </span>
      </div>

      {/* Medidor Radial de Salud (sin borde anidado pesado) */}
      <RadialHealthGauge
        value={healthScorePercentage}
        label={isEn ? 'Biometric Index' : 'Índice Biométrico'}
        sublabel={`${currentWeightDisplay} ${wUnit}`}
        statusText={conditionMeta.text}
        colorScheme={conditionMeta.scheme}
        className="border-0 bg-stone-50/70 dark:bg-stone-900/40"
      />

      {/* Comparativa Rápida de Peso (fila dividida limpia sin sub-cajas) */}
      <div className="grid grid-cols-2 divide-x divide-stone-900/10 dark:divide-white/10 py-2 border-y border-stone-900/8 dark:border-white/10 text-center">
        <div className="pr-2">
          <span className="text-2xs uppercase tracking-wider font-mono text-stone-500 dark:text-stone-400 block">
            {isEn ? 'Target Weight' : 'Peso Meta'}
          </span>
          <span className="text-xs font-bold font-tabular text-stone-800 dark:text-stone-200">
            {targetWeightDisplay} {wUnit}
          </span>
        </div>
        <div className="pl-2">
          <span className="text-2xs uppercase tracking-wider font-mono text-stone-500 dark:text-stone-400 block">
            {isEn ? 'Difference' : 'Diferencia'}
          </span>
          <span className={`text-xs font-bold font-tabular ${
            weightDiffDisplay === 0
              ? 'text-emerald-700 dark:text-emerald-400'
              : weightDiffDisplay > 0
              ? 'text-amber-700 dark:text-amber-400'
              : 'text-blue-700 dark:text-blue-400'
          }`}>
            {weightDiffDisplay > 0 ? `+${weightDiffDisplay}` : weightDiffDisplay} {wUnit}
          </span>
        </div>
      </div>

      {/* Timeline Vertical de Eventos (lista limpia sin card-in-card, 4 por defecto) */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono uppercase text-2xs tracking-wider text-stone-500 dark:text-stone-400">
            <Clock className="w-3 h-3" />
            {isEn ? 'Timeline' : 'Línea de Tiempo'}
          </span>
          {timelineEvents.length > 0 && (
            <span className="text-2xs text-stone-500 dark:text-stone-400 font-mono">
              {isEn ? 'Recent' : 'Recientes'}
            </span>
          )}
        </div>

        {timelineEvents.length === 0 ? (
          <div className="py-4 px-2 text-center space-y-1.5">
            <div className="w-8 h-8 mx-auto rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-500 dark:text-stone-400">
              <ClipboardList className="w-4 h-4" />
            </div>
            <p className="text-xs font-medium text-stone-700 dark:text-stone-300">
              {isEn ? 'No events logged yet' : 'Sin eventos registrados'}
            </p>
            <p className="text-2xs text-stone-500 dark:text-stone-400 leading-snug">
              {isEn
                ? 'Vet visits, vaccines, and weigh-ins you add will sync here.'
                : 'Las consultas, vacunas y pesajes que agregues se sincronizarán aquí.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="relative pl-5 divide-y divide-stone-900/8 dark:divide-white/10 max-h-[340px] overflow-y-auto pr-1">
              {/* Guía vertical del timeline */}
              <div className="absolute left-[7px] top-3 bottom-3 w-px bg-stone-200 dark:bg-stone-800" />

              {(showAllEvents ? timelineEvents.slice(0, 15) : timelineEvents.slice(0, 4)).map(event => (
                <div key={event.id} className="relative py-2 first:pt-0.5 last:pb-0.5">
                  {/* Icono de hito */}
                  <div className="absolute -left-5 top-2.5 first:top-1 w-4 h-4 rounded-full bg-white dark:bg-[#151c17] border border-stone-200 dark:border-stone-700 flex items-center justify-center z-10">
                    {event.icon}
                  </div>

                  {/* Fila limpia de hito clínico */}
                  <div className="space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className={`text-2xs font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${event.badgeClass}`}>
                        {event.badgeText}
                      </span>
                      <span className="text-2xs font-tabular text-stone-500 dark:text-stone-400">
                        {formatDate(event.date, lang)}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-stone-800 dark:text-stone-200 break-words">
                      {event.title}
                    </p>
                    {event.subtitle && (
                      <p className="text-2xs text-stone-500 dark:text-stone-400">
                        {event.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {timelineEvents.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllEvents((prev) => !prev)}
                className="w-full text-center text-2xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline py-1 cursor-pointer"
              >
                {showAllEvents
                  ? (isEn ? 'Show fewer events' : 'Ver menos eventos')
                  : (isEn ? `Show all (${Math.min(timelineEvents.length, 15)})` : `Ver todos (${Math.min(timelineEvents.length, 15)})`)}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Enlace al Expediente Clínico */}
      {onSelectTab && (
        <button
          type="button"
          onClick={() => onSelectTab('medical')}
          className="w-full mt-1 py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200/80 dark:bg-stone-800/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-semibold flex items-center justify-between transition-colors border border-stone-200/60 dark:border-stone-700/60 cursor-pointer"
        >
          <span>{isEn ? 'View medical records' : 'Ver expediente clínico'}</span>
          <ChevronRight className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400" />
        </button>
      )}
    </div>
  );
};

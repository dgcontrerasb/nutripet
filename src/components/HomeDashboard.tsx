import React, { useMemo, useState, useEffect } from 'react';
import {
  Calculator,
  AlertTriangle,
  Bell,
  QrCode,
  ArrowRight,
  Compass,
  CheckCircle2,
  Circle,
  Lock,
  Plus,
  Edit3,
  Droplets,
  CalendarClock,
  Utensils,
  X,
  LogIn
} from 'lucide-react';
import { AppTab, BreedInfo, CalculationResult, PetProfile, Reminder } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  formatPortion,
  formatWaterRange,
  formatWeight
} from '../utils/units';

interface HomeDashboardProps {
  profile: PetProfile;
  isProfileEmpty: boolean;
  isAuthenticated: boolean;
  isProOrTrial: boolean;
  result: CalculationResult;
  activeDiet: 'kibble' | 'mixed' | 'barf';
  selectedBreedInfo?: BreedInfo;
  reminders: Reminder[];
  onSelectTab: (tab: AppTab) => void;
  onOpenQuickCreatePet: (type?: 'dog' | 'cat') => void;
  onOpenBiometricsEditor: () => void;
  onGoToSignIn: () => void;
}

type ChecklistStepId = 'portions' | 'foods' | 'preventive';

const CHECKLIST_DISMISSED_KEY = 'nutripet_home_checklist_dismissed_v1';

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  profile,
  isProfileEmpty,
  isAuthenticated,
  isProOrTrial,
  result,
  activeDiet,
  selectedBreedInfo,
  reminders,
  onSelectTab,
  onOpenQuickCreatePet,
  onOpenBiometricsEditor,
  onGoToSignIn,
}) => {
  const { lang, isEn } = useLanguage();
  const [photoError, setPhotoError] = useState(false);

  const checklistStorageKey = `nutripet_home_steps_${profile.id}`;
  const [completedSteps, setCompletedSteps] = useState<Record<ChecklistStepId, boolean>>({
    portions: false,
    foods: false,
    preventive: false,
  });
  const [checklistDismissed, setChecklistDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CHECKLIST_DISMISSED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setPhotoError(false);
    try {
      const raw = localStorage.getItem(checklistStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setCompletedSteps({
          portions: Boolean(parsed?.portions),
          foods: Boolean(parsed?.foods),
          preventive: Boolean(parsed?.preventive),
        });
      } else {
        setCompletedSteps({ portions: false, foods: false, preventive: false });
      }
    } catch {
      setCompletedSteps({ portions: false, foods: false, preventive: false });
    }
  }, [checklistStorageKey, profile.photoUrl]);

  const markStepAndNavigate = (stepId: ChecklistStepId, tab: AppTab) => {
    const next = { ...completedSteps, [stepId]: true };
    setCompletedSteps(next);
    try {
      localStorage.setItem(checklistStorageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    onSelectTab(tab);
  };

  const dismissChecklist = () => {
    setChecklistDismissed(true);
    try {
      localStorage.setItem(CHECKLIST_DISMISSED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);
  const barfDaily = result.barfBreakdown?.totalGrams || Math.round(result.kibbleDailyGrams * 2.1);

  const primaryRationText = useMemo(() => {
    if (activeDiet === 'barf') {
      return formatPortion(barfDaily, lang);
    }
    if (activeDiet === 'mixed') {
      const halfKibble = Math.round(result.kibbleDailyGrams * 0.5);
      const halfFresh = Math.round(barfDaily * 0.5);
      return `${formatPortion(halfKibble, lang)} + ${formatPortion(halfFresh, lang)}`;
    }
    return formatPortion(result.kibbleDailyGrams, lang);
  }, [activeDiet, barfDaily, result.kibbleDailyGrams, lang]);

  const dietLabel = useMemo(() => {
    if (activeDiet === 'barf') return isEn ? 'BARF / Natural' : 'Dieta BARF';
    if (activeDiet === 'mixed') return isEn ? 'Mixed (50/50)' : 'Dieta Mixta';
    return isEn ? 'Dry kibble' : 'Croquetas';
  }, [activeDiet, isEn]);

  const nextReminder = useMemo(() => {
    const pending = reminders
      .filter((r) => !r.completed && r.petId === profile.id)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    if (pending.length === 0) return null;
    const first = pending[0];
    return {
      ...first,
      daysUntil: getDaysUntil(first.dueDate),
    };
  }, [reminders, profile.id]);

  const formattedToday = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isEn ? 'en-US' : 'es-ES', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date());
    } catch {
      return '';
    }
  }, [isEn]);

  const breedLabel = selectedBreedInfo
    ? selectedBreedInfo.name
    : profile.type === 'dog'
      ? (isEn ? 'Dog' : 'Perro')
      : (isEn ? 'Cat' : 'Gato');

  const checklistItems: Array<{
    id: ChecklistStepId;
    title: string;
    subtitle: string;
    tab: AppTab;
  }> = [
    {
      id: 'portions',
      title: isEn ? `Review ${profile.name}'s daily ration` : `Revisa la ración diaria de ${profile.name}`,
      subtitle: isEn ? 'Check exact grams, meals, and bag duration.' : 'Verifica gramos exactos, tomas y duración del saco.',
      tab: 'calculator',
    },
    {
      id: 'foods',
      title: isEn ? 'Check toxic & safe foods' : 'Consulta el Semáforo de alimentos',
      subtitle: isEn ? 'Know what is lethal or safe before sharing food.' : 'Identifica en segundos qué es tóxico o seguro.',
      tab: 'foods',
    },
    {
      id: 'preventive',
      title: isEn ? 'Set up vaccines or SOS QR ID' : 'Configura vacunas o Ficha QR SOS',
      subtitle: isEn ? 'Keep preventive care and rescue contact ready.' : 'Ten alertas sanitarias y carnet de emergencia listos.',
      tab: 'reminders',
    },
  ];

  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const showChecklist = !isProfileEmpty && !checklistDismissed && completedCount < checklistItems.length;

  const quickActions: Array<{
    tab: AppTab;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    isPro?: boolean;
  }> = [
    {
      tab: 'calculator',
      title: isEn ? 'Portions & Diet' : 'Porciones & Dieta',
      subtitle: isEn ? 'How much to serve today' : 'Cuánto servir hoy',
      icon: Calculator,
    },
    {
      tab: 'foods',
      title: isEn ? 'Can they eat this?' : '¿Puede comer esto?',
      subtitle: isEn ? 'Food safety traffic light' : 'Semáforo de alimentos',
      icon: AlertTriangle,
    },
    {
      tab: 'reminders',
      title: isEn ? 'Vaccines & Alerts' : 'Vacunas & Alertas',
      subtitle: isEn ? 'Preventive health radar' : 'Calendario preventivo',
      icon: Bell,
      isPro: true,
    },
    {
      tab: 'sheet',
      title: isEn ? 'Pet ID & SOS QR' : 'Ficha & QR SOS',
      subtitle: isEn ? 'Emergency rescue card' : 'Carnet de emergencia',
      icon: QrCode,
      isPro: true,
    },
  ];

  const handleStartTour = () => {
    window.dispatchEvent(new Event('nutripet_start_tour'));
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Cabecera editorial limpia (sin banner pesado ni caja) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div className="space-y-1">
          {formattedToday && (
            <p className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 capitalize">
              {formattedToday}
            </p>
          )}
          <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-100 tracking-tight leading-tight">
            {isProfileEmpty
              ? (isEn ? 'Start in 30 seconds' : 'Empieza en 30 segundos')
              : (isEn ? `Today with ${profile.name}` : `Hoy con ${profile.name}`)}
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl">
            {isProfileEmpty
              ? (isEn
                  ? 'You are exploring NutriPet with Boby (sample profile). Create your pet to get their exact daily ration and care plan.'
                  : 'Estás explorando NutriPet con Boby (perfil de ejemplo). Crea tu mascota para calcular su ración exacta y plan de cuidado.')
              : (isEn
                  ? 'Here is what matters today: daily ration, hydration, and upcoming care.'
                  : 'Lo esencial para hoy: ración diaria, hidratación y próximo cuidado.')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartTour}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-stone-800/80 border border-stone-200/80 dark:border-stone-800 transition-colors cursor-pointer shrink-0"
        >
          <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{isEn ? 'Guided tour' : 'Tour guiado'}</span>
        </button>
      </div>

      {/* Bloque 1: Resumen principal del día (1 sola superficie limpia, sin card-in-card) */}
      <section
        id="home-today-summary"
        className="rounded-2xl bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 shadow-2xs overflow-hidden"
      >
        {/* Cabecera de identidad de la mascota */}
        <div className="px-4 sm:px-6 py-4 border-b border-stone-900/8 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-200/80 dark:border-stone-700 overflow-hidden flex items-center justify-center shrink-0">
              {profile.photoUrl && !photoError ? (
                <img
                  src={profile.photoUrl}
                  alt={profile.name}
                  onError={() => setPhotoError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl" aria-hidden="true">
                  {profile.type === 'dog' ? '🐶' : '🐱'}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 truncate">
                  {profile.name}
                </h2>
                {isProfileEmpty && (
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                    {isEn ? 'Demo preview' : 'Ejemplo'}
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                {breedLabel} · <span className="font-tabular font-semibold text-stone-700 dark:text-stone-200">{formatWeight(profile.weightKg, lang)}</span>
                {' · '}
                {dietLabel}
              </p>
            </div>
          </div>

          {!isProfileEmpty && (
            <button
              type="button"
              onClick={onOpenBiometricsEditor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 bg-stone-50 dark:bg-stone-800/80 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 border border-stone-200/80 dark:border-stone-700 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEn ? 'Edit profile' : 'Editar datos'}</span>
            </button>
          )}
        </div>

        {/* Tira de 3 métricas esenciales separadas por divisores sutiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-900/8 dark:divide-white/10">
          {/* KPI 1: Ración diaria */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{isEn ? 'Daily ration' : 'Ración de hoy'}</span>
              </span>
              <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                {result.mealsPerDay} {isEn ? 'meals/day' : 'tomas/día'}
              </span>
            </div>
            <div>
              <p className="font-tabular text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight leading-none">
                {primaryRationText}
              </p>
              <button
                type="button"
                onClick={() => onSelectTab('calculator')}
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <span>{isEn ? 'Adjust portions' : 'Ver detalle y ajustar'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* KPI 2: Agua diaria */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{isEn ? 'Daily hydration' : 'Agua diaria'}</span>
            </span>
            <div>
              <p className="font-tabular text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight leading-none">
                {waterRange.text}{' '}
                <span className="text-sm font-semibold text-stone-500 dark:text-stone-400">
                  {waterRange.unit}
                </span>
              </p>
              <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                {isEn ? 'Fresh, clean water available all day' : 'Agua fresca renovada durante el día'}
              </p>
            </div>
          </div>

          {/* KPI 3: Próximo cuidado / Vacunas */}
          <div className="p-4 sm:p-5 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <CalendarClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{isEn ? 'Next care' : 'Próximo cuidado'}</span>
              </span>
              {!isProOrTrial && (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50">
                  <Lock className="w-2.5 h-2.5" />
                  <span>PRO</span>
                </span>
              )}
            </div>

            {nextReminder ? (
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                  {nextReminder.name}
                </p>
                <p
                  className={`text-xs font-semibold mt-0.5 ${
                    nextReminder.daysUntil < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : nextReminder.daysUntil <= 3
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-stone-500 dark:text-stone-400'
                  }`}
                >
                  {nextReminder.daysUntil < 0
                    ? (isEn
                        ? `Overdue by ${Math.abs(nextReminder.daysUntil)}d`
                        : `Vencido hace ${Math.abs(nextReminder.daysUntil)} días`)
                    : nextReminder.daysUntil === 0
                      ? (isEn ? 'Due today' : 'Para hoy')
                      : nextReminder.daysUntil === 1
                        ? (isEn ? 'Tomorrow' : 'Mañana')
                        : (isEn ? `In ${nextReminder.daysUntil} days` : `En ${nextReminder.daysUntil} días`)}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTab('reminders')}
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span>{isEn ? 'Open calendar' : 'Revisar en Vacunas'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {isEn ? 'All caught up' : 'Sin alertas pendientes'}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectTab('reminders')}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span>{isEn ? 'Schedule vaccine or checkup' : 'Programar vacuna o control'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Franja de acción rápida exclusiva para modo Demo / 0 mascotas */}
        {isProfileEmpty && (
          <div className="px-4 sm:px-6 py-4 bg-stone-50/90 dark:bg-stone-900/60 border-t border-stone-900/8 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100">
                {isEn ? 'Ready to calculate for your own pet?' : '¿Calculamos el plan real de tu mascota?'}
              </p>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {isEn ? 'Takes 10 seconds: species, name, and weight.' : 'Toma 10 segundos: especie, nombre y peso.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenQuickCreatePet('dog')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'Add my dog' : 'Crear mi perro'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenQuickCreatePet('cat')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-100 border border-stone-200 dark:border-stone-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'Add my cat' : 'Crear mi gato'}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Invitación discreta y honesta a iniciar sesión con Google (solo si es invitado) */}
      {!isAuthenticated && (
        <div className="px-4 sm:px-5 py-3.5 rounded-2xl bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100">
              {isEn ? 'Save your pet in the cloud' : 'Guarda a tu mascota en la nube'}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {isEn
                ? 'Sign in with Google to sync across devices and activate a 15-day free Pro trial (no card required).'
                : 'Inicia sesión con Google para sincronizar tus datos y activar 15 días de prueba Pro gratis (sin tarjeta).'}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToSignIn}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{isEn ? 'Continue with Google' : 'Continuar con Google'}</span>
          </button>
        </div>
      )}

      {/* Bloque 2: Checklist opcional "Primeros pasos" (solo con mascota real, descartable) */}
      {showChecklist && (
        <section className="rounded-2xl bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 overflow-hidden">
          <div className="px-4 sm:px-6 py-3.5 border-b border-stone-900/8 dark:border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                {isEn ? `First steps with ${profile.name}` : `Primeros pasos con ${profile.name}`}
              </h2>
              <span className="font-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full shrink-0">
                {completedCount}/{checklistItems.length}
              </span>
            </div>
            <button
              type="button"
              onClick={dismissChecklist}
              className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer shrink-0"
            >
              <span>{isEn ? 'Hide' : 'Ocultar'}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-stone-900/8 dark:divide-white/10">
            {checklistItems.map((item) => {
              const isDone = completedSteps[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markStepAndNavigate(item.id, item.tab)}
                  className="w-full px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors cursor-pointer group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {isDone ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4.5 h-4.5 text-stone-300 dark:text-stone-600 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0 mt-0.5 transition-colors" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs sm:text-sm font-semibold ${
                          isDone
                            ? 'line-through text-stone-400 dark:text-stone-500'
                            : 'text-stone-800 dark:text-stone-100'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0 transition-colors" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Bloque 3: 4 accesos rápidos orientados a tareas */}
      <section className="space-y-3">
        <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-stone-500 dark:text-stone-400 px-0.5">
          {isEn ? 'What do you need right now?' : '¿Qué necesitas hacer ahora?'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            const isLockedPro = Boolean(action.isPro && !isProOrTrial);
            return (
              <button
                key={action.tab}
                type="button"
                onClick={() => onSelectTab(action.tab)}
                className="p-4 rounded-2xl bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 hover:border-emerald-600/40 dark:hover:border-emerald-500/40 text-left flex flex-col justify-between gap-3 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isLockedPro
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400'
                        : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  {isLockedPro && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800/50">
                      <Lock className="w-2.5 h-2.5" />
                      <span>PRO</span>
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                      {action.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 shrink-0 transition-colors" />
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-snug">
                    {action.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

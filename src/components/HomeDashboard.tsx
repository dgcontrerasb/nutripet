import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarHeart,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Compass,
  Droplets,
  Lock,
  LogIn,
  PawPrint,
  Plus,
  QrCode,
  X
} from 'lucide-react';
import { DietPicker } from './DietPicker';
import { RationChangeNotice } from './RationChangeNotice';
import { CatSilhouette } from './CatSilhouette';
import { SHARP_PHOTO_SIDE } from '../utils/petPhoto';
import { FoodPlate } from './FoodPicture';
import { getDailyTotals } from '../utils/mealPlan';
import { AppTab, BreedInfo, CalculationResult, PetProfile, Reminder } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { formatPortion, formatWaterRange, formatWeight } from '../utils/units';
import {
  formatMealTime,
  getCurrentMealIndex,
  getTodayMeals,
  localDay,
  readSavedRoutine,
  readServedMeals,
  saveServedMeals,
  toMinutes
} from '../utils/todayMeals';

interface HomeDashboardProps {
  profile: PetProfile;
  isProfileEmpty: boolean;
  isAuthenticated: boolean;
  isProOrTrial: boolean;
  result: CalculationResult;
  activeDiet: 'kibble' | 'mixed' | 'barf';
  onDietChange: (diet: 'kibble' | 'mixed' | 'barf') => void;
  selectedBreedInfo?: BreedInfo;
  reminders: Reminder[];
  onSelectTab: (tab: AppTab) => void;
  onOpenQuickCreatePet: (type?: 'dog' | 'cat') => void;
  onOpenBiometricsEditor: () => void;
  onGoToSignIn: () => void;
  onPhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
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
  onDietChange,
  selectedBreedInfo,
  reminders,
  onSelectTab,
  onOpenQuickCreatePet,
  onOpenBiometricsEditor,
  onGoToSignIn,
  onPhotoUpload,
}) => {
  const { lang, isEn } = useLanguage();
  const [photoError, setPhotoError] = useState(false);
  const [smallPhotoUrl, setSmallPhotoUrl] = useState<string | undefined>();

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
  const waterText = isEn
    ? `Water: ${waterRange.text} ${waterRange.unit}`
    : `Agua: entre ${Math.round(result.waterDailyMl.min / 10) * 10} y ${Math.round(result.waterDailyMl.max / 10) * 10} ml`;

  // La hora se refresca sola para que la comida que toca (y el día) no se queden atrás con la app abierta
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  const today = localDay(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const meals = getTodayMeals(profile, result, activeDiet, isEn, isProfileEmpty);

  // En la mascota de ejemplo la marca solo dura mientras se mira la pantalla
  const [served, setServed] = useState<number[]>([]);
  useEffect(() => {
    setServed(isProfileEmpty ? [] : readServedMeals(profile.id, today));
  }, [profile.id, today, isProfileEmpty]);
  const validServed = served.filter(i => i < meals.length);
  const toggleServed = (index: number) => {
    const next = validServed.includes(index) ? validServed.filter(i => i !== index) : [...validServed, index].sort();
    setServed(next);
    if (!isProfileEmpty) saveServedMeals(profile.id, today, next);
  };

  const currentIndex = getCurrentMealIndex(meals, validServed, nowMinutes);
  const currentMeal = currentIndex >= 0 ? meals[currentIndex] : null;
  const foodText = (food: 'kibble' | 'natural') =>
    food === 'kibble' ? (isEn ? 'of kibble' : 'de croquetas') : (isEn ? 'of natural food' : 'de comida natural');
  const dailyTotal = getDailyTotals(result, activeDiet)
    .map(({ food, grams }) => `${formatPortion(grams, lang)} ${foodText(food)}`)
    .join(isEn ? ' and ' : ' y ');
  const mealArticle: Record<string, string> = { Desayuno: 'El desayuno', Almuerzo: 'El almuerzo', Merienda: 'La merienda', Cena: 'La cena' };
  const mealTitle = !currentMeal
    ? (isEn ? 'All done for today' : 'Listo por hoy')
    : isEn
      ? `${profile.name}’s ${currentMeal.name.toLowerCase()}`
      : mealArticle[currentMeal.name]
        ? `${mealArticle[currentMeal.name]} de ${profile.name}`
        : currentMeal.name;

  const nextRoutine = useMemo(() => {
    if (isProfileEmpty) return null;
    return readSavedRoutine(profile.id).find(r => (toMinutes(r.time) ?? -1) >= nowMinutes) ?? null;
  }, [profile.id, isProfileEmpty, nowMinutes]);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const hasPhoto = Boolean(profile.photoUrl) && !photoError;
  // Fotos guardadas en pequeño por versiones anteriores: en PC se muestran a su tamaño, sin estirarlas
  const isSmallPhoto = hasPhoto && smallPhotoUrl === profile.photoUrl;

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

  const breedLabel = selectedBreedInfo
    ? selectedBreedInfo.name
    : (isEn ? 'Mixed Breed' : 'Mestizo / Criollo');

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

  const handleStartTour = () => {
    window.dispatchEvent(new Event('nutripet_start_tour'));
  };

  const reminderWhen = !nextReminder
    ? (isEn ? 'Add a vaccine or checkup' : 'Agrega una vacuna o un control')
    : nextReminder.daysUntil < 0
      ? (isEn ? `Overdue by ${-nextReminder.daysUntil} days` : `Vencido hace ${-nextReminder.daysUntil} ${nextReminder.daysUntil === -1 ? 'día' : 'días'}`)
      : nextReminder.daysUntil === 0
        ? (isEn ? 'Today' : 'Hoy')
        : nextReminder.daysUntil === 1
          ? (isEn ? 'Tomorrow' : 'Mañana')
          : (isEn ? `In ${nextReminder.daysUntil} days` : `En ${nextReminder.daysUntil} días`);

  const rows: Array<{
    id: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    title: string;
    detail: string;
    onClick?: () => void;
    locked?: boolean;
    urgent?: boolean;
  }> = [
    {
      id: 'water',
      icon: Droplets,
      title: waterText,
      detail: isEn ? 'Change it at least once a day' : 'Cámbiala al menos una vez al día'
    },
    {
      id: 'care',
      icon: CalendarHeart,
      title: nextReminder ? nextReminder.name : (isEn ? 'No pending care' : 'Sin cuidados pendientes'),
      detail: reminderWhen,
      onClick: () => onSelectTab('reminders'),
      locked: !isProOrTrial,
      urgent: Boolean(nextReminder && nextReminder.daysUntil < 0)
    },
    {
      id: 'routine',
      icon: Clock,
      title: isEn ? 'Today’s routine' : 'Su rutina de hoy',
      detail: nextRoutine
        ? `${isEn ? 'Next' : 'Sigue'}: ${nextRoutine.activity}, ${formatMealTime(nextRoutine.time, isEn)}`
        : (isEn ? 'Meals, water, walks and play' : 'Comidas, agua, paseos y juego'),
      onClick: () => onSelectTab('routine')
    },
    {
      id: 'foods',
      icon: AlertTriangle,
      title: isEn ? 'Can they eat this?' : '¿Puede comer esto?',
      detail: isEn ? 'Check a food before sharing it' : 'Revisa un alimento antes de dárselo',
      onClick: () => onSelectTab('foods')
    },
    {
      id: 'sheet',
      icon: QrCode,
      title: isEn ? 'Pet ID and SOS QR' : 'Ficha y QR SOS',
      detail: isEn ? 'In case they get lost' : 'Por si se pierde o hay una emergencia',
      onClick: () => onSelectTab('sheet'),
      locked: !isProOrTrial
    },
    {
      id: 'profile',
      icon: PawPrint,
      title: isEn ? `${profile.name}’s details` : `Datos de ${profile.name}`,
      detail: `${breedLabel} · ${formatWeight(profile.weightKg, lang).replace(' ', '\u00a0')}`,
      onClick: onOpenBiometricsEditor
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in">
      {/* En pantallas anchas, foto y comida forman una sola tarjeta; lo demás va debajo a todo el ancho */}
      <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:overflow-hidden lg:rounded-3xl lg:border lg:border-stone-900/10 lg:dark:border-white/10 lg:bg-[#ffffff] lg:dark:bg-[#161e19]">
      {/* Foto grande. En el celular la cabecera flota encima */}
      <div className="relative h-80 lg:h-auto lg:min-h-[30rem] overflow-hidden bg-gradient-to-b from-[#f8ead3] to-[#f1dcb8]">
        {hasPhoto ? (
          <>
            {isSmallPhoto && (
              <img src={profile.photoUrl} alt="" className="absolute inset-0 hidden h-full w-full scale-125 object-cover blur-2xl lg:block" />
            )}
            <img
              src={profile.photoUrl}
              alt={profile.name}
              onLoad={e => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                setSmallPhotoUrl(Math.min(naturalWidth, naturalHeight) < SHARP_PHOTO_SIDE ? profile.photoUrl : undefined);
              }}
              onError={() => setPhotoError(true)}
              className={`absolute inset-0 h-full w-full object-cover object-[50%_30%] ${isSmallPhoto ? 'lg:inset-auto lg:left-1/2 lg:top-[43%] lg:h-72 lg:w-72 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:rounded-3xl lg:ring-4 lg:ring-white/80' : ''}`}
            />
          </>
        ) : (
          <>
            {profile.type === 'cat' ? (
              <CatSilhouette className="absolute bottom-10 left-8 h-48 w-auto lg:bottom-32 lg:left-1/2 lg:h-64 lg:-translate-x-1/2" />
            ) : (
              <img src="/silueta-mascota.webp" alt="" className="absolute bottom-10 left-6 h-44 w-auto lg:bottom-32 lg:left-1/2 lg:h-64 lg:-translate-x-1/2" />
            )}
            {!isProfileEmpty && (
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="absolute bottom-14 right-4 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-stone-900 shadow-sm cursor-pointer hover:bg-stone-50 lg:bottom-auto lg:top-5 lg:right-5"
              >
                <Camera className="h-4.5 w-4.5" />
                <span>{isEn ? 'Add a photo' : 'Poner su foto'}</span>
              </button>
            )}
          </>
        )}
        <div className={`absolute inset-x-0 bottom-0 hidden items-end justify-between gap-4 px-7 pb-6 pt-24 lg:flex ${hasPhoto ? 'bg-gradient-to-t from-black/75 via-black/40 to-transparent text-white' : 'text-[#1c1917]'}`}>
          <div className="min-w-0">
            <p className="font-heading text-4xl font-extrabold leading-tight break-words">{profile.name}</p>
            <p className="mt-0.5 text-sm font-semibold break-words">{breedLabel} · {formatWeight(profile.weightKg, lang).replace(' ', '\u00a0')}</p>
          </div>
          {hasPhoto && !isProfileEmpty && (
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-[#ffffff] px-4 text-sm font-bold text-[#1c1917] cursor-pointer hover:bg-[#f1efe9]"
            >
              <Camera className="h-4 w-4" />
              <span>{isSmallPhoto ? (isEn ? 'Improve photo' : 'Mejorar foto') : (isEn ? 'Change photo' : 'Cambiar foto')}</span>
            </button>
          )}
        </div>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={onPhotoUpload}
          className="hidden"
          aria-label={isEn ? 'Pet photo' : 'Foto de la mascota'}
        />
      </div>

        <section
          id="home-today-summary"
          className="relative -mt-8 rounded-t-[2rem] bg-[#ffffff] dark:bg-[#161e19] px-5 pt-6 sm:px-8 sm:pt-8 lg:mt-0 lg:rounded-none lg:p-8"
        >
          {/* La comida que toca */}
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              {isProfileEmpty && (
                <p className="mb-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                  {isEn ? 'Sample pet' : 'Mascota de ejemplo'}
                </p>
              )}
              <h1 className="font-heading text-2xl sm:text-4xl font-extrabold leading-[1.1] text-stone-900 dark:text-stone-100 break-words">
                {mealTitle}
              </h1>
              <p className="mt-1.5 text-base text-stone-700 dark:text-stone-300">
                {currentMeal ? (
                  <>
                    <strong className="font-extrabold text-stone-900 dark:text-stone-100">{formatPortion(currentMeal.grams, lang)}</strong> {foodText(currentMeal.food)}
                    <span className="block text-sm text-stone-600 dark:text-stone-400">{formatMealTime(currentMeal.time, isEn)}</span>
                  </>
                ) : (
                  isEn ? `${profile.name} has had all of today’s food.` : `${profile.name} ya comió todo lo de hoy.`
                )}
              </p>
            </div>
            <FoodPlate food={(currentMeal ?? meals[meals.length - 1]).food} empty={!currentMeal} className="h-28 w-28 sm:h-36 sm:w-36 shrink-0" />
          </div>

          {!isProfileEmpty && <div className="mt-4 empty:hidden"><RationChangeNotice pet={profile} diet={activeDiet} /></div>}

          {currentMeal && (
            <button
              type="button"
              onClick={() => toggleServed(currentIndex)}
              className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-stone-900 dark:bg-stone-100 px-5 py-4 text-base font-bold text-white dark:text-stone-900 transition-colors cursor-pointer hover:bg-stone-800 dark:hover:bg-white"
            >
              <Check className="h-5 w-5" />
              <span>{isEn ? 'I served it' : 'Ya le serví'}</span>
            </button>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={isEn ? 'Today’s meals' : 'Comidas de hoy'}>
            {meals.map((meal, i) => {
              const done = validServed.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={done}
                  aria-label={isEn ? `${meal.name}: ${done ? 'served' : 'not marked'}` : `${meal.name}: ${done ? 'servido' : 'sin marcar'}`}
                  onClick={() => toggleServed(i)}
                  className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold cursor-pointer transition-colors ${
                    done
                      ? 'border-emerald-700/40 dark:border-emerald-400/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-500'
                  }`}
                >
                  {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4 text-stone-400" />}
                  <span>{meal.name}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-sm text-stone-600 dark:text-stone-400">
            {isEn ? 'Daily total: ' : 'En todo el día: '}
            <strong className="font-bold text-stone-900 dark:text-stone-100">{dailyTotal}</strong>
            <button
              type="button"
              onClick={() => onSelectTab('calculator')}
              className="flex min-h-11 items-center font-semibold text-emerald-700 dark:text-emerald-400 underline underline-offset-2 cursor-pointer"
            >
              {isEn ? 'See how it’s calculated' : 'Ver cómo se calcula'}
            </button>
          </p>

          <div className="mt-6 border-t border-stone-200 dark:border-stone-800 pt-5">
            <DietPicker
              question={isEn ? `What does ${profile.name} eat?` : `¿Qué come ${profile.name}?`}
              value={activeDiet}
              onChange={onDietChange}
              isEn={isEn}
            />
          </div>

        </section>
      </div>

      <div className="space-y-4 lg:mt-4">
        <div className="bg-[#ffffff] dark:bg-[#161e19] px-5 pt-6 pb-2 sm:px-8 lg:bg-transparent lg:dark:bg-transparent lg:p-0">
          {isProfileEmpty && (
            <div className="mb-5 border-t border-stone-200 dark:border-stone-800 pt-5 lg:mb-4 lg:flex lg:items-center lg:justify-between lg:gap-6 lg:rounded-2xl lg:border lg:border-stone-900/10 lg:dark:border-white/10 lg:bg-[#ffffff] lg:dark:bg-[#161e19] lg:p-5">
              <div>
              <h2 className="font-heading text-lg font-extrabold text-stone-900 dark:text-stone-100">
                {isEn ? 'Now with your own pet' : 'Ahora con tu mascota'}
              </h2>
              <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-300">
                {isEn ? 'It takes less than a minute.' : 'Toma menos de un minuto.'}
              </p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 lg:mt-0 lg:w-96 lg:shrink-0">
                {(['dog', 'cat'] as const).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onOpenQuickCreatePet(type)}
                    className={`inline-flex min-h-12 items-center justify-center gap-1.5 rounded-2xl px-3 text-sm font-bold cursor-pointer transition-colors ${
                      type === 'dog'
                        ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:bg-stone-800 dark:hover:bg-white'
                        : 'border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 hover:border-stone-500'
                    }`}
                  >
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>{type === 'dog' ? (isEn ? 'Add my dog' : 'Crear mi perro') : (isEn ? 'Add my cat' : 'Crear mi gato')}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <ul className="border-t border-stone-200 dark:border-stone-800 divide-y divide-stone-200 dark:divide-stone-800 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-3 lg:border-0 lg:divide-y-0">
            {rows.map(row => {
              const Icon = row.icon;
              const content = (
                <>
                  <Icon className="h-6 w-6 shrink-0 text-emerald-700 dark:text-emerald-400" strokeWidth={1.75} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 text-base font-bold leading-snug text-stone-900 dark:text-stone-100">
                      <span className="min-w-0 break-words">{row.title}</span>
                      {row.locked && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 dark:text-amber-300">
                          <Lock className="h-3 w-3" />
                          PRO
                        </span>
                      )}
                    </span>
                    <span className={`block text-sm break-words ${row.urgent ? 'font-semibold text-red-700 dark:text-red-400' : 'text-stone-600 dark:text-stone-400'}`}>
                      {row.detail}
                    </span>
                  </span>
                  {row.onClick && <ChevronRight className="h-5 w-5 shrink-0 text-stone-500" />}
                </>
              );
              return (
                <li key={row.id} className="lg:rounded-2xl lg:border lg:border-stone-900/10 lg:dark:border-white/10 lg:bg-[#ffffff] lg:dark:bg-[#161e19]">
                  {row.onClick ? (
                    <button type="button" onClick={row.onClick} className="flex h-full w-full items-center gap-4 py-3.5 text-left cursor-pointer lg:rounded-2xl lg:px-5 lg:py-5 lg:hover:bg-stone-50 lg:dark:hover:bg-white/5">
                      {content}
                    </button>
                  ) : (
                    <div className="flex h-full items-center gap-4 py-3.5 lg:px-5 lg:py-5">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="space-y-4 px-3 sm:px-5 lg:px-0">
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
                className="inline-flex items-center justify-center gap-2 min-h-11 px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer shrink-0"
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
                  <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 break-words">
                    {isEn ? `First steps with ${profile.name}` : `Primeros pasos con ${profile.name}`}
                  </h2>
                  <span className="font-tabular text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full shrink-0">
                    {completedCount}/{checklistItems.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={dismissChecklist}
                  className="inline-flex min-h-11 items-center gap-1 px-2 -mr-2 text-sm font-semibold text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 transition-colors cursor-pointer shrink-0"
                >
                  <span>{isEn ? 'Hide' : 'Ocultar'}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="divide-y divide-stone-900/8 dark:divide-white/10 lg:grid lg:grid-cols-3 lg:divide-y-0 lg:divide-x">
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
                            className={`text-sm font-semibold ${
                              isDone
                                ? 'line-through text-stone-400 dark:text-stone-500'
                                : 'text-stone-800 dark:text-stone-100'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="text-xs text-stone-600 dark:text-stone-400 break-words">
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

          <button
            type="button"
            onClick={handleStartTour}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
          >
            <Compass className="h-4.5 w-4.5 text-emerald-700 dark:text-emerald-400" />
            <span>{isEn ? 'Take the guided tour' : 'Hacer el recorrido guiado'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

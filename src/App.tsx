import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from './lib/firebase';
import {
  Sparkles,
  Camera,
  Trash2,
  MessageCircle,
  Lock,
  Award,
  ChevronRight
} from 'lucide-react';
import { PetProfile, CalculationResult, BreedInfo, AppTab } from './types';
import { calculatePetNutrition, POPULAR_BREEDS, getSuggestedIdealWeight } from './data';
import { DEMO_PET_PROFILE } from './data/demoPet';
import { UnifiedFoodCalculator } from './components/UnifiedFoodCalculator';
import { FoodTransitionGuide } from './components/FoodTransitionGuide';
import { PetHeaderBar } from './components/PetHeaderBar';
import { PetHealthTimeline } from './components/PetHealthTimeline';
import { ProFeatureLock } from './components/ProFeatureLock';
import { RegistrationLockModal } from './components/RegistrationLockModal';
import { PetProfileHUD } from './components/PetProfileHUD';
import { NutriPetLogo } from './components/NutriPetLogo';
import { Sidebar } from './components/Sidebar';
import { BackToTopButton } from './components/BackToTopButton';
import { LogoutTransitionModal } from './components/LogoutTransitionModal';

// Carga diferida (Code Splitting) de módulos secundarios y modales bajo demanda
const RoutineSchedule = React.lazy(() => import('./components/RoutineSchedule').then(m => ({ default: m.RoutineSchedule })));
const PetTechSheet = React.lazy(() => import('./components/PetTechSheet').then(m => ({ default: m.PetTechSheet })));
const MedicalHistory = React.lazy(() => import('./components/MedicalHistory').then(m => ({ default: m.MedicalHistory })));
const RemindersModule = React.lazy(() => import('./components/RemindersModule').then(m => ({ default: m.RemindersModule })));
const CountryFoodAdvisor = React.lazy(() => import('./components/CountryFoodAdvisor').then(m => ({ default: m.CountryFoodAdvisor })));
const BreedEncyclopedia = React.lazy(() => import('./components/BreedEncyclopedia').then(m => ({ default: m.BreedEncyclopedia })));
const TipsAndGuidesModule = React.lazy(() => import('./components/TipsAndGuidesModule').then(m => ({ default: m.TipsAndGuidesModule })));
const FoodTrafficLight = React.lazy(() => import('./components/FoodTrafficLight').then(m => ({ default: m.FoodTrafficLight })));
const BarfRecipeGenerator = React.lazy(() => import('./components/BarfRecipeGenerator').then(m => ({ default: m.BarfRecipeGenerator })));
const ShareModal = React.lazy(() => import('./components/ShareModal').then(m => ({ default: m.ShareModal })));
const SubscriptionModal = React.lazy(() => import('./components/SubscriptionModal').then(m => ({ default: m.SubscriptionModal })));
const AdminDashboardModal = React.lazy(() => import('./components/AdminDashboardModal').then(m => ({ default: m.AdminDashboardModal })));
const FeedbackModal = React.lazy(() => import('./components/FeedbackModal').then(m => ({ default: m.FeedbackModal })));
const SpotlightTour = React.lazy(() => import('./components/SpotlightTour').then(m => ({ default: m.SpotlightTour })));
import { usePets } from './context/PetContext';
import { useLanguage, parseTabFromPath } from './context/LanguageContext';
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
} from './utils/units';
import { getLocalizedBreed } from './i18n/breedsEn';

const TAB_TITLES: Record<'es' | 'en', Record<AppTab, string>> = {
  es: {
    calculator: 'Porciones & Dieta',
    routine: 'Horarios & Rutina',
    foods: 'Semáforo de Alimentos',
    recipes: 'Dietas BARF & Recetas',
    sheet: 'Ficha & QR Emergencia',
    medical: 'Expediente & Peso',
    reminders: 'Vacunas y Notificaciones',
    advisor: 'Marcas por País & Transición',
    breeds: 'Razas & Susceptibilidad',
    guides: 'Tips & Emergencias',
  },
  en: {
    calculator: 'Portions & Diet',
    routine: 'Schedule & Routine',
    foods: 'Food Safety Guide',
    recipes: 'BARF & Homemade Recipes',
    sheet: 'Pet ID & Emergency QR',
    medical: 'Medical & Weight Log',
    reminders: 'Vaccines & Alerts',
    advisor: 'Brands & Food Transition',
    breeds: 'Breeds & Health Risks',
    guides: 'Tips & First Aid',
  },
};

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, isEn, tabPath, signInPath } = useLanguage();
  const { activePet, updatePetLocal, savePet, updateSubscription, isProOrTrial, trialDaysRemaining, user, isSavingPet, loading: isPetsLoading } = usePets();
  const isAdminUser = user?.email?.toLowerCase() === 'dgcontrerasb@gmail.com';

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('nutripet_dark_mode');
    if (saved !== null) return saved === 'true';
    return false;
  });

  useEffect(() => {
    localStorage.setItem('nutripet_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleToggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  // 🛡️ BLINDAJE DE SEGURIDAD: Transacciones Wompi y PayPal intactas
  const processedPaymentReturnRef = useRef<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get('payment') === 'cancelled') {
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    const wompiTxId = urlParams.get('id') || urlParams.get('transaction_id');
    if (wompiTxId) {
      const currentUser = user || auth.currentUser;
      if (currentUser) {
        const paymentKey = `wompi:${wompiTxId}`;
        if (processedPaymentReturnRef.current === paymentKey) return;
        processedPaymentReturnRef.current = paymentKey;

        const planParam = urlParams.get('plan');
        if (planParam !== 'pro_annual' && planParam !== 'pro_monthly') {
          window.history.replaceState({}, document.title, window.location.pathname);
          alert(
            isEn
              ? 'Could not identify the plan associated with this Wompi payment.'
              : 'No se pudo identificar el plan asociado al pago de Wompi.'
          );
          return;
        }
        const planTier = planParam;
        const planName = isEn
          ? (planTier === 'pro_annual' ? 'NutriPet Pro Annual' : 'NutriPet Pro Monthly')
          : (planTier === 'pro_annual' ? 'NutriPet Pro Anual' : 'NutriPet Pro Mensual');

        updateSubscription(planTier, planName, { wompiTransactionId: wompiTxId }).then(success => {
          window.history.replaceState({}, document.title, window.location.pathname);
          if (success) {
            alert(
              isEn
                ? `Payment successful! Your ${planName} subscription is now active.`
                : `¡Pago exitoso con Wompi! Tu suscripción ${planName} se ha activado automáticamente.`
            );
          } else {
            alert(
              isEn
                ? '🔒 Activation blocked: Could not verify the Wompi transaction.'
                : '🔒 Activación bloqueada: No se pudo verificar la transacción de Wompi.'
            );
          }
        });
      }
      return;
    }

    const paypalToken = urlParams.get('token');
    if (paypalToken) {
      const currentUser = user || auth.currentUser;
      if (currentUser) {
        const paymentKey = `paypal:${paypalToken}`;
        if (processedPaymentReturnRef.current === paymentKey) return;
        processedPaymentReturnRef.current = paymentKey;

        const planParam = urlParams.get('plan');
        const planId = planParam === 'pro_annual' ? 'pro_annual' : 'pro_monthly';

        currentUser.getIdToken()
          .then((idToken: string) =>
            fetch('/api/paypal/capture-order', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${idToken}`
              },
              body: JSON.stringify({
                orderId: paypalToken,
                planId
              })
            })
          )
          .then(async (res) => {
            const data = await res.json().catch(() => null);
            if (res.ok && data?.success && data?.subscription) {
              window.history.replaceState({}, document.title, window.location.pathname);
              const plan = data.subscription.tier || planId;
              const planName = isEn
                ? (plan === 'pro_annual' ? 'NutriPet Pro Annual' : 'NutriPet Pro Monthly')
                : (plan === 'pro_annual' ? 'NutriPet Pro Anual' : 'NutriPet Pro Mensual');
              alert(
                isEn
                  ? `PayPal payment successful! Your ${planName} subscription is now active.`
                  : `¡Pago con PayPal Exitoso! Tu suscripción ${planName} se ha activado automáticamente.`
              );
              window.location.reload();
            } else {
              // Limpiar URL solo ante rechazo definitivo; en error temporal 5xx conservar token para reintentar
              if (res.status === 400 || res.status === 403 || res.status === 409) {
                window.history.replaceState({}, document.title, window.location.pathname);
              } else {
                processedPaymentReturnRef.current = null;
              }
              alert(
                data?.error ||
                  (isEn
                    ? '🔒 Activation blocked: Could not capture or verify the PayPal order.'
                    : '🔒 Activación bloqueada: No se pudo capturar o verificar la orden de PayPal.')
              );
            }
          })
          .catch(err => {
            processedPaymentReturnRef.current = null;
            console.error('Error al capturar orden de PayPal:', err);
            alert(
              isEn
                ? 'Connection error while confirming with PayPal. Reload the page to retry.'
                : 'Error de conexión al confirmar con PayPal. Recarga la página para reintentar.'
            );
          });
      }
    }
  }, [user, updateSubscription, isEn]);

  const isProfileEmpty = activePet == null;
  const profile: PetProfile = activePet || DEMO_PET_PROFILE;

  const setProfile = (updater: React.SetStateAction<PetProfile> | ((prev: PetProfile) => PetProfile)) => {
    if (activePet) {
      const updated = typeof updater === 'function' ? updater(profile) : updater;
      const lowerId = String(updated?.id || '').toLowerCase();
      if (
        lowerId === 'demo_pet_otb' ||
        lowerId === 'defaultpet' ||
        lowerId === 'tempemptypet' ||
        lowerId.includes('demo') ||
        lowerId.includes('default') ||
        lowerId.includes('temp')
      ) {
        console.warn('✖ Escritura bloqueada por ID temporal/demo en setProfile:', updated?.id);
        return;
      }
      updatePetLocal(updated);
    }
  };

  // Enrutamiento nativo con React Router sincronizado con la URL actual (ES y /en/...)
  const activeTab: AppTab = parseTabFromPath(location.pathname);

  // Normalizar alias o rutas desconocidas a su ruta canónica en el idioma activo preservando query params
  useEffect(() => {
    const canonicalPath = tabPath(activeTab);
    if (location.pathname !== canonicalPath) {
      navigate(`${canonicalPath}${location.search}`, { replace: true });
    }
  }, [activeTab, location.pathname, location.search, navigate, tabPath]);

  // Actualizar el título del documento según la sección activa y el idioma
  useEffect(() => {
    document.title = `${TAB_TITLES[lang][activeTab]} | NutriPet OTB`;
  }, [activeTab, lang]);

  // Navegación por sección usando React Router en el idioma activo
  const setActiveTab = useCallback((tab: AppTab) => {
    const safeTab = tab || 'calculator';
    const targetPath = tabPath(safeTab);
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  }, [location.pathname, navigate, tabPath]);

  const handleSelectTab = setActiveTab;

  const [calculatorSubTab, setCalculatorSubTab] = useState<'budget' | 'biometrics' | 'breed'>('budget');
  const [demoDietPreview, setDemoDietPreview] = useState<'kibble' | 'mixed' | 'barf'>('kibble');
  const [weightInputText, setWeightInputText] = useState<string>(() =>
    profile.weightKg ? String(displayWeightValue(profile.weightKg, lang)) : ''
  );
  const [idealWeightInputText, setIdealWeightInputText] = useState<string>(() =>
    profile.idealWeightKg ? String(displayWeightValue(profile.idealWeightKg, lang)) : ''
  );
  const [weightValidationError, setWeightValidationError] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState<boolean>(false);

  const activeDiet: 'kibble' | 'mixed' | 'barf' = isProfileEmpty
    ? demoDietPreview
    : (profile.diet || 'kibble');

  const handleDietSelectGlobal = useCallback((nextDiet: 'kibble' | 'mixed' | 'barf') => {
    if (isProfileEmpty) {
      setDemoDietPreview(nextDiet);
      return;
    }
    setProfile(prev => ({ ...prev, diet: nextDiet }));
  }, [isProfileEmpty]);

  const openQuickCreatePet = useCallback((preferredType?: 'dog' | 'cat') => {
    window.dispatchEvent(
      new CustomEvent('nutripet_open_add_pet', {
        detail: preferredType ? { type: preferredType } : undefined,
      })
    );
  }, []);

  const handleOpenBiometricsEditor = useCallback(() => {
    if (isProfileEmpty) {
      openQuickCreatePet();
      return;
    }
    setActiveTab('calculator');
    setCalculatorSubTab('biometrics');
    setTimeout(() => {
      document.getElementById('calculator-biometrics-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [isProfileEmpty, openQuickCreatePet, setActiveTab]);

  useEffect(() => {
    setPhotoLoadError(false);
  }, [profile.photoUrl, profile.id]);

  useEffect(() => {
    setWeightInputText(profile.weightKg ? String(displayWeightValue(profile.weightKg, lang)) : '');
    setIdealWeightInputText(profile.idealWeightKg ? String(displayWeightValue(profile.idealWeightKg, lang)) : '');
    setWeightValidationError(null);
  }, [profile.id, profile.type, lang]);

  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const prevUserRef = useRef(user);

  useEffect(() => {
    if (prevUserRef.current && !user) {
      setIsLoggingOut(true);
      try {
        localStorage.removeItem('nutripet_local_pets_v2');
        localStorage.removeItem('nutripet_active_pet_v2');
        localStorage.removeItem('nutripet_local_records_v2');
        localStorage.removeItem('nutripet_local_reminders_v2');
        localStorage.removeItem('nutripet_local_weights_v2');
        localStorage.removeItem('nutripet_local_baths_v2');
      } catch (e) {
        console.warn('Error limpiando caché local al cerrar sesión:', e);
      }

      // Timer de respaldo de seguridad si la animación concluye
      const fallbackTimer = setTimeout(() => {
        setIsLoggingOut(false);
        navigate(signInPath);
      }, 7500);

      return () => clearTimeout(fallbackTimer);
    }
    prevUserRef.current = user;
  }, [user, navigate, signInPath]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  }, [activeTab]);

  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const result: CalculationResult = useMemo(() => {
    return calculatePetNutrition(profile);
  }, [profile]);

  const selectedBreedInfo: BreedInfo | undefined = useMemo(() => {
    const raw = POPULAR_BREEDS.find(b => b.id === profile.breedId);
    return getLocalizedBreed(raw, lang);
  }, [profile.breedId, lang]);

  const availableBreeds = useMemo(() => {
    return POPULAR_BREEDS.filter(b => b.type === profile.type).map(b => getLocalizedBreed(b, lang)!);
  }, [profile.type, lang]);

  const suggestedIdealWeightKg = useMemo(
    () => getSuggestedIdealWeight({ ...profile, idealWeightKg: undefined }),
    [profile.breedId, profile.weightKg, profile.condition]
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert(
        isEn
          ? 'The photo is too large. Please select an image under 10MB.'
          : 'La foto es demasiado pesada. Selecciona una imagen menor a 10MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 256;
        const MAX_HEIGHT = 256;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.5);
          setProfile(prev => ({ ...prev, photoUrl: compressedBase64 }));
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setProfile(prev => ({ ...prev, photoUrl: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTypeChange = (newType: 'dog' | 'cat') => {
    if (isProfileEmpty) {
      openQuickCreatePet(newType);
      return;
    }
    const defaultBreed = POPULAR_BREEDS.find(b => b.type === newType);
    const nextKg = newType === 'dog' ? 15 : 4.5;
    setProfile(prev => ({
      ...prev,
      type: newType,
      breedId: defaultBreed ? defaultBreed.id : '',
      weightKg: nextKg
    }));
    setWeightInputText(String(displayWeightValue(nextKg, lang)));
    setWeightValidationError(null);
  };

  const handleWeightInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isProfileEmpty) {
      openQuickCreatePet(profile.type);
      return;
    }
    const sanitized = sanitizeDecimalInput(e.target.value);
    setWeightInputText(sanitized);

    if (sanitized === '') {
      setWeightValidationError(validateWeightBySpecies(null, profile.type, lang));
      return;
    }

    const parsed = parseDecimalInput(sanitized);
    if (parsed === null) {
      return;
    }

    const nextKg = isEn ? lbToKg(parsed) : Number(parsed.toFixed(2));
    const err = validateWeightBySpecies(nextKg, profile.type, lang);
    setWeightValidationError(err);
    if (!err) {
      setProfile(prev => ({ ...prev, weightKg: nextKg }));
    }
  };

  const handleWeightAdjust = (deltaDisplayUnit: number) => {
    if (isProfileEmpty) {
      openQuickCreatePet(profile.type);
      return;
    }
    const currentKg = profile.weightKg || (profile.type === 'dog' ? 15 : 4.5);
    const deltaKg = isEn ? lbToKg(Math.abs(deltaDisplayUnit)) * Math.sign(deltaDisplayUnit) : deltaDisplayUnit;
    const rawNext = Number((currentKg + deltaKg).toFixed(2));
    const maxKg = profile.type === 'cat' ? 18 : 110;
    const minKg = profile.type === 'cat' ? 0.3 : 0.5;
    const clampedKg = Math.min(maxKg, Math.max(minKg, rawNext));
    setProfile(prev => ({ ...prev, weightKg: clampedKg }));
    setWeightInputText(String(displayWeightValue(clampedKg, lang)));
    setWeightValidationError(null);
  };

  return (
    <div
      className={`min-h-screen flex flex-col overflow-x-clip transition-colors duration-300 ${
        darkMode ? 'dark bg-[#0f1512] text-stone-100' : 'bg-[#f5f4f0] text-stone-800'
      }`}
    >

      {/* Franja informativa a ancho completo en flujo normal (solo sm+ para ganar espacio en móvil) */}
      <div className="hidden sm:block w-full bg-stone-900 text-stone-300 text-xs py-1.5 px-4 text-center font-medium no-print">
        <span className="inline-flex items-center gap-1.5 text-emerald-400">
          <Sparkles className="w-3.5 h-3.5" />{' '}
          {isEn
            ? 'General pet nutrition & wellness guidance'
            : 'Referencias generales de alimentación y bienestar para mascotas'}
        </span>
        <span className="mx-2 text-stone-600 hidden sm:inline">•</span>
        <span className="hidden sm:inline text-stone-300">
          {isEn
            ? 'Photo pet profile, daily portions, and practical care tips'
            : 'Ficha con foto de tu mascota, porciones sugeridas y consejos prácticos'}
        </span>
      </div>

      {/* Cabecera Superior Pegajosa Única (Barra de usuario pegada a 0px sobre el menú) */}
      <header className="sticky top-0 left-0 right-0 z-40 w-full no-print shadow-xs bg-white dark:bg-stone-900">
        <PetHeaderBar
          onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
          onOpenAdminModal={() => setShowAdminModal(true)}
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
        />
      </header>

      {/* Contenedor Principal sin padding artificial superior (0px de hueco bajo PetHeaderBar) */}
      <div className="flex-grow flex flex-col lg:flex-row w-full items-start">
        {/* Barra Lateral estilo Workspace */}
        <div className="w-full lg:w-auto shrink-0 lg:self-stretch">
          <Sidebar
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            isProOrTrial={isProOrTrial}
            trialDaysRemaining={trialDaysRemaining}
            onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
            onOpenAdminModal={isAdminUser ? () => setShowAdminModal(true) : undefined}
            onOpenFeedbackModal={() => setShowFeedbackModal(true)}
            petName={activePet ? activePet.name : (isEn ? 'Demo preview' : 'Vista de ejemplo')}
            petType={profile.type}
            petPhotoUrl={activePet?.photoUrl}
            hasActivePet={Boolean(activePet)}
            darkMode={darkMode}
            onToggleDarkMode={handleToggleDarkMode}
          />
        </div>

        {/* Contenido Principal con Respiro Armónico y Equilibrado */}
        <main className="flex-grow flex-1 w-full px-3 sm:px-5 lg:pl-3 lg:pr-6 pt-2 sm:pt-3 pb-4 lg:pb-6 space-y-3 sm:space-y-4 overflow-x-hidden">
          {/* VISTA 1: PANTALLA PRINCIPAL DISTILL — VARIANTE 3 CON BANDA VERDE BOSQUE */}
          {activeTab === 'calculator' && (() => {
            const pUnit = portionUnit(lang);
            const kibbleDaily = result.kibbleDailyGrams;
            const barfDaily = result.barfBreakdown?.totalGrams || Math.round(kibbleDaily * 2.1);
            const mixedKibble = Math.round(kibbleDaily * 0.5);
            const mixedFresh = Math.round(barfDaily * 0.5);
            const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);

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
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/30">
                                {isEn ? 'Demo preview' : 'Vista de ejemplo'}
                              </span>
                            )}
                            {(profile.isEstimatedProfile || isProfileEmpty) && (
                              <button
                                type="button"
                                onClick={handleOpenBiometricsEditor}
                                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/12 hover:bg-white/20 text-amber-200 border border-white/15 transition-colors cursor-pointer"
                              >
                                <span>{isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-[11px] sm:text-xs text-emerald-100/85 leading-snug">
                            {selectedBreedInfo ? selectedBreedInfo.name : (profile.type === 'dog' ? (isEn ? 'Canine' : 'Canino') : (isEn ? 'Feline' : 'Felino'))}
                            {' · '}
                            <strong className="font-tabular text-white font-semibold">{formatWeight(profile.weightKg, lang)}</strong>
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
                        {isProfileEmpty && (
                          <button
                            type="button"
                            onClick={() => openQuickCreatePet()}
                            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#143826] text-xs font-extrabold transition-colors cursor-pointer"
                          >
                            {isEn ? '+ Create my pet (10s)' : '+ Crear mi mascota (10 s)'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowShareModal(true)}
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
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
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
                                onClick={() => handleDietSelectGlobal(dietOpt)}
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

                      {/* Tira horizontal de métricas en línea (sin sub-cajas) */}
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-8 gap-y-2.5 pt-3.5 border-t border-stone-900/8 dark:border-white/10">
                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            {isEn ? 'Daily Energy (MER)' : 'Calorías (MER)'}
                          </span>
                          <span className="font-tabular text-sm sm:text-base font-extrabold text-emerald-700 dark:text-emerald-400">
                            {result.mer} <span className="text-[11px] font-normal text-stone-500">kcal/d</span>
                          </span>
                        </div>

                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            {isEn ? 'Resting (RER)' : 'Basal (RER)'}
                          </span>
                          <span className="font-tabular text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                            {result.rer} <span className="text-[11px] font-normal text-stone-500">kcal</span>
                          </span>
                        </div>

                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            {isEn ? 'Daily Water' : 'Agua Diaria'}
                          </span>
                          <span className="font-tabular text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100">
                            {waterRange.text} <span className="text-[11px] font-normal text-stone-500">{waterRange.unit}</span>
                          </span>
                        </div>

                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            {isEn ? 'Metabolism' : 'Metabolismo'}
                          </span>
                          <span className="text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-200">
                            {profile.neutered
                              ? (isEn ? 'Neutered' : 'Esterilizado')
                              : (isEn ? 'Not neutered' : 'Sin esterilizar')}
                            {' · '}
                            {profile.ageMonths
                              ? (isEn ? `${Math.max(1, Math.round(profile.ageMonths / 12))} yrs` : `${Math.max(1, Math.round(profile.ageMonths / 12))} años`)
                              : (isEn ? 'Adult' : 'Adulto')}
                          </span>
                        </div>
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
                          ? 'Demo preview (Boby) · Create your pet in 10s to unlock weight, species, and personalized portions.'
                          : 'Vista de ejemplo (Boby) · Crea tu mascota en 10 s para editar especie, peso y raciones personalizadas.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => openQuickCreatePet()}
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
                          onDietChange={handleDietSelectGlobal}
                        />
                      </div>
                    )}

                    {/* SUB-VISTA 2: EDITOR BIOMÉTRICO LIMPIO (UNA SOLA SUPERFICIE, CERO CARD-IN-CARD) */}
                    {calculatorSubTab === 'biometrics' && (
                      <div className="bg-white/95 dark:bg-stone-900/90 border border-stone-900/10 dark:border-white/10 rounded-2xl p-4 sm:p-6 space-y-5 animate-fade-in">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-stone-900/8 dark:border-white/10">
                          <div>
                            <h2 className="font-heading font-extrabold text-sm sm:text-base text-stone-900 dark:text-stone-100">
                              {isEn ? 'Biometric & Metabolic Profile' : 'Perfil Biométrico y Metabólico'}
                            </h2>
                            <p className="text-xs text-stone-500 dark:text-stone-400">
                              {isEn ? `Adjust ${profile.name}’s real physiological data` : `Ajusta los datos fisiológicos reales de ${profile.name}`}
                            </p>
                          </div>
                          {profile.isEstimatedProfile && !isProfileEmpty && (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                              {isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Columna A: Foto + Especie + Nombre + Raza */}
                          <div className="space-y-3.5">
                            <div className="flex items-center gap-3">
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
                              <div className="flex flex-wrap items-center gap-2">
                                <input
                                  type="file"
                                  ref={fileInputRef}
                                  accept="image/*"
                                  onChange={handlePhotoUpload}
                                  className="hidden"
                                  id="upload-pet-photo"
                                />
                                <label
                                  htmlFor={isProfileEmpty ? undefined : 'upload-pet-photo'}
                                  onClick={(e) => {
                                    if (isProfileEmpty) {
                                      e.preventDefault();
                                      openQuickCreatePet(profile.type);
                                    }
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200/80 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold transition-colors cursor-pointer"
                                >
                                  <Camera className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400" />
                                  {profile.photoUrl
                                    ? (isEn ? 'Change Photo' : 'Cambiar Foto')
                                    : (isEn ? 'Upload Photo' : 'Subir Foto')}
                                </label>
                                {profile.photoUrl && !isProfileEmpty && (
                                  <button
                                    type="button"
                                    onClick={removePhoto}
                                    className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> {isEn ? 'Remove' : 'Quitar'}
                                  </button>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => handleTypeChange('dog')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                  profile.type === 'dog'
                                    ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                                    : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 bg-transparent hover:bg-stone-50 dark:hover:bg-stone-800'
                                }`}
                              >
                                <span>{isEn ? '🐶 Dog' : '🐶 Perro'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleTypeChange('cat')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                  profile.type === 'cat'
                                    ? 'border-[#143826] bg-emerald-50/80 dark:bg-emerald-950/60 text-[#143826] dark:text-emerald-200'
                                    : 'border-stone-900/12 dark:border-white/10 text-stone-600 dark:text-stone-300 bg-transparent hover:bg-stone-50 dark:hover:bg-stone-800'
                                }`}
                              >
                                <span>{isEn ? '🐱 Cat' : '🐱 Gato'}</span>
                              </button>
                            </div>

                            <div className="space-y-2">
                              <input
                                type="text"
                                value={profile.name}
                                readOnly={isProfileEmpty}
                                onClick={() => {
                                  if (isProfileEmpty) openQuickCreatePet(profile.type);
                                }}
                                onChange={e => {
                                  if (isProfileEmpty) {
                                    openQuickCreatePet(profile.type);
                                    return;
                                  }
                                  setProfile(prev => ({ ...prev, name: e.target.value }));
                                }}
                                placeholder={isEn ? 'Pet name' : 'Nombre de la mascota'}
                                className="w-full px-3 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-bold text-stone-900 dark:text-stone-100 text-sm"
                              />
                              <select
                                value={profile.breedId}
                                onChange={e => {
                                  if (isProfileEmpty) {
                                    openQuickCreatePet(profile.type);
                                    return;
                                  }
                                  setProfile(prev => ({ ...prev, breedId: e.target.value }));
                                }}
                                className="w-full px-3 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-semibold text-stone-800 dark:text-stone-100 text-xs cursor-pointer"
                              >
                                {availableBreeds.map(b => (
                                  <option key={b.id} value={b.id}>
                                    {b.name} ({b.typicalWeight})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          {/* Columna B: Peso decimal + Parámetros Metabólicos */}
                          <div className="space-y-4">
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                {isEn ? 'Current Weight' : 'Peso Actual'}
                              </label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  inputMode="decimal"
                                  autoComplete="off"
                                  readOnly={isProfileEmpty}
                                  onClick={() => {
                                    if (isProfileEmpty) openQuickCreatePet(profile.type);
                                  }}
                                  value={weightInputText}
                                  onChange={handleWeightInputChange}
                                  aria-label={isEn ? 'Current Weight' : 'Peso Actual'}
                                  className="w-24 px-3 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 font-extrabold font-tabular text-sm text-center bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
                                />
                                <span className="text-xs font-bold text-stone-500">{weightUnit(lang)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleWeightAdjust(isEn ? -1 : -0.5)}
                                  aria-label={isEn ? 'Decrease weight' : 'Disminuir peso'}
                                  className="w-8 h-8 rounded-lg border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-800 hover:bg-stone-100 font-black text-sm cursor-pointer"
                                >
                                  -
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleWeightAdjust(isEn ? 1 : 0.5)}
                                  aria-label={isEn ? 'Increase weight' : 'Aumentar peso'}
                                  className="w-8 h-8 rounded-lg border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-800 hover:bg-stone-100 font-black text-sm cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                              {weightValidationError && (
                                <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                                  {weightValidationError}
                                </p>
                              )}
                            </div>

                            {!isProfileEmpty && (
                              <div className="space-y-1.5">
                                <span className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                  {isEn ? 'Metabolic Details' : 'Parámetros Metabólicos'}
                                </span>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                                  <button
                                    type="button"
                                    onClick={() => setProfile(prev => ({ ...prev, neutered: !prev.neutered, isEstimatedProfile: false }))}
                                    className="px-2.5 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-stone-800 dark:text-stone-200 cursor-pointer text-center"
                                  >
                                    {profile.neutered
                                      ? (isEn ? 'Neutered' : 'Esterilizado')
                                      : (isEn ? 'Not neutered' : 'Sin esterilizar')}
                                  </button>

                                  <select
                                    value={Math.max(1, Math.round((profile.ageMonths || 24) / 12))}
                                    onChange={e => {
                                      const yrs = Number(e.target.value);
                                      const stage = yrs < 1 ? 'puppy_kitten' : yrs >= 7 ? 'senior' : 'adult';
                                      setProfile(prev => ({ ...prev, ageMonths: yrs * 12, stage, isEstimatedProfile: false }));
                                    }}
                                    aria-label={isEn ? 'Age in years' : 'Edad en años'}
                                    className="px-2.5 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
                                  >
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15].map(y => (
                                      <option key={y} value={y}>
                                        {isEn ? `${y} ${y === 1 ? 'yr' : 'yrs'}` : `${y} ${y === 1 ? 'año' : 'años'}`}
                                      </option>
                                    ))}
                                  </select>

                                  <select
                                    value={profile.activity || 'moderate'}
                                    onChange={e => setProfile(prev => ({ ...prev, activity: e.target.value as PetProfile['activity'], isEstimatedProfile: false }))}
                                    aria-label={isEn ? 'Activity level' : 'Nivel de actividad'}
                                    className="px-2.5 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
                                  >
                                    <option value="low">{isEn ? 'Calm' : 'Tranquilo'}</option>
                                    <option value="moderate">{isEn ? 'Moderate' : 'Moderado'}</option>
                                    <option value="high">{isEn ? 'Very Active' : 'Muy Activo'}</option>
                                  </select>
                                </div>
                              </div>
                            )}

                            {!isProfileEmpty && (
                              <div className="space-y-3 pt-1">
                                <div className="space-y-1.5">
                                  <span className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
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
                                          className={`px-2 py-2 rounded-xl border font-bold transition-colors cursor-pointer text-center ${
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

                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between gap-2">
                                    <label
                                      htmlFor="ideal-weight-input"
                                      className="block text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400"
                                    >
                                      {isEn ? 'Target Weight (optional)' : 'Peso Meta (opcional)'}
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setProfile(prev => ({ ...prev, idealWeightKg: suggestedIdealWeightKg }));
                                        setIdealWeightInputText(String(displayWeightValue(suggestedIdealWeightKg, lang)));
                                      }}
                                      className="text-[11px] font-bold text-[#143826] dark:text-emerald-400 hover:underline cursor-pointer"
                                    >
                                      {isEn
                                        ? `Breed avg (${formatWeight(suggestedIdealWeightKg, lang)})`
                                        : `Sugerir (${formatWeight(suggestedIdealWeightKg, lang)})`}
                                    </button>
                                  </div>
                                  <div className="flex items-center gap-2">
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
                                      className="w-24 px-3 py-2 rounded-xl border border-stone-900/15 dark:border-white/15 font-extrabold font-tabular text-sm text-center bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100"
                                    />
                                    <span className="text-xs font-bold text-stone-500">{weightUnit(lang)}</span>
                                    {idealWeightInputText && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setIdealWeightInputText('');
                                          setProfile(prev => ({ ...prev, idealWeightKg: undefined }));
                                        }}
                                        className="text-[11px] font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline cursor-pointer"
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
                                    openQuickCreatePet(profile.type);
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
                                  await savePet(updatedProfile);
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
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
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
                                      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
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
                                          className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-[11px] font-bold text-stone-800 dark:text-stone-200"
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
                </div>

                {/* RAIL DERECHO EN PANTALLAS GRANDES: MEDIDOR RADIAL + TIMELINE CLÍNICO (CERO ESPACIOS VACÍOS) */}
                <aside className="hidden xl:block w-80 shrink-0 xl:sticky xl:top-0">
                  <PetHealthTimeline profile={profile} onSelectTab={handleSelectTab} />
                </aside>

              </div>
            );
          })()}

          {/* VISTAS MODULARES CON CARGA DIFERIDA BAJO DEMANDA */}
          <React.Suspense
            fallback={
              <div className="w-full py-16 flex flex-col items-center justify-center gap-2.5">
                <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-bold text-stone-500 dark:text-stone-400">
                  {isEn ? 'Loading module...' : 'Cargando módulo...'}
                </span>
              </div>
            }
          >
          {activeTab === 'routine' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div id="routine-schedule-container" className="w-full lg:col-span-8 space-y-4">
                <RoutineSchedule profile={profile} result={result} />
              </div>
            </div>
          )}

          {/* VISTA: TIPS, GUÍAS CLÍNICAS Y PRIMEROS AUXILIOS */}
          {activeTab === 'guides' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div className="w-full lg:col-span-8 space-y-4">
                <TipsAndGuidesModule />
              </div>
            </div>
          )}

          {activeTab === 'sheet' && (
            <div id="pettechsheet-container" className="w-full space-y-4">
              {isProOrTrial ? (
                <PetTechSheet onOpenSubscriptionModal={() => setShowSubscriptionModal(true)} />
              ) : (
                <ProFeatureLock
                  featureName={isEn ? 'Printable Pet ID & Emergency QR Code' : 'Ficha Médica Imprimible & Código QR de Emergencia'}
                  description={
                    isEn
                      ? 'Generate your pet’s digital medical ID card, SOS emergency reverse side, and a unique rescue QR code in case they ever get lost.'
                      : 'Genera la credencial médica digital de tu mascota, reverso SOS de emergencia y un código QR único para rescate en caso de extravío.'
                  }
                  benefits={
                    isEn
                      ? [
                          'Unique QR code with live emergency rescue profile',
                          'Clinical PDF export & wallet-size printable ID card',
                          'Vet contact details and microchip always on hand'
                        ]
                      : [
                          'Código QR único con perfil de emergencia y rescate',
                          'Exportación a PDF clínico e impresión tamaño carnet',
                          'Datos de contacto veterinario y microchip siempre a mano'
                        ]
                  }
                  onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
                />
              )}
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div id="medical-history-container" className="w-full lg:col-span-8 space-y-4">
                {isProOrTrial ? (
                  <MedicalHistory />
                ) : (
                  <ProFeatureLock
                    featureName={isEn ? 'Digital Medical Records & Weight Curve' : 'Expediente Clínico Digital & Control de Curva de Peso'}
                    description={
                      isEn
                        ? 'Centralize vet visits, prescriptions, surgeries, and track historical weight curves against official FEDIAF ranges.'
                        : 'Centraliza consultas veterinarias, fórmulas médicas, cirugías y monitorea la curva de peso histórica con rangos oficiales FEDIAF.'
                    }
                    benefits={
                      isEn
                        ? [
                            'Unlimited medical history with diagnoses and prescriptions',
                            'Visual weight curve vs. breed target range',
                            'Encrypted multi-device cloud sync'
                          ]
                        : [
                            'Historial médico ilimitado con fórmulas y diagnósticos',
                            'Control gráfico de curva de peso vs. meta de raza',
                            'Sincronización multi-dispositivo protegida en la nube'
                          ]
                    }
                    onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'reminders' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div id="reminders-module-container" className="w-full lg:col-span-8 space-y-4">
                {isProOrTrial ? (
                  <RemindersModule />
                ) : (
                  <ProFeatureLock
                    featureName={isEn ? 'Smart Vaccines & Health Alerts' : 'Sistema Inteligente de Vacunas y Notificaciones'}
                    description={
                      isEn
                        ? 'Automate your pet’s health calendar with vaccination schedules, deworming cycles, and medication reminders.'
                        : 'Automatiza el calendario sanitario de tu mascota con esquemas de vacunación, ciclos antiparasitarios y recordatorios de medicación.'
                    }
                    benefits={
                      isEn
                        ? [
                            'Vaccination and parasite prevention calendar with alerts',
                            'Checkup and medication reminders',
                            'Integrated grooming and bath log'
                          ]
                        : [
                            'Calendario de vacunación y desparasitación con alertas',
                            'Recordatorios de chequeos periódicos y medicación',
                            'Bitácora integrada con historial de higiene y baños'
                          ]
                    }
                    onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'recipes' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div id="barf-recipe-generator-container" className="w-full lg:col-span-8 space-y-4">
                {isProOrTrial ? (
                  <BarfRecipeGenerator onOpenSubscriptionModal={() => setShowSubscriptionModal(true)} />
                ) : (
                  <ProFeatureLock
                    featureName={isEn ? 'BARF Diets & Homemade Recipes' : 'Dietas BARF & Recetas Caseras'}
                    description={
                      isEn
                        ? 'Build raw (BARF) and balanced homemade meals calculated to the ounce by species, weight, and official FEDIAF/NRC guidelines.'
                        : 'Diseña menús crudos (BARF) y recetas caseras balanceadas gramo a gramo según especie, peso y pautas nutricionales oficiales FEDIAF/NRC.'
                    }
                    benefits={
                      isEn
                        ? [
                            'Exact breakdown of muscle meat, raw meaty bones, and organs',
                            'Balanced recipes for raw BARF, cooked, and mixed diets',
                            'Smart recipe builder using ingredients you have at home'
                          ]
                        : [
                            'Desglose exacto en gramos de músculo, huesos carnosos y vísceras',
                            'Recetas balanceadas para dietas crudas BARF, cocinadas y mixtas',
                            'Generador inteligente según los ingredientes disponibles en casa'
                          ]
                    }
                    onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === 'advisor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0">
                <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
              </div>
              <div className="w-full lg:col-span-8 space-y-4">
                <CountryFoodAdvisor onOpenSubscriptionModal={() => setShowSubscriptionModal(true)} />
              </div>
            </div>
          )}

          {/* VISTA: ENCICLOPEDIA DE RAZAS & NUTRICIÓN (CONSULTA CLÍNICA PURA) */}
          {activeTab === 'breeds' && (
            <div className="w-full animate-fade-in">
              <BreedEncyclopedia
                profileHUD={
                  <div className="hidden lg:block lg:sticky lg:top-0">
                    <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
                  </div>
                }
              />
            </div>
          )}

         {/* VISTA 3: SEMÁFORO DE ALIMENTOS TÓXICOS Y SEGUROS */}
          {activeTab === 'foods' && (
            <div className="w-full space-y-5">
              {/* Contenedor Superior: Tarjeta de Oslo (4 cols) + Hero Verde y Primeras 4 Tarjetas (8 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Columna Izquierda: Tarjeta Lateral de Oslo (Solo Desktop) */}
                <div className="hidden lg:block lg:col-span-4 lg:sticky lg:top-0 space-y-3">
                  <PetProfileHUD profile={profile} result={result} onSelectTab={handleSelectTab} onEditBiometrics={handleOpenBiometricsEditor} />
                </div>

                {/* Columna Derecha: Hero Verde idéntico + Primeras 4 Tarjetas */}
                <div id="food-traffic-light-container" className="lg:col-span-8 space-y-4">
                  <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-4 py-3.5 sm:px-6 sm:py-4 border border-[#2a5940] shadow-xs text-center flex flex-col items-center justify-center no-print">
                    <div className="relative z-10 space-y-1 max-w-lg mx-auto">
                      <div className="inline-flex items-center justify-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-emerald-200/90 bg-emerald-950/40 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                        <Award className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{isEn ? 'Veterinary Safety & Toxicology' : 'Seguridad & Toxicología Veterinaria'}</span>
                      </div>
                      <h1 className="text-base sm:text-lg font-editorial font-semibold tracking-tight text-white leading-tight">
                        {isEn ? (
                          <>Food Safety Guide & <span className="font-editorial italic font-normal text-amber-300">Toxicity Prevention</span></>
                        ) : (
                          <>Semáforo Clínico & <span className="font-editorial italic font-normal text-amber-300">Prevención de Intoxicaciones</span></>
                        )}
                      </h1>
                      <p className="text-[11px] sm:text-xs text-emerald-100/80 leading-relaxed font-normal">
                        {isEn
                          ? `Certified toxicology reference for ${profile.name} based on FEDIAF clinical guidelines.`
                          : `Guía toxicológica certificada para ${profile.name} según protocolos clínicos FEDIAF.`}
                      </p>
                    </div>
                  </div>

                  <FoodTrafficLight />
                </div>
              </div>
            </div>
          )}
          </React.Suspense>

        </main>
      </div>

      {/* Footer compacto y estructurado (redes destacadas + aviso clínico limpio) */}
      <footer className="mt-auto border-t border-stone-200/80 dark:border-stone-800/80 bg-white/85 dark:bg-[#131a16]/90 backdrop-blur-md pt-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] lg:py-4 no-print transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          {/* Fila superior: Identidad a la izquierda + Comunidad y Redes destacadas a la derecha */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            {/* Marca y Propósito */}
            <div className="flex items-center justify-between md:justify-start gap-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <NutriPetLogo size="sm" />
                <span className="hidden sm:inline text-stone-300 dark:text-stone-700">·</span>
                <span className="hidden sm:inline text-xs font-medium text-stone-500 dark:text-stone-400">
                  {isEn ? 'Pet Nutrition & Wellness' : 'Nutrición y Bienestar Animal'}
                </span>
              </div>
              <span className="md:hidden text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 px-2 py-0.5 rounded-full">
                {isEn ? 'Follow us' : 'Síguenos'}
              </span>
            </div>

            {/* Redes Sociales Oficiales Destacadas */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 select-none">
              <span className="hidden md:inline text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 mr-1">
                {isEn ? 'Official Community' : 'Síguenos en redes'}
              </span>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                <a
                  href="https://www.facebook.com/NutriPet.v2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-blue-50/80 dark:bg-stone-800/80 dark:hover:bg-blue-950/40 border border-stone-200/90 dark:border-stone-700 hover:border-blue-400/70 transition-all cursor-pointer shadow-2xs active:scale-95 group"
                  title={isEn ? 'NutriPet on Facebook (@NutriPet.v2)' : 'NutriPet en Facebook (@NutriPet.v2)'}
                  aria-label="Facebook NutriPet"
                >
                  <img src="/facebook-logo.png" alt="" className="w-4 h-4 object-contain shrink-0" />
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-200 group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    Facebook
                  </span>
                </a>
                <a
                  href="https://www.instagram.com/nutripet_otb/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-pink-50/80 dark:bg-stone-800/80 dark:hover:bg-pink-950/40 border border-stone-200/90 dark:border-stone-700 hover:border-pink-400/70 transition-all cursor-pointer shadow-2xs active:scale-95 group"
                  title={isEn ? 'NutriPet on Instagram (@nutripet_otb)' : 'NutriPet en Instagram (@nutripet_otb)'}
                  aria-label="Instagram NutriPet"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                    <defs>
                      <radialGradient id="ig-footer-grad" cx="30%" cy="107%" r="150%">
                        <stop offset="0%" stopColor="#fdf497" />
                        <stop offset="5%" stopColor="#fdf497" />
                        <stop offset="45%" stopColor="#fd5949" />
                        <stop offset="60%" stopColor="#d6249f" />
                        <stop offset="90%" stopColor="#285AEB" />
                      </radialGradient>
                    </defs>
                    <rect width="24" height="24" rx="6" fill="url(#ig-footer-grad)" />
                    <rect x="4.5" y="4.5" width="15" height="15" rx="4.2" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
                    <circle cx="12" cy="12" r="3.6" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
                    <circle cx="16.6" cy="7.4" r="1.15" fill="#FFFFFF" />
                  </svg>
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-200 group-hover:text-pink-700 dark:group-hover:text-pink-300">
                    Instagram
                  </span>
                </a>
                <a
                  href="https://www.tiktok.com/@nutripetv2"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-stone-100 dark:bg-stone-800/80 dark:hover:bg-stone-700/80 border border-stone-200/90 dark:border-stone-700 hover:border-stone-400 dark:hover:border-stone-500 transition-all cursor-pointer shadow-2xs active:scale-95 group"
                  title={isEn ? 'NutriPet on TikTok (@nutripetv2)' : 'NutriPet en TikTok (@nutripetv2)'}
                  aria-label="TikTok NutriPet"
                >
                  <img src="/tiktok-logo.png" alt="" className="w-4 h-4 object-contain shrink-0" />
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-200 group-hover:text-stone-950 dark:group-hover:text-white">
                    TikTok
                  </span>
                </a>
                <a
                  href="https://www.youtube.com/channel/UC2X0nvFOdDYcE8t8-o-SNZQ"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center sm:justify-start gap-2 px-3 py-1.5 rounded-xl bg-stone-50 hover:bg-red-50/80 dark:bg-stone-800/80 dark:hover:bg-red-950/40 border border-stone-200/90 dark:border-stone-700 hover:border-red-400/70 transition-all cursor-pointer shadow-2xs active:scale-95 group"
                  title={isEn ? 'Subscribe on YouTube (NutriPet OTB)' : 'Suscríbete en YouTube (NutriPet OTB)'}
                  aria-label="YouTube NutriPet"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                    <path
                      fill="#FF0000"
                      d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
                    />
                    <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  <span className="text-xs font-bold text-stone-700 dark:text-stone-200 group-hover:text-red-700 dark:group-hover:text-red-300">
                    YouTube
                  </span>
                </a>
              </div>
            </div>
          </div>

          {/* Fila inferior: Aviso Clínico FEDIAF & NRC + Acceso Admin discreto */}
          <div className="pt-2.5 border-t border-stone-200/70 dark:border-stone-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-[10.5px] text-stone-500 dark:text-stone-400 leading-relaxed text-left">
              {isEn ? (
                <>
                  <strong className="text-stone-600 dark:text-stone-300">Clinical Notice:</strong> Informational resource based on FEDIAF & NRC guidelines. Does not constitute a veterinary diagnosis or prescription. If you notice any abnormality, consult a licensed veterinarian.
                </>
              ) : (
                <>
                  <strong className="text-stone-600 dark:text-stone-300">Aviso Clínico:</strong> Recurso orientativo basado en pautas FEDIAF & NRC. No constituye diagnóstico ni prescripción. Ante cualquier anomalía, consulta a tu médico veterinario colegiado.
                </>
              )}
            </p>

            {isAdminUser && (
              <button
                type="button"
                onClick={() => setShowAdminModal(true)}
                className="self-end sm:self-auto inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-50 hover:opacity-100 transition-all cursor-pointer"
                title={isEn ? 'Owner Dashboard' : 'Panel Propietario'}
              >
                <Lock className="w-2.5 h-2.5" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Modales bajo demanda */}
      <React.Suspense fallback={null}>
        <SpotlightTour
          activeTab={activeTab}
          onNavigateTab={handleSelectTab}
          hasActivePet={activePet != null}
          isAuthenticated={Boolean(user)}
          isLoading={isPetsLoading}
          isProOrTrial={isProOrTrial}
          petName={activePet?.name}
          onGoToSignIn={() => navigate(signInPath)}
        />
        {showShareModal && (
          <ShareModal
            isOpen={showShareModal}
            onClose={() => setShowShareModal(false)}
            profile={profile}
            result={result}
            breedName={selectedBreedInfo?.name}
          />
        )}
        {showSubscriptionModal && (
          <SubscriptionModal
            isOpen={showSubscriptionModal}
            onClose={() => setShowSubscriptionModal(false)}
          />
        )}
        {showAdminModal && (
          <AdminDashboardModal
            isOpen={showAdminModal}
            onClose={() => setShowAdminModal(false)}
          />
        )}
        {showFeedbackModal && (
          <FeedbackModal
            isOpen={showFeedbackModal}
            onClose={() => setShowFeedbackModal(false)}
          />
        )}
      </React.Suspense>
      <RegistrationLockModal />
      <LogoutTransitionModal
        isOpen={isLoggingOut}
        userName={user?.displayName}
        onComplete={() => {
          setIsLoggingOut(false);
          navigate(signInPath);
        }}
      />
      <BackToTopButton />
    </div>
  );
}
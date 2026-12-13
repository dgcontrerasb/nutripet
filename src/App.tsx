import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from './lib/firebase';
import {
  Sparkles,
  Lock,
  Award
} from 'lucide-react';
import { PetProfile, CalculationResult, BreedInfo, AppTab } from './types';
import { calculatePetNutrition, POPULAR_BREEDS, getSuggestedIdealWeight } from './data';
import { DEMO_PET_PROFILE } from './data/demoPet';
import { CalculatorView } from './components/CalculatorView';
import { PetHeaderBar } from './components/PetHeaderBar';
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
  lbToKg,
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

    if (!file.type.startsWith('image/')) {
      alert(
        isEn
          ? 'Please select a valid image file (JPG, PNG, WebP).'
          : 'Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).'
      );
      return;
    }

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
          {activeTab === 'calculator' && (
            <CalculatorView
              lang={lang}
              isEn={isEn}
              profile={profile}
              setProfile={setProfile}
              activePet={activePet}
              isProfileEmpty={isProfileEmpty}
              result={result}
              activeDiet={activeDiet}
              onDietSelectGlobal={handleDietSelectGlobal}
              calculatorSubTab={calculatorSubTab}
              setCalculatorSubTab={setCalculatorSubTab}
              selectedBreedInfo={selectedBreedInfo}
              availableBreeds={availableBreeds}
              photoLoadError={photoLoadError}
              setPhotoLoadError={setPhotoLoadError}
              fileInputRef={fileInputRef}
              onPhotoUpload={handlePhotoUpload}
              onRemovePhoto={removePhoto}
              onTypeChange={handleTypeChange}
              weightInputText={weightInputText}
              onWeightInputChange={handleWeightInputChange}
              onWeightAdjust={handleWeightAdjust}
              weightValidationError={weightValidationError}
              setWeightValidationError={setWeightValidationError}
              idealWeightInputText={idealWeightInputText}
              setIdealWeightInputText={setIdealWeightInputText}
              suggestedIdealWeightKg={suggestedIdealWeightKg}
              isSavingPet={isSavingPet}
              saveSuccessMessage={saveSuccessMessage}
              setSaveSuccessMessage={setSaveSuccessMessage}
              onSavePet={savePet}
              onOpenBiometricsEditor={handleOpenBiometricsEditor}
              onOpenQuickCreatePet={openQuickCreatePet}
              onOpenShareModal={() => setShowShareModal(true)}
              onSelectTab={handleSelectTab}
            />
          )}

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
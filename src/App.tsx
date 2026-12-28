import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { auth } from './lib/firebase';
import { PetProfile, CalculationResult, BreedInfo, AppTab } from './types';
import { resizePetPhoto } from './utils/petPhoto';
import { GUEST_PET_IDS_KEY } from './utils/guestPets';
import { calculatePetNutrition, getMixedBreedId, POPULAR_BREEDS, getSuggestedIdealWeight } from './data';
import { DEMO_PET_PROFILE, DEMO_REMINDERS } from './data/demoPet';
import { HomeDashboard } from './components/HomeDashboard';
import { CalculatorView } from './components/CalculatorView';
import { PetHeaderBar } from './components/PetHeaderBar';
import { ProFeatureLock } from './components/ProFeatureLock';
import { RegistrationLockModal } from './components/RegistrationLockModal';
import { NutriPetLogo } from './components/NutriPetLogo';
import { Sidebar } from './components/Sidebar';
import { SectionTabs } from './components/SectionTabs';
import { SocialLinks } from './components/SocialLinks';
import { BackToTopButton } from './components/BackToTopButton';
import { AccountTransition } from './components/AccountTransition';
import { PetsLoader } from './components/PetsLoader';
import { openCookieSettings } from './components/CookieConsentBanner';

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

const FOOTER_LINK = 'inline-flex min-h-11 items-center underline underline-offset-4 decoration-stone-400 cursor-pointer hover:decoration-current';

const TAB_TITLES: Record<'es' | 'en', Record<AppTab, string>> = {
  es: {
    home: 'Hoy',
    calculator: 'Porciones & Dieta',
    routine: 'Horarios & Rutina',
    foods: 'Semáforo de Alimentos',
    recipes: 'Dietas BARF & Recetas',
    sheet: 'Ficha & QR Emergencia',
    medical: 'Expediente & Peso',
    reminders: 'Vacunas y Notificaciones',
    advisor: 'Marcas por País & Transición',
    breeds: 'Razas',
    guides: 'Urgencias',
  },
  en: {
    home: 'Today',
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
  const { activePet, reminders, updatePetLocal, savePet, updateSubscription, isProOrTrial, user, isSavingPet } = usePets();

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
    // Barra de estado del celular, del mismo color que la app (mientras dura la entrada, la pone index.html)
    if (!document.querySelector('.app-intro:not(.leave)')) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', darkMode ? '#1c241f' : '#f4efe6');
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
                ? 'Activation blocked: Could not verify the Wompi transaction.'
                : 'Activación bloqueada: No se pudo verificar la transacción de Wompi.'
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
                    ? 'Activation blocked: Could not capture or verify the PayPal order.'
                    : 'Activación bloqueada: No se pudo capturar o verificar la orden de PayPal.')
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

  // Siempre la mascota y el guardado más recientes: un botón memorizado o una foto que tarda
  // en procesarse no deben escribir encima con datos viejos ni en otra mascota
  const latestRef = useRef({ activePet, updatePetLocal });
  latestRef.current = { activePet, updatePetLocal };

  const setProfile = (updater: React.SetStateAction<PetProfile> | ((prev: PetProfile) => PetProfile)) => {
    const current = latestRef.current.activePet;
    if (current) {
      const updated = typeof updater === 'function' ? updater(current) : updater;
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
      latestRef.current.updatePetLocal(updated);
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
    const safeTab = tab || 'home';
    const targetPath = tabPath(safeTab);
    if (location.pathname !== targetPath) {
      navigate(targetPath);
    }
  }, [location.pathname, navigate, tabPath]);

  const handleSelectTab = setActiveTab;

  // En Inicio (celular) la cabecera flota sobre la foto y vuelve a ser blanca al bajar
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 210);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const isOverHero = activeTab === 'home' && !isScrolled;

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
        localStorage.removeItem(GUEST_PET_IDS_KEY);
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
  const [showSignInNotice, setShowSignInNotice] = useState<boolean>(false);

  useEffect(() => {
    const open = () => setShowSignInNotice(true);
    window.addEventListener('nutripet_open_sign_in_notice', open);
    return () => window.removeEventListener('nutripet_open_sign_in_notice', open);
  }, []);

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
    [profile.breedId, profile.weightKg, profile.condition, profile.stage]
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

    e.target.value = '';
    const petId = profile.id;
    resizePetPhoto(file)
      .then(photoUrl => setProfile(prev => (prev.id === petId ? { ...prev, photoUrl } : prev)))
      .catch(() => alert(isEn ? 'We couldn’t read that photo. Try another one.' : 'No pudimos leer esa foto. Prueba con otra.'));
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
    const nextKg = newType === 'dog' ? 15 : 4.5;
    setProfile(prev => ({
      ...prev,
      type: newType,
      breedId: getMixedBreedId(newType, nextKg, profile.stage === 'puppy_kitten'),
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

      {/* Cabecera Superior Pegajosa Única */}
      <header className={`sticky top-0 left-0 right-0 z-40 w-full no-print ${isOverHero ? 'lg:shadow-xs lg:bg-white lg:dark:bg-stone-900' : 'shadow-xs bg-white dark:bg-stone-900'}`}>
        <PetHeaderBar
          onOpenSubscriptionModal={() => setShowSubscriptionModal(true)}
          onOpenAdminModal={() => setShowAdminModal(true)}
          darkMode={darkMode}
          onToggleDarkMode={handleToggleDarkMode}
          onOpenFeedbackModal={() => setShowFeedbackModal(true)}
          floating={isOverHero}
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
            onOpenFeedbackModal={() => setShowFeedbackModal(true)}
            petName={profile.name}
            petPhotoUrl={profile.photoUrl}
          />
        </div>

        {/* Contenido Principal con Respiro Armónico y Micro-Transición Editorial */}
        <main className={`flex-grow flex-1 w-full lg:pl-3 lg:pr-6 pb-4 lg:pb-6 overflow-x-clip ${activeTab === 'home' ? 'max-lg:-mt-16 lg:pt-3' : 'px-3 sm:px-5 pt-2 sm:pt-3'}`}>
          <SectionTabs activeTab={activeTab} petType={profile.type} onSelectTab={handleSelectTab} />
          <div key={activeTab} className="section-transition w-full space-y-3 sm:space-y-4">
          {/* VISTA 0: PANTALLA DE INICIO / HOY */}
          {activeTab === 'home' && (
            <HomeDashboard
              profile={profile}
              isProfileEmpty={isProfileEmpty}
              isAuthenticated={Boolean(user)}
              isProOrTrial={isProOrTrial}
              result={result}
              activeDiet={activeDiet}
              onDietChange={handleDietSelectGlobal}
              selectedBreedInfo={selectedBreedInfo}
              reminders={isProfileEmpty ? DEMO_REMINDERS : reminders}
              onSelectTab={handleSelectTab}
              onOpenQuickCreatePet={openQuickCreatePet}
              onOpenBiometricsEditor={handleOpenBiometricsEditor}
              onGoToSignIn={() => navigate(signInPath)}
              onPhotoUpload={handlePhotoUpload}
            />
          )}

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
              <div role="status" aria-label={isEn ? 'Loading' : 'Cargando'} className="w-full py-16">
                <PetsLoader className="[--pet:4.5rem]" />
              </div>
            }
          >
          {activeTab === 'routine' && (
            <div className="w-full max-w-7xl mx-auto space-y-4">
              <div id="routine-schedule-container" className="w-full space-y-4">
                <RoutineSchedule profile={profile} result={result} />
              </div>
            </div>
          )}

          {/* VISTA: TIPS, GUÍAS CLÍNICAS Y PRIMEROS AUXILIOS */}
          {activeTab === 'guides' && (
            <div className="w-full max-w-6xl mx-auto space-y-4">
              <TipsAndGuidesModule profile={profile} />
            </div>
          )}

          {activeTab === 'sheet' && (
            <div id="pettechsheet-container" className="w-full space-y-4">
              {isProOrTrial ? (
                <PetTechSheet onSelectTab={handleSelectTab} onOpenSubscriptionModal={() => setShowSubscriptionModal(true)} />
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
            <div className="w-full max-w-7xl mx-auto space-y-4">
              <div id="medical-history-container" className="w-full space-y-4">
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
            <div className="w-full max-w-7xl mx-auto space-y-4">
              <div id="reminders-module-container" className="w-full space-y-4">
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
            <div className="w-full max-w-7xl mx-auto">
              <div id="barf-recipe-generator-container" className="w-full">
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
            <div className="w-full max-w-7xl mx-auto">
              <CountryFoodAdvisor onOpenSubscriptionModal={() => setShowSubscriptionModal(true)} />
            </div>
          )}

          {/* VISTA: ENCICLOPEDIA DE RAZAS & NUTRICIÓN (CONSULTA CLÍNICA PURA) */}
          {activeTab === 'breeds' && (
            <div className="w-full max-w-6xl mx-auto space-y-4">
              <BreedEncyclopedia profile={profile} />
            </div>
          )}

          {/* VISTA 3: SEMÁFORO DE ALIMENTOS TÓXICOS Y SEGUROS */}
          {activeTab === 'foods' && (
            <div className="w-full max-w-7xl mx-auto">
              <div id="food-traffic-light-container" className="w-full">
                <FoodTrafficLight profile={profile} isProfileEmpty={isProfileEmpty} isProOrTrial={isProOrTrial} />
              </div>
            </div>
          )}
          </React.Suspense>
          </div>
        </main>
      </div>

      {/* Footer compacto y estructurado (identidad + iconos sociales + aviso clínico limpio) */}
      {/* En el celular va centrado y el logo cierra la página: el botón de subir no tapa ningún texto */}
      <footer className="mt-auto border-t border-stone-900/10 dark:border-white/10 bg-[#f4efe6] dark:bg-[#1c241f] pt-4 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:py-5 no-print">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-3 px-4 text-center sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-x-6 lg:px-8">
          <div className="lg:order-3 lg:justify-self-end">
            <SocialLinks />
          </div>
          <nav aria-label={isEn ? 'Legal links' : 'Enlaces legales'} className="flex flex-wrap items-center justify-center gap-x-5 text-sm font-bold text-stone-800 dark:text-stone-200 lg:order-2">
            <Link to={isEn ? '/privacy' : '/privacidad'} className={FOOTER_LINK}>{isEn ? 'Privacy' : 'Privacidad'}</Link>
            <Link to={isEn ? '/terms' : '/terminos'} className={FOOTER_LINK}>{isEn ? 'Terms' : 'Términos'}</Link>
            <Link to="/cookies" className={FOOTER_LINK}>Cookies</Link>
            <button type="button" onClick={openCookieSettings} className={FOOTER_LINK}>{isEn ? 'Cookie preferences' : 'Preferencias de cookies'}</button>
            <a href="mailto:nutripet.v2@gmail.com" className={FOOTER_LINK}>{isEn ? 'Contact' : 'Contacto'}</a>
          </nav>
          <p className="max-w-3xl text-sm leading-snug text-stone-600 dark:text-stone-400 lg:order-4 lg:col-span-3 lg:justify-self-center">
            {isEn
              ? 'Informational resource based on FEDIAF and NRC guidelines. It does not constitute a veterinary diagnosis or prescription. If you notice anything abnormal, consult a licensed veterinarian.'
              : 'Recurso orientativo basado en pautas FEDIAF y NRC. No constituye diagnóstico ni prescripción. Ante cualquier anomalía, consulta a tu médico veterinario colegiado.'}
          </p>
          <div className="lg:order-1 lg:justify-self-start">
            <NutriPetLogo size="sm" />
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
      <RegistrationLockModal isOpen={showSignInNotice} onClose={() => setShowSignInNotice(false)} />
      <AccountTransition
        mode="out"
        isOpen={isLoggingOut}
        onComplete={() => {
          setIsLoggingOut(false);
          navigate(signInPath);
        }}
      />
      <BackToTopButton />
    </div>
  );
}
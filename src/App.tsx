import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { auth } from './lib/firebase';
import {
  Calculator,
  Scale,
  Sparkles,
  Camera,
  Trash2,
  Palette,
  Image as ImageIcon,
  X,
  MessageCircle,
  FileText,
  Lock,
  Loader2,
  Save,
  CheckCircle2,
  Award,
  ChevronRight
} from 'lucide-react';
import { PetProfile, CalculationResult, BreedInfo, AppTab } from './types';
import { calculatePetNutrition, POPULAR_BREEDS } from './data';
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
import { useBgPreferences } from './hooks/useBgPreferences';
import {
  displayWeightValue,
  formatWeight,
  formatWaterRange,
  lbToKg,
  weightUnit,
  sanitizeDecimalInput,
  parseDecimalInput,
  validateWeightBySpecies
} from './utils/units';
import { getLocalizedBreed } from './i18n/breedsEn';

interface BackgroundLayerProps {
  bgTheme: string;
  bgIntensity: string;
  customBgImage: string | null;
  darkMode: boolean;
}

const BackgroundLayer = React.memo(function BackgroundLayer({
  bgTheme,
  bgIntensity,
  customBgImage,
  darkMode
}: BackgroundLayerProps) {
  const overlayAlpha1 = bgIntensity === 'vivid' ? 0.35 : bgIntensity === 'bold' ? 0.55 : 0.75;
  const overlayAlpha2 = bgIntensity === 'vivid' ? 0.45 : bgIntensity === 'bold' ? 0.65 : 0.82;
  const overlayColor = darkMode ? '12, 10, 9' : '255, 255, 255';

  let customStyle: React.CSSProperties = {};
  if (bgTheme === 'custom' && customBgImage) {
    customStyle = {
      backgroundImage: `linear-gradient(rgba(${overlayColor}, ${overlayAlpha1}), rgba(${overlayColor}, ${overlayAlpha2})), url(${customBgImage})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  } else if (bgTheme === 'puppies') {
    customStyle = {
      backgroundImage: `linear-gradient(rgba(${overlayColor}, ${overlayAlpha1}), rgba(${overlayColor}, ${overlayAlpha2})), url('https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1920&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  } else if (bgTheme === 'nature') {
    const col1 = darkMode ? overlayColor : '240, 253, 244';
    const col2 = darkMode ? overlayColor : '236, 253, 245';
    customStyle = {
      backgroundImage: `linear-gradient(rgba(${col1}, ${overlayAlpha1}), rgba(${col2}, ${overlayAlpha2})), url('https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1920&q=80')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }

  let bgClass = darkMode ? 'bg-paws-pattern-dark' : 'bg-paws-pattern';
  if (bgTheme === 'custom' || bgTheme === 'nature' || bgTheme === 'puppies') {
    bgClass = '';
  } else if (bgTheme === 'warm') {
    bgClass = darkMode ? 'bg-warm-pattern-dark' : 'bg-warm-pattern';
  } else if (bgTheme === 'mint') {
    bgClass = darkMode ? 'bg-mint-pattern-dark' : 'bg-mint-pattern';
  } else if (bgTheme === 'sky') {
    bgClass = darkMode ? 'bg-sky-pattern-dark' : 'bg-sky-pattern';
  } else if (bgTheme === 'ocean') {
    bgClass = darkMode ? 'bg-ocean-pattern-dark' : 'bg-ocean-pattern';
  } else if (bgTheme === 'sunset') {
    bgClass = darkMode ? 'bg-sunset-pattern-dark' : 'bg-sunset-pattern';
  } else if (bgTheme === 'forest') {
    bgClass = darkMode ? 'bg-forest-pattern-dark' : 'bg-forest-pattern';
  } else if (bgTheme === 'lavender') {
    bgClass = darkMode ? 'bg-lavender-pattern-dark' : 'bg-lavender-pattern';
  } else if (bgTheme === 'night') {
    bgClass = 'bg-night-pattern text-stone-100';
  }

  return (
    <div
      className={`fixed inset-0 pointer-events-none -z-50 transition-colors duration-300 ${bgClass}`}
      style={customStyle}
      aria-hidden="true"
    />
  );
});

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

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('nutripet_sidebar_collapsed') === 'true';
  });

  useEffect(() => {
    const handleToggle = () => {
      setIsSidebarCollapsed(localStorage.getItem('nutripet_sidebar_collapsed') === 'true');
    };
    window.addEventListener('sidebar_toggle', handleToggle);
    return () => window.removeEventListener('sidebar_toggle', handleToggle);
  }, []);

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

  const [isBiometricsExpanded, setIsBiometricsExpanded] = useState<boolean>(() => !activePet);
  const [weightInputText, setWeightInputText] = useState<string>(() =>
    profile.weightKg ? String(displayWeightValue(profile.weightKg, lang)) : ''
  );
  const [weightValidationError, setWeightValidationError] = useState<string | null>(null);
  const [photoLoadError, setPhotoLoadError] = useState<boolean>(false);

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
    setIsBiometricsExpanded(true);
    setTimeout(() => {
      document.getElementById('calculator-biometrics-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, [isProfileEmpty, openQuickCreatePet, setActiveTab]);

  useEffect(() => {
    if (activePet) {
      setIsBiometricsExpanded(false);
    }
  }, [activePet?.id]);

  useEffect(() => {
    setPhotoLoadError(false);
  }, [profile.photoUrl, profile.id]);

  useEffect(() => {
    setWeightInputText(profile.weightKg ? String(displayWeightValue(profile.weightKg, lang)) : '');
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

  const { bgTheme, setBgTheme, customBgImage, setCustomBgImage, bgIntensity, setBgIntensity } = useBgPreferences(user);
  const [showBgModal, setShowBgModal] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState<boolean>(false);
  const [showAdminModal, setShowAdminModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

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

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 12 * 1024 * 1024) {
        alert(
          isEn
            ? 'Please select an image under 12MB'
            : 'Por favor selecciona una imagen de menos de 12MB'
        );
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawBase64 = reader.result as string;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 1600;
          let width = img.width;
          let height = img.height;

          if (width > height && width > maxDim) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else if (height > maxDim) {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const optimizedBase64 = canvas.toDataURL('image/jpeg', 0.82);
            setCustomBgImage(optimizedBase64);
            setBgTheme('custom');
          } else {
            setCustomBgImage(rawBase64);
            setBgTheme('custom');
          }
        };
        img.onerror = () => {
          setCustomBgImage(rawBase64);
          setBgTheme('custom');
        };
        img.src = rawBase64;
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'dark text-stone-100' : 'text-stone-800'}`}
    >
      <BackgroundLayer
        bgTheme={bgTheme}
        bgIntensity={bgIntensity}
        customBgImage={customBgImage}
        darkMode={darkMode}
      />

      {/* Franja informativa a ancho completo en flujo normal (se oculta al hacer scroll) */}
      <div className="w-full bg-stone-900 text-stone-300 text-xs py-1.5 px-4 text-center font-medium no-print">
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
            onOpenBgModal={() => setShowBgModal(true)}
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

        {/* Modal Selector de Fondo e Imagen */}
        {showBgModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs no-print animate-fade-in overflow-y-auto">
            <div className="bg-white dark:bg-stone-900 rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 sm:space-y-5 max-h-[90vh] overflow-y-auto my-auto transition-colors">
              <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3 sticky top-0 bg-white dark:bg-stone-900 z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-base sm:text-lg leading-tight">
                      {isEn ? 'Customize Background' : 'Personalizar Fondo'}
                    </h3>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {isEn ? 'Built-in themes or your own photo' : 'Diseños marcados o tu propia foto'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowBgModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Subir Imagen Propia */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {isEn ? 'Your Custom Background Image' : 'Tu Propia Imagen de Fondo'}
                </label>
                <input
                  ref={bgFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBgImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => bgFileInputRef.current?.click()}
                  className="w-full py-3 px-4 rounded-xl border-2 border-dashed border-emerald-300 dark:border-emerald-700/80 hover:border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
                >
                  <ImageIcon className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span className="text-center">
                    {isEn ? 'Upload photo from your device' : 'Subir foto desde tu dispositivo'}
                  </span>
                </button>
                {customBgImage && (
                  <div className="flex items-center justify-between px-3 py-2 bg-stone-50 dark:bg-stone-800/80 rounded-xl border border-stone-200 dark:border-stone-700 text-xs">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold truncate max-w-[200px]">
                      {isEn ? '✓ Custom image saved' : '✓ Imagen personalizada guardada'}
                    </span>
                    <button
                      onClick={() => {
                        setCustomBgImage(null);
                        setBgTheme('paws');
                      }}
                      className="text-red-500 hover:text-red-700 dark:hover:text-red-400 font-bold cursor-pointer"
                    >
                      {isEn ? 'Remove' : 'Eliminar'}
                    </button>
                  </div>
                )}
              </div>

              {/* Temas Listos */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  {isEn ? 'Themes & Textures' : 'Temas y Texturas'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    onClick={() => setBgTheme('paws')}
                    className={`p-2.5 sm:p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      bgTheme === 'paws'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 font-bold shadow-xs'
                        : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 text-stone-700 dark:text-stone-300 bg-stone-100/70 dark:bg-stone-800/60'
                    }`}
                  >
                    <div className="text-lg sm:text-xl mb-0.5">🐾</div>
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-tight">{isEn ? 'Paws' : 'Huellas'}</div>
                    <div className="text-[10px] text-stone-600 dark:text-stone-400">{isEn ? 'Subtle paw prints' : 'Patitas visibles'}</div>
                  </button>

                  <button
                    onClick={() => setBgTheme('warm')}
                    className={`p-2.5 sm:p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      bgTheme === 'warm'
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/50 text-amber-950 dark:text-amber-200 font-bold shadow-xs'
                        : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 text-stone-700 dark:text-stone-300 bg-[#f7eedb] dark:bg-stone-800/60'
                    }`}
                  >
                    <div className="text-lg sm:text-xl mb-0.5">☕</div>
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-tight">{isEn ? 'Warm Amber' : 'Ámbar Cálido'}</div>
                    <div className="text-[10px] text-stone-600 dark:text-stone-400">{isEn ? 'Soft sand tone' : 'Arena suave'}</div>
                  </button>

                  <button
                    onClick={() => setBgTheme('puppies')}
                    className={`p-2.5 sm:p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      bgTheme === 'puppies'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-200 font-bold shadow-xs'
                        : 'border-stone-200 dark:border-stone-700 hover:border-stone-300 text-stone-700 dark:text-stone-300 bg-stone-50 dark:bg-stone-800/60'
                    }`}
                  >
                    <div className="text-lg sm:text-xl mb-0.5">🐕❤️</div>
                    <div className="text-xs font-bold text-stone-900 dark:text-stone-100 leading-tight">{isEn ? 'Real Puppy' : 'Perrito Real'}</div>
                    <div className="text-[10px] text-stone-600 dark:text-stone-400">{isEn ? 'Photo backdrop' : 'Fotografía fondo'}</div>
                  </button>
                </div>
              </div>

              <button
                onClick={() => setShowBgModal(false)}
                className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-bold rounded-xl text-xs sm:text-sm cursor-pointer transition-colors active:scale-98"
              >
                {isEn ? 'Done' : 'Listo'}
              </button>
            </div>
          </div>
        )}

        {/* Contenido Principal con Respiro Armónico y Equilibrado */}
        <main className="flex-grow flex-1 w-full px-3 sm:px-5 lg:pl-3 lg:pr-6 pt-2 sm:pt-3 pb-10 lg:pb-8 space-y-3 sm:space-y-4 overflow-x-hidden">
          {/* VISTA 1: CALCULADORA Y FICHA CLÍNICA OFICIAL */}
          {activeTab === 'calculator' && (
            <div className="w-full animate-fade-in flex flex-col xl:flex-row items-start gap-4 sm:gap-6">

              {/* 🟢 BANNER HERO VERDE EN MÓVIL (PRIMERO EN PANTALLAS PEQUEÑAS) */}
              <div className="block lg:hidden w-full relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-3.5 py-3 border border-[#2a5940] shadow-xs text-center flex-col items-center justify-center no-print">
                <div className="relative z-10 space-y-1 max-w-lg mx-auto">
                  <div className="inline-flex items-center justify-center gap-1.5 text-[9.5px] font-mono uppercase tracking-widest text-emerald-200/90 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <Award className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>{isEn ? 'Official Nutritional Formula' : 'Fórmula Nutricional Oficial'}</span>
                  </div>
                  <h1 className="text-sm font-editorial font-semibold tracking-tight text-white leading-tight">
                    {isEn ? (
                      <>Clinical Profile & <span className="font-editorial italic font-normal text-amber-300">Official Guidance</span></>
                    ) : (
                      <>Ficha Médica & <span className="font-editorial italic font-normal text-amber-300">Recomendaciones Oficiales</span></>
                    )}
                  </h1>
                  <p className="text-[10px] text-emerald-100/80 leading-relaxed font-normal">
                    {isEn
                      ? `Certified nutritional profile for ${profile.name} based on FEDIAF & NRC international standards.`
                      : `Perfil clínico certificado para ${profile.name} según pautas internacionales FEDIAF & NRC.`}
                  </p>
                </div>
              </div>
              
              {/* Bloque Calculadora: 5 cols izquierda + 7 cols derecha fluido */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start flex-1 w-full">

                {/* 📌 COLUMNA IZQUIERDA (5 COLS): BIOMÉTRICOS LIMPIOS + ASISTENTE CALCULADOR */}
                <div className="lg:col-span-5 space-y-3 sm:space-y-4">

                  {/* 1.1 Biométricos Puros */}
                  <div id="calculator-biometrics-box" className="glass-card dark:bg-stone-900/90 dark:border-stone-800 rounded-2xl p-3 sm:p-5 shadow-2xs space-y-2.5 sm:space-y-3.5 no-print transition-all">
                    <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-2 sm:pb-2.5">
                      <div>
                        <h2 className="font-heading font-extrabold text-xs sm:text-base text-stone-900 dark:text-stone-100 flex items-center gap-1.5 sm:gap-2">
                          <Scale className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
                          {isEn ? 'Biometric Profile' : 'Perfil Biométrico'}
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-stone-500 dark:text-stone-400">
                          {isEn ? `Physiological data for ${profile.name}` : `Datos fisiológicos de ${profile.name}`}
                        </p>
                      </div>

                      {activePet && (
                        <button
                          type="button"
                          onClick={() => setIsBiometricsExpanded(prev => !prev)}
                          className="px-2.5 py-1 sm:px-2.5 sm:py-1 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-200 text-[11px] sm:text-xs font-bold hover:bg-stone-100 transition-all cursor-pointer shadow-2xs shrink-0"
                        >
                          {isBiometricsExpanded ? (isEn ? '✕ Hide' : '✕ Ocultar') : (isEn ? '✏️ Edit' : '✏️ Editar')}
                        </button>
                      )}
                    </div>
                    {isProfileEmpty && (
                      <div className="p-2.5 sm:p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/70 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] sm:text-xs font-extrabold text-amber-900 dark:text-amber-200 leading-snug">
                            {isEn
                              ? 'Demo preview · Create your pet in 10s to edit'
                              : 'Vista de ejemplo · Crea tu mascota en 10 s para editar'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openQuickCreatePet()}
                          className="px-2.5 py-1.5 rounded-lg bg-[#143826] hover:bg-[#1a4a32] text-white text-[10px] sm:text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                        >
                          {isEn ? 'Create pet' : 'Crear mascota'}
                        </button>
                      </div>
                    )}

                    {!isBiometricsExpanded && activePet ? (
                      <div
                        onClick={() => setIsBiometricsExpanded(true)}
                        className="p-2.5 sm:p-3 rounded-xl bg-stone-50/90 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-750 flex items-center justify-between gap-2.5 animate-fade-in cursor-pointer hover:bg-stone-100/90 transition-colors"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs sm:text-sm font-black text-stone-900 dark:text-stone-100 truncate">{profile.name}</span>
                            <span className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 shrink-0">
                              {profile.type === 'dog' ? (isEn ? '🐶 Dog' : '🐶 Perro') : (isEn ? '🐱 Cat' : '🐱 Gato')}
                            </span>
                            {profile.isEstimatedProfile && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 shrink-0">
                                {isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] sm:text-[11px] text-stone-600 dark:text-stone-400 truncate">
                            {formatWeight(profile.weightKg, lang)} • {selectedBreedInfo ? selectedBreedInfo.name : (isEn ? 'Unspecified breed' : 'Raza no definida')}
                          </p>
                        </div>
                        <span className="text-[11px] sm:text-xs text-stone-400 dark:text-stone-500 font-semibold shrink-0 select-none">
                          {isEn ? 'Edit →' : 'Modificar →'}
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2.5 sm:space-y-3 animate-fade-in">
                        {/* Foto Oficial */}
                        <div className="p-2.5 sm:p-3 bg-stone-50/80 dark:bg-stone-800/60 rounded-xl border border-stone-200 dark:border-stone-750 space-y-1.5 sm:space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-stone-600 dark:text-stone-300 flex items-center gap-1 sm:gap-1.5">
                              <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 dark:text-emerald-400" />
                              {isEn ? 'Profile Photo' : 'Foto Oficial'}
                            </span>
                            {profile.photoUrl && (
                              <button
                                type="button"
                                onClick={removePhoto}
                                className="text-[9px] sm:text-[10px] font-semibold text-red-600 dark:text-red-400 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> {isEn ? 'Remove' : 'Quitar'}
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2.5 sm:gap-3">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white dark:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-700 flex items-center justify-center overflow-hidden shrink-0 shadow-2xs">
                              {profile.photoUrl && !photoLoadError ? (
                                <img
                                  src={profile.photoUrl}
                                  alt=""
                                  onError={() => setPhotoLoadError(true)}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-lg sm:text-xl" aria-hidden="true">
                                  {profile.type === 'dog' ? '🐶' : '🐱'}
                                </span>
                              )}
                            </div>

                            <div className="flex-1">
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
                                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-stone-800 hover:bg-stone-100 border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-[11px] sm:text-xs font-bold transition-all cursor-pointer shadow-2xs w-full"
                              >
                                <Camera className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-stone-600 dark:text-stone-400" />
                                {profile.photoUrl
                                  ? (isEn ? 'Change Photo' : 'Cambiar Foto')
                                  : (isEn ? 'Upload Photo' : 'Subir Foto')}
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* Especie */}
                        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            onClick={() => handleTypeChange('dog')}
                            className={`py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-xl border-2 flex items-center justify-center gap-1 sm:gap-1.5 font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                              profile.type === 'dog'
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 shadow-2xs'
                                : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 bg-white dark:bg-stone-900'
                            }`}
                          >
                            <span>{isEn ? '🐶 Dog' : '🐶 Perro'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTypeChange('cat')}
                            className={`py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-xl border-2 flex items-center justify-center gap-1 sm:gap-1.5 font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                              profile.type === 'cat'
                                ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 shadow-2xs'
                                : 'border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 bg-white dark:bg-stone-900'
                            }`}
                          >
                            <span>{isEn ? '🐱 Cat' : '🐱 Gato'}</span>
                          </button>
                        </div>

                        {/* Nombre y Raza */}
                        <div className="space-y-1.5 sm:space-y-2">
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
                            className="w-full px-2.5 sm:px-3 py-1.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-stone-800 text-xs sm:text-sm"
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
                            className="w-full px-2.5 sm:px-3 py-1.5 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-stone-800 text-[11px] sm:text-xs bg-white cursor-pointer"
                          >
                            {availableBreeds.map(b => (
                              <option key={b.id} value={b.id}>
                                {b.name} ({b.typicalWeight})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Peso Actual en Tiempo Real */}
                        <div className="space-y-1">
                          <div className="p-2 sm:p-2.5 bg-stone-50/80 dark:bg-stone-800/80 rounded-xl border border-stone-200 dark:border-stone-750 flex items-center justify-between gap-1.5 sm:gap-2">
                            <span className="text-[10px] sm:text-[11px] font-bold uppercase text-stone-600 dark:text-stone-300">
                              {isEn ? 'Current Weight:' : 'Peso Actual:'}
                            </span>
                            <div className="flex items-center gap-1 sm:gap-1.5">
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
                                className="w-16 sm:w-18 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-lg border border-stone-300 dark:border-stone-600 font-extrabold font-tabular text-xs sm:text-sm text-center bg-white dark:bg-stone-900"
                              />
                              <span className="text-[11px] sm:text-xs font-bold text-stone-500">{weightUnit(lang)}</span>
                              <button
                                type="button"
                                onClick={() => handleWeightAdjust(isEn ? -1 : -0.5)}
                                aria-label={isEn ? 'Decrease weight' : 'Disminuir peso'}
                                className="w-6 h-6 bg-white dark:bg-stone-700 border border-stone-300 rounded font-black text-xs cursor-pointer"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => handleWeightAdjust(isEn ? 1 : 0.5)}
                                aria-label={isEn ? 'Increase weight' : 'Aumentar peso'}
                                className="w-6 h-6 bg-white dark:bg-stone-700 border border-stone-300 rounded font-black text-xs cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          {weightValidationError && (
                            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 px-1">
                              {weightValidationError}
                            </p>
                          )}
                        </div>

                        {/* Parámetros Fisiológicos (visibles y editables para evitar suposiciones ocultas) */}
                        {!isProfileEmpty && (
                          <div className="p-2.5 rounded-xl bg-stone-50/80 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-750 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                                {isEn ? 'Metabolic Details' : 'Parámetros Metabólicos'}
                              </span>
                              {profile.isEstimatedProfile && (
                                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                                  {isEn ? 'Estimated profile · Adjust' : 'Perfil estimado · Ajustar'}
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() => setProfile(prev => ({ ...prev, neutered: !prev.neutered, isEstimatedProfile: false }))}
                                className="px-2 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer text-center truncate"
                                title={isEn ? 'Toggle spayed/neutered status' : 'Cambiar estado de esterilización'}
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
                                className="px-2 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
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
                                className="px-2 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 cursor-pointer"
                              >
                                <option value="low">{isEn ? 'Calm' : 'Tranquilo'}</option>
                                <option value="moderate">{isEn ? 'Moderate' : 'Moderado'}</option>
                                <option value="high">{isEn ? 'Very Active' : 'Muy Activo'}</option>
                              </select>
                            </div>
                          </div>
                        )}

                        {/* Botón Guardar o Registrar Mascota */}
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
                            const updatedProfile: PetProfile = {
                              ...profile,
                              weightKg: resolvedKg,
                              isEstimatedProfile: false,
                            };
                            setProfile(updatedProfile);
                            await savePet(updatedProfile);
                            setSaveSuccessMessage(isEn ? 'Profile saved!' : '¡Perfil guardado!');
                            setTimeout(() => setSaveSuccessMessage(null), 3000);
                          }}
                          disabled={isSavingPet}
                          className="w-full py-2 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-black text-[11px] sm:text-xs shadow-xs transition-all cursor-pointer"
                        >
                          {isProfileEmpty
                            ? (isEn ? '+ Register my real pet' : '+ Registrar mi mascota real')
                            : (isSavingPet
                                ? (isEn ? 'Saving...' : 'Guardando...')
                                : (isEn ? 'Save Biometric Data' : 'Guardar Datos Biométricos'))}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* 1.2 Calculadora Unificada y Diagnóstico Nutricional */}
                  <div id="unified-food-calculator-section" className="no-print">
                    <UnifiedFoodCalculator
                      kibbleDailyGrams={result.kibbleDailyGrams}
                      barfDailyGrams={result.barfBreakdown?.totalGrams || Math.round(result.kibbleDailyGrams * 2.1)}
                      petName={profile.name}
                      petType={profile.type}
                      selectedDiet={profile.diet || 'kibble'}
                      onDietChange={(newDiet) => setProfile(prev => ({ ...prev, diet: newDiet }))}
                    />
                  </div>

                </div>

                {/* 📋 COLUMNA DERECHA (7 COLS): HERO ELEGANTE + FICHA CLÍNICA + REGLAS DE TRANSICIÓN */}
                <div className="lg:col-span-7 space-y-3.5 sm:space-y-4">

                  {/* 2.1 Hero Verde Editorial Centrado (ESTRICTAMENTE OCULTO EN MÓVIL, SOLO VISIBLE EN PC) */}
                  <div className="hidden lg:block relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] text-[#faf8f5] px-4 py-3.5 sm:px-6 sm:py-4 border border-[#2a5940] shadow-xs text-center no-print">
                    <div className="relative z-10 space-y-1 max-w-lg mx-auto">
                      <div className="inline-flex items-center justify-center gap-1.5 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-widest text-emerald-200/90 bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <Award className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>{isEn ? 'Official Nutritional Formula' : 'Fórmula Nutricional Oficial'}</span>
                      </div>
                      <h1 className="text-sm sm:text-lg font-editorial font-semibold tracking-tight text-white leading-tight">
                        {isEn ? (
                          <>Clinical Profile & <span className="font-editorial italic font-normal text-amber-300">Official Guidance</span></>
                        ) : (
                          <>Ficha Médica & <span className="font-editorial italic font-normal text-amber-300">Recomendaciones Oficiales</span></>
                        )}
                      </h1>
                      <p className="text-[10px] sm:text-xs text-emerald-100/80 leading-relaxed font-normal">
                        {isEn
                          ? `Certified nutritional profile for ${profile.name} based on FEDIAF & NRC international standards.`
                          : `Perfil clínico certificado para ${profile.name} según pautas internacionales FEDIAF & NRC.`}
                      </p>
                    </div>
                  </div>

                  {/* 2.2 Ficha Clínica Oficial */}
                  <div
                    id="print-pet-sheet"
                    className="bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-2xl p-3.5 sm:p-5 shadow-2xs space-y-3 sm:space-y-4 relative overflow-hidden transition-all"
                  >
                    {/* Cabecera Mascota */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-3.5 border-b border-stone-100 dark:border-stone-800 gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-stone-100 dark:bg-stone-800 border border-stone-300/80 dark:border-stone-700 overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
                          {profile.photoUrl && !photoLoadError ? (
                            <img
                              src={profile.photoUrl}
                              alt=""
                              onError={() => setPhotoLoadError(true)}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl" aria-hidden="true">
                              {profile.type === 'dog' ? '🐶' : '🐱'}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-baseline gap-1.5">
                            <h3 className="font-editorial text-lg sm:text-xl font-medium text-stone-900 dark:text-stone-100 leading-tight truncate">
                              {profile.name || (isEn ? 'My Pet' : 'Mi Mascota')}
                            </h3>
                            <span className="text-[11px] text-stone-500 dark:text-stone-400">
                              ({profile.type === 'dog' ? (isEn ? 'Canine' : 'Canino') : (isEn ? 'Feline' : 'Felino')})
                            </span>
                          </div>

                          <div className="text-xs text-stone-600 dark:text-stone-400 mt-0.5 leading-snug">
                            <p className="font-medium text-stone-700 dark:text-stone-300">
                              {selectedBreedInfo ? selectedBreedInfo.name : (isEn ? 'Breed / Build' : 'Raza / Contextura')}
                            </p>
                            <p className="text-[11px] text-stone-500">
                              {isEn ? 'Current Weight: ' : 'Peso Actual: '}
                              <strong className="text-stone-900 dark:text-stone-100 font-semibold">{formatWeight(profile.weightKg, lang)}</strong> ·{' '}
                              {profile.condition === 'ideal'
                                ? (isEn ? 'Ideal Weight' : 'Peso Ideal')
                                : profile.condition === 'overweight'
                                ? (isEn ? 'Overweight' : 'Sobrepeso')
                                : (isEn ? 'Underweight' : 'Bajo Peso')}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setShowShareModal(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium transition-all shadow-2xs cursor-pointer self-start sm:self-auto shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-current text-[#25D366]" />
                        <span>{isEn ? 'Share Profile' : 'Compartir Ficha'}</span>
                      </button>
                    </div>

                    {/* Métricas Energéticas Clínicas Compactas (Ahorro del 40% vertical) */}
                    {(() => {
                      const waterRange = formatWaterRange(result.waterDailyMl.min, result.waterDailyMl.max, lang);
                      return (
                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 pt-0.5 animate-fade-in">
                          <div className="py-1.5 px-1 sm:p-2.5 rounded-xl bg-[#faf8f5] dark:bg-[#151c17] border border-stone-200/90 dark:border-stone-800 text-center flex flex-col justify-center">
                            <span className="text-[8px] sm:text-[9px] font-mono uppercase text-stone-500 leading-none mb-1">RER (Base)</span>
                            <div className="text-xs sm:text-sm font-bold text-stone-900 dark:text-stone-100 font-tabular leading-tight">
                              {result.rer} <span className="text-[8.5px] sm:text-[10px] font-normal text-stone-400">kcal</span>
                            </div>
                          </div>

                          <div className="py-1.5 px-1 sm:p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 text-center flex flex-col justify-center">
                            <span className="text-[8px] sm:text-[9px] font-mono uppercase text-emerald-800 dark:text-emerald-300 leading-none mb-1">MER (Total)</span>
                            <div className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-200 font-tabular leading-tight">
                              {result.mer} <span className="text-[8.5px] sm:text-[10px] font-normal text-emerald-700">kcal</span>
                            </div>
                          </div>

                          <div className="py-1.5 px-1 sm:p-2.5 rounded-xl bg-[#faf8f5] dark:bg-[#151c17] border border-stone-200/90 dark:border-stone-800 text-center flex flex-col justify-center">
                            <span className="text-[8px] sm:text-[9px] font-mono uppercase text-stone-500 leading-none mb-1">
                              {isEn ? 'Daily Water' : 'Agua Diaria'}
                            </span>
                            <div className="text-[10.5px] sm:text-sm font-bold text-stone-900 dark:text-stone-100 font-tabular leading-tight">
                              {waterRange.text} <span className="text-[8.5px] sm:text-[10px] font-normal text-stone-400">{waterRange.unit}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Fórmulas Recomendadas */}
                    {selectedBreedInfo && (
                      <div className="space-y-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-5 h-5 rounded-md bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                              <Award className="w-3.5 h-3.5" />
                            </span>
                            <h4 className="font-heading font-black text-xs text-stone-900 dark:text-stone-100 truncate">
                              {isEn ? 'Breed-Specific Nutrition · ' : 'Nutrición Específica · '}
                              <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{selectedBreedInfo.name}</span>
                            </h4>
                          </div>
                          <span className="text-[9px] font-mono font-black uppercase text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200/50 dark:border-emerald-800/50 shrink-0">
                            FEDIAF/NRC
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {selectedBreedInfo.recommendedFoodTypes.map((tier, idx) => {
                            const isSuper = tier.tier.includes('Súper Premium') || tier.tier.includes('Super Premium');
                            return (
                              <div
                                key={idx}
                                className={`relative p-2.5 rounded-xl border flex flex-col justify-between shadow-2xs ${
                                  isSuper
                                    ? 'bg-gradient-to-br from-emerald-50/40 via-white to-stone-50/60 dark:from-emerald-950/25 dark:via-stone-900 dark:to-stone-900 border-emerald-500/25 dark:border-emerald-700/40'
                                    : 'bg-gradient-to-br from-stone-100/60 via-white to-stone-50/60 dark:from-stone-800/60 dark:via-stone-900 dark:to-stone-900 border-stone-300/80 dark:border-stone-700'
                                }`}
                              >
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span
                                      className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded shadow-2xs ${
                                        isSuper
                                          ? 'bg-emerald-700 text-white'
                                          : 'bg-stone-700 text-white'
                                      }`}
                                    >
                                      {isSuper
                                        ? (isEn ? '★ Super Premium' : '★ Súper Premium')
                                        : (isEn ? '⚖ Best Value' : '⚖ Calidad-Precio')}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-stone-600 dark:text-stone-300 leading-snug line-clamp-2">
                                    {tier.why}
                                  </p>
                                </div>

                                <div className="flex flex-wrap gap-1 pt-1.5 mt-1 border-t border-stone-200/60 dark:border-stone-800">
                                  {tier.brands.map((brand, bIdx) => (
                                    <span
                                      key={bIdx}
                                      className="px-1.5 py-0.5 rounded bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-[9.5px] font-black text-stone-800 dark:text-stone-100 shadow-2xs"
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
                  </div>

                  {/* 2.3 Regla de los 7 Días */}
                  <div className="no-print">
                    <FoodTransitionGuide
                      petName={profile.name}
                      petType={profile.type}
                    />
                  </div>

                </div>

              </div>

              {/* MEDIDOR DE SALUD + LÍNEA DE TIEMPO CLÍNICA */}
              <div className="hidden xl:block w-72 shrink-0 xl:sticky xl:top-0">
                <PetHealthTimeline profile={profile} onSelectTab={handleSelectTab} />
              </div>

            </div>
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

      {/* Footer */}
      <footer className="mt-auto border-t border-stone-200/80 dark:border-stone-800/80 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md pt-3 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:py-3.5 no-print transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-2.5 text-center md:text-left">
          {/* Marca y Propósito */}
          <div className="flex items-center gap-2 shrink-0">
            <NutriPetLogo size="sm" />
            <span className="text-stone-300 dark:text-stone-700 hidden sm:inline">•</span>
            <span className="text-[10.5px] text-stone-500 dark:text-stone-400 font-medium hidden sm:inline">
              {isEn ? 'Pet Nutrition & Wellness' : 'Nutrición & Bienestar Animal'}
            </span>
          </div>

          {/* Redes Sociales Oficiales (Solo iconos compactos para desktop y móvil) */}
          <div className="flex items-center gap-2 shrink-0 select-none">
            <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider hidden sm:inline">
              {isEn ? 'Community:' : 'Comunidad:'}
            </span>
            <a
              href="https://www.facebook.com/NutriPet.v2"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-white dark:bg-stone-800 dark:hover:bg-stone-700 p-1.5 border border-stone-200/90 dark:border-stone-700 hover:border-blue-500 transition-all cursor-pointer shadow-2xs flex items-center justify-center hover:scale-110 active:scale-95"
              title={isEn ? 'NutriPet on Facebook (@NutriPet.v2)' : 'NutriPet en Facebook (@NutriPet.v2)'}
              aria-label="Facebook NutriPet"
            >
              <img src="/facebook-logo.png" alt="Facebook" className="w-full h-full object-contain" />
            </a>
            <a
              href="https://www.instagram.com/nutripet_otb/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-white dark:bg-stone-800 dark:hover:bg-stone-700 p-1.5 border border-stone-200/90 dark:border-stone-700 hover:border-pink-500 transition-all cursor-pointer shadow-2xs flex items-center justify-center hover:scale-110 active:scale-95"
              title={isEn ? 'NutriPet on Instagram (@nutripet_otb)' : 'NutriPet en Instagram (@nutripet_otb)'}
              aria-label="Instagram NutriPet"
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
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
            </a>
            <a
              href="https://www.tiktok.com/@nutripetv2"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-white dark:bg-stone-800 dark:hover:bg-stone-700 p-1.5 border border-stone-200/90 dark:border-stone-700 hover:border-stone-500 dark:hover:border-stone-400 transition-all cursor-pointer shadow-2xs flex items-center justify-center hover:scale-110 active:scale-95"
              title={isEn ? 'NutriPet on TikTok (@nutripetv2)' : 'NutriPet en TikTok (@nutripetv2)'}
              aria-label="TikTok NutriPet"
            >
              <img src="/tiktok-logo.png" alt="TikTok" className="w-full h-full object-contain" />
            </a>
            <a
              href="https://www.youtube.com/channel/UC2X0nvFOdDYcE8t8-o-SNZQ"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-white dark:bg-stone-800 dark:hover:bg-stone-700 p-1.5 border border-stone-200/90 dark:border-stone-700 hover:border-red-500 transition-all cursor-pointer shadow-2xs flex items-center justify-center hover:scale-110 active:scale-95"
              title={isEn ? 'Subscribe on YouTube (NutriPet OTB)' : 'Suscríbete en YouTube (NutriPet OTB)'}
              aria-label="YouTube NutriPet"
            >
              <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
                <path
                  fill="#FF0000"
                  d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"
                />
                <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </a>
          </div>

          {/* Descargo Médico Compacto (Cero cajas toscas) */}
          <p className="text-[9.5px] sm:text-[10px] text-stone-600 dark:text-stone-400 max-w-xl leading-tight">
            {isEn ? (
              <>
                <strong>Clinical Notice:</strong> Informational resource based on FEDIAF & NRC guidelines. Does not constitute a veterinary diagnosis or prescription. If you notice any abnormality, consult a licensed veterinarian.
              </>
            ) : (
              <>
                <strong>Aviso Clínico:</strong> Recurso orientativo basado en pautas FEDIAF & NRC. No constituye diagnóstico ni prescripción. Ante cualquier anomalía, consulta a tu médico veterinario colegiado.
              </>
            )}
          </p>

          {/* Acceso Privado Propietario (Discreto) */}
          {isAdminUser && (
            <div className="flex items-center gap-1.5 shrink-0 opacity-40 hover:opacity-100 transition-opacity">
              <span className="text-[9px] font-mono text-stone-400">Admin</span>
              <button
                type="button"
                onClick={() => setShowAdminModal(true)}
                className="p-1 rounded text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                title={isEn ? 'Owner Dashboard' : 'Panel Propietario'}
              >
                <Lock className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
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
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Plus, X, LogOut, Check, ShieldCheck, Crown, ChevronDown, Trash2, AlertTriangle, Loader2, Compass, Settings, Sun, Moon } from 'lucide-react';
import { PetProfile, PetType } from '../types';
import { POPULAR_BREEDS, getMixedBreedId } from '../data';
import type { DietKind } from '../utils/mealPlan';
import { DietPicker } from './DietPicker';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import {
  formatWeight,
  displayWeightValue,
  lbToKg,
  weightUnit,
  sanitizeDecimalInput,
  parseDecimalInput,
  validateWeightBySpecies
} from '../utils/units';
import { getLocalizedBreedName, getLocalizedBreed } from '../i18n/breedsEn';
import { LanguageSwitcher } from './LanguageSwitcher';
import { AGE_OPTIONS_MONTHS, ageFieldsFromMonths, formatPetAge } from '../utils/petAge';

interface PetHeaderBarProps {
  onOpenSubscriptionModal?: () => void;
  onOpenAdminModal?: () => void;
  darkMode?: boolean;
  /** Sobre la foto de Inicio en el celular: sin fondo propio. */
  floating?: boolean;
  onToggleDarkMode?: () => void;
}

export const PetHeaderBar: React.FC<PetHeaderBarProps> = ({
  // Header bar
 
  onOpenSubscriptionModal, 
  onOpenAdminModal,
  darkMode = false,
  floating = false,
  onToggleDarkMode
}) => {
  const navigate = useNavigate();
  const { lang, isEn, signInPath } = useLanguage();
  const { 
    user, 
    pets, 
    activePetId, 
    subscription,
    trialDaysRemaining,
    setActivePetId, 
    savePet, 
    deletePet, 
    deleteUserAccount,
    loginWithGoogle, 
    logout 
  } = usePets();

  const isPro = subscription.tier !== 'free' && subscription.status === 'active';
  // Con plan pago no se muestra la palabra "PRO" ni una cuenta regresiva de prueba
  const isPaidPlan = isPro && subscription.tier !== 'trial';
  const isAdminUser = user?.email?.toLowerCase() === 'dgcontrerasb@gmail.com';

  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState<boolean>(false);

  const [newPetName, setNewPetName] = useState<string>('');
  const [newPetType, setNewPetType] = useState<PetType>('dog');
  const [newPetBreed, setNewPetBreed] = useState<string>('');
  const [newPetWeight, setNewPetWeight] = useState<number>(15);
  const [newPetWeightText, setNewPetWeightText] = useState<string>(() => String(displayWeightValue(15, lang)));
  const [newPetAge, setNewPetAge] = useState<string>('');
  const [newPetDiet, setNewPetDiet] = useState<DietKind | ''>('');
  const [isCreatingPet, setIsCreatingPet] = useState<boolean>(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [brokenPhotoIds, setBrokenPhotoIds] = useState<Record<string, boolean>>({});

  const [petToDelete, setPetToDelete] = useState<PetProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setIsSettingsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsSettingsOpen(false);
      }
    };
    if (isDropdownOpen || isSettingsOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDropdownOpen, isSettingsOpen]);

  // Bloquear scroll del body cuando hay modales abiertos
  useEffect(() => {
    if (showAddModal || petToDelete || showAuthModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    };
  }, [showAddModal, petToDelete, showAuthModal]);

  useEffect(() => {
    const handleOpenAdd = (e: Event) => {
      const detail = (e as CustomEvent<{ type?: PetType }>).detail;
      if (detail?.type === 'dog' || detail?.type === 'cat') {
        const suggestedKg = detail.type === 'dog' ? 15 : 4.5;
        setNewPetType(detail.type);
        setNewPetBreed('');
        setNewPetWeight(suggestedKg);
        setNewPetWeightText(String(displayWeightValue(suggestedKg, lang)));
      } else {
        setNewPetWeightText(String(displayWeightValue(newPetWeight, lang)));
      }
      setCreateError(null);
      setShowAddModal(true);
    };
    window.addEventListener('nutripet_open_add_pet', handleOpenAdd);
    return () => window.removeEventListener('nutripet_open_add_pet', handleOpenAdd);
  }, [lang, newPetWeight]);

  useEffect(() => {
    setNewPetWeightText(String(displayWeightValue(newPetWeight, lang)));
  }, [lang]);

  const activePet = pets.find(p => p.id === activePetId) || (pets.length > 0 ? pets[0] : null);

  const filteredBreeds = useMemo(
    () => POPULAR_BREEDS.filter(b => b.type === newPetType).map(b => getLocalizedBreed(b, lang)!),
    [newPetType, lang]
  );

  const handleWeightChange = (value: string) => {
    const sanitized = sanitizeDecimalInput(value);
    setNewPetWeightText(sanitized);
    setCreateError(null);
    const parsed = parseDecimalInput(sanitized);
    if (parsed !== null && parsed > 0) {
      const kgVal = isEn ? lbToKg(parsed) : Number(parsed.toFixed(2));
      setNewPetWeight(kgVal);
    }
  };

  const handleConfirmDelete = async () => {
    if (!petToDelete) return;
    if (pets.length <= 1) {
      setDeleteError(
        isEn
          ? 'You cannot delete the only registered pet in your account.'
          : 'No puedes eliminar la única mascota registrada en el sistema.'
      );
      return;
    }

    try {
      setIsDeleting(true);
      setDeleteError(null);
      await deletePet(petToDelete.id);
      setPetToDelete(null);
    } catch (err: any) {
      console.error('Error al eliminar mascota:', err);
      setDeleteError(
        isEn
          ? 'An error occurred while deleting the pet. Please try again.'
          : 'Hubo un error al intentar eliminar la mascota. Por favor intenta de nuevo.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      isEn
        ? 'Do you want to permanently delete your account and all associated data? This action cannot be undone.'
        : '¿Deseas eliminar permanentemente tu cuenta y los datos asociados? Esta acción no se puede deshacer.'
    );
    if (!confirmed) return;

    const requiredWord = isEn ? 'DELETE' : 'ELIMINAR';
    const confirmationText = window.prompt(
      isEn ? `To confirm, type ${requiredWord}:` : `Para confirmar, escribe ${requiredWord}:`
    );
    if (confirmationText !== requiredWord) {
      window.alert(isEn ? 'Account deletion cancelled.' : 'Eliminación cancelada.');
      return;
    }

    try {
      setIsDeletingAccount(true);
      await deleteUserAccount();
      window.alert(
        isEn
          ? 'Your account and associated data have been deleted. The free trial will not reset if you sign up again with the same email.'
          : 'Tu cuenta y los datos asociados se eliminaron. El periodo de prueba no se reiniciará si vuelves a registrarte con el mismo correo.'
      );
      window.location.reload();
    } catch (error) {
      console.error('Error al eliminar la cuenta:', error);
      window.alert(
        error instanceof Error
          ? error.message
          : isEn
            ? 'Could not delete account. Please try again.'
            : 'No se pudo eliminar la cuenta. Inténtalo de nuevo.'
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const handleAddPet = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newPetName.trim()) {
      setCreateError(isEn ? 'Pet name is required.' : 'El nombre de la mascota es obligatorio.');
      return;
    }

    const parsedWeight = parseDecimalInput(newPetWeightText);
    const resolvedWeightKg = parsedWeight !== null ? (isEn ? lbToKg(parsedWeight) : Number(parsedWeight.toFixed(2))) : null;
    const weightError = validateWeightBySpecies(resolvedWeightKg, newPetType, lang);
    if (weightError || resolvedWeightKg === null) {
      setCreateError(weightError || (isEn ? 'Enter a valid weight.' : 'Ingresa un peso válido.'));
      return;
    }

    if (!newPetAge) {
      setCreateError(isEn ? 'Choose an approximate age.' : 'Elige la edad aproximada.');
      return;
    }
    if (!newPetDiet) {
      setCreateError(isEn ? 'Choose what your pet eats.' : 'Elige qué come tu mascota.');
      return;
    }
    const ageFields = ageFieldsFromMonths(Number(newPetAge));

    setIsCreatingPet(true);
    setCreateError(null);

    try {
      const newId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : 'pet_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);

      const newProfile: PetProfile = {
        id: newId,
        name: newPetName.trim(),
        type: newPetType,
        breedId: newPetBreed || getMixedBreedId(newPetType, resolvedWeightKg, ageFields.stage === 'puppy_kitten'),
        weightKg: resolvedWeightKg,
        ...ageFields,
        neutered: ageFields.stage !== 'puppy_kitten',
        activity: 'moderate',
        condition: 'ideal',
        diet: newPetDiet,
        kibbleKcalPer100g: 360,
        isEstimatedProfile: true,
        createdAt: new Date().toISOString()
      };

      await savePet(newProfile);
      setActivePetId(newId);
      setShowAddModal(false);
      setIsDropdownOpen(false);
      setNewPetName('');
      setNewPetAge('');
      setNewPetDiet('');
      const nextDefaultKg = newPetType === 'dog' ? 15 : 4.5;
      setNewPetWeight(nextDefaultKg);
      setNewPetWeightText(String(displayWeightValue(nextDefaultKg, lang)));
    } catch (err: any) {
      console.error('Error al crear mascota:', err);
      setCreateError(
        isEn
          ? 'An error occurred while creating the pet. Please check your connection and try again.'
          : 'Hubo un error al crear la mascota. Por favor verifica tu conexión y intenta de nuevo.'
      );
    } finally {
      setIsCreatingPet(false);
    }
  };

  return (
    <>
      <div className={`w-full max-w-full bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800 shadow-2xs ${floating ? 'max-lg:bg-transparent max-lg:dark:bg-transparent max-lg:border-transparent max-lg:dark:border-transparent max-lg:shadow-none max-lg:backdrop-blur-none' : ''}`}>
        <div className="w-full max-w-7xl lg:max-w-none mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-1.5 relative">
          
          {/* Selector Desplegable Inteligente de Mascota Activa */}
          <div className="relative min-w-0 shrink z-20" ref={dropdownRef}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsSettingsOpen(false);
                setIsDropdownOpen(prev => !prev);
              }}
              className={`flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1.5 rounded-2xl border transition-all cursor-pointer shadow-2xs group active:scale-95 max-w-full ${
                isDropdownOpen
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'bg-stone-50 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800 border-stone-200 dark:border-stone-700/80'
              }`}
              aria-expanded={isDropdownOpen}
              title={isEn ? 'Switch or manage active pet' : 'Cambiar o gestionar mascota activa'}
            >
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-white dark:bg-stone-700 border border-stone-200 dark:border-stone-600 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                  {activePet?.photoUrl && !brokenPhotoIds[activePet.id] ? (
                    <img
                      src={activePet.photoUrl}
                      alt=""
                      onError={() => setBrokenPhotoIds(prev => ({ ...prev, [activePet.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : activePet ? (
                    <span className="text-sm">{activePet.type === 'dog' ? '🐶' : '🐱'}</span>
                  ) : (
                    <span className="text-xs text-stone-400">🐾</span>
                  )}
                </div>
                {activePet && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-stone-900" />
                )}
              </div>

              <div className="text-left flex flex-col justify-center">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-stone-900 dark:text-stone-100 truncate max-w-[110px] sm:max-w-[150px]">
                    {activePet?.name || `${DEMO_PET_PROFILE.name} (${isEn ? 'sample' : 'ejemplo'})`}
                  </span>
                  {pets.length > 1 && (
                    <span className="px-1.5 py-0.2 rounded-full bg-stone-200/80 dark:bg-stone-700 text-stone-600 dark:text-stone-300 text-2xs font-bold">
                      {pets.length}
                    </span>
                  )}
                </div>
                <span className="text-2xs font-semibold text-stone-500 dark:text-stone-400 hidden xs:inline break-words max-w-[130px] sm:max-w-[170px]">
                  {activePet
                    ? `${activePet.type === 'dog' ? (isEn ? 'Dog' : 'Perro') : (isEn ? 'Cat' : 'Gato')} · ${formatWeight(activePet.weightKg, lang)}`
                    : (isEn ? 'Register a pet' : 'Registra una mascota')}
                </span>
              </div>

              <ChevronDown className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-emerald-600' : 'group-hover:text-stone-600'}`} />
            </button>

            {isDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl z-50 p-2 space-y-2 animate-fade-in ring-1 ring-black/5 dark:ring-white/10">
                <div className="px-3 pt-2 pb-1.5 flex items-center justify-between border-b border-stone-100 dark:border-stone-800">
                  <span className="text-2xs font-black uppercase tracking-wider text-stone-400 dark:text-stone-500">
                    {isEn ? `Your Pets (${pets.length})` : `Tus Mascotas (${pets.length})`}
                  </span>
                  <span className="text-2xs font-bold text-emerald-700 dark:text-emerald-400">
                    {isEn ? 'Switch profile' : 'Cambiar perfil'}
                  </span>
                </div>

                <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                  {pets.length === 0 ? (
                    <div className="p-3 text-center text-xs text-stone-500 dark:text-stone-400">
                      {isEn ? 'No pets registered' : 'Sin mascotas registradas'}
                    </div>
                  ) : (
                    pets.map(pet => {
                      const isActive = pet.id === activePetId;
                      const breed = getLocalizedBreedName(pet.breedId, POPULAR_BREEDS, lang, pet.type);
                      return (
                        <div
                          key={pet.id}
                          className={`flex items-center justify-between p-1.5 sm:p-2 rounded-xl transition-all ${
                            isActive
                              ? 'bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800/80 shadow-2xs'
                              : 'hover:bg-stone-100/80 dark:hover:bg-stone-800 border border-transparent'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActivePetId(pet.id);
                              setIsDropdownOpen(false);
                            }}
                            className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer group"
                          >
                            <div className="w-9 h-9 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                              {pet.photoUrl ? (
                                <img src={pet.photoUrl} alt={pet.name} className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-base">{pet.type === 'dog' ? '🐶' : '🐱'}</span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span className={`text-xs font-bold block break-words ${isActive ? 'text-emerald-950 dark:text-emerald-200 font-black' : 'text-stone-800 dark:text-stone-200'}`}>
                                  {pet.name}
                                </span>
                                {isActive && (
                                  <span className="flex items-center gap-0.5 text-2xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-900/60 px-1.5 py-0.2 rounded-full shrink-0">
                                    <Check className="w-2.5 h-2.5" /> {isEn ? 'Active' : 'Activa'}
                                  </span>
                                )}
                              </div>
                              <span className="text-2xs text-stone-500 dark:text-stone-400 block break-words">
                                {breed} · {formatWeight(pet.weightKg, lang)}
                              </span>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteError(null);
                              setPetToDelete(pet);
                            }}
                            disabled={pets.length <= 1}
                            title={
                              pets.length <= 1
                                ? (isEn ? 'You cannot delete the only registered pet' : 'No puedes eliminar la única mascota registrada')
                                : (isEn ? `Delete ${pet.name}'s profile` : `Eliminar perfil de ${pet.name}`)
                            }
                            className={`p-1.5 rounded-lg transition-all ml-1 shrink-0 ${
                              pets.length <= 1
                                ? 'text-stone-300 dark:text-stone-700 cursor-not-allowed opacity-40'
                                : 'text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer active:scale-95'
                            }`}
                            aria-label={isEn ? `Delete ${pet.name}'s profile` : `Eliminar perfil de ${pet.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="pt-2 border-t border-stone-100 dark:border-stone-800 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      if (!isPro && pets.length >= 1) {
                        if (onOpenSubscriptionModal) onOpenSubscriptionModal();
                      } else {
                        setShowAddModal(true);
                      }
                    }}
                    className="w-full py-2 px-3 rounded-xl border border-dashed border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-98"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Add New Pet' : 'Agregar Nueva Mascota'} {!isPro && pets.length >= 1 && '👑'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Derecha minimalista: Estado de plan sutil + Menú unificado de Cuenta y Preferencias (Web y Móvil) */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            {user ? (
              <button
                type="button"
                onClick={onOpenSubscriptionModal}
                title={isEn ? 'Manage subscription plan' : 'Gestionar plan de suscripción'}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isPaidPlan
                    ? 'bg-amber-50/90 dark:bg-amber-950/50 hover:bg-amber-100/90 dark:hover:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800/60'
                    : trialDaysRemaining > 0
                    ? 'bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-950/80 text-amber-800 dark:text-amber-200 border-amber-300/80 dark:border-amber-700/70'
                    : 'bg-[#143826] hover:bg-[#1a4a32] text-white border-[#2a5940]'
                }`}
              >
                <Crown className={`w-3.5 h-3.5 shrink-0 ${isPro || trialDaysRemaining > 0 ? 'text-amber-500' : 'text-amber-300'}`} />
                <span className="hidden sm:inline font-tabular">
                  {isPaidPlan
                    ? (isEn ? 'My plan' : 'Mi plan')
                    : trialDaysRemaining > 0
                    ? (isEn ? `Trial · ${trialDaysRemaining}d` : `Prueba · ${trialDaysRemaining}d`)
                    : (isEn ? 'Upgrade to Pro' : 'Activar Pro')}
                </span>
                <span className="sm:hidden font-tabular">
                  {isPaidPlan
                    ? (isEn ? 'Plan' : 'Mi plan')
                    : trialDaysRemaining > 0
                    ? `${trialDaysRemaining}d`
                    : 'Pro'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate(signInPath)}
                title={isEn ? 'Sign in with Google to back up your pets' : 'Inicia sesión con tu cuenta de Google para respaldar tus mascotas'}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-700 border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 text-xs font-bold transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span className="hidden sm:inline">{isEn ? 'Sign in with Google' : 'Iniciar sesión'}</span>
                <span className="sm:hidden">{isEn ? 'Sign in' : 'Ingresar'}</span>
              </button>
            )}

            {/* Menú unificado de Cuenta y Preferencias (Web y Móvil) */}
            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDropdownOpen(false);
                  setIsSettingsOpen(prev => !prev);
                }}
                aria-expanded={isSettingsOpen}
                aria-label={isEn ? 'Account & Preferences' : 'Cuenta y Preferencias'}
                title={isEn ? 'Account & Preferences' : 'Cuenta y Preferencias'}
                className={`flex items-center gap-1.5 rounded-xl border transition-colors cursor-pointer ${
                  user ? 'p-1 pr-2' : 'w-9 h-9 justify-center'
                } ${
                  isSettingsOpen
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/15'
                    : 'bg-stone-50 dark:bg-stone-800/80 border-stone-200/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                {user ? (
                  <>
                    <div className="w-7 h-7 rounded-lg overflow-hidden bg-emerald-100 dark:bg-emerald-900/70 flex items-center justify-center text-xs font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
                      {user.photoURL ? (
                        <img src={user.photoURL} alt={user.displayName || 'Google Account'} className="w-full h-full object-cover" />
                      ) : (
                        <span>{(user.email || 'G').charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform duration-200 ${isSettingsOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                  </>
                ) : (
                  <Settings className={`w-4 h-4 transition-transform duration-200 ${isSettingsOpen ? 'rotate-45' : ''}`} />
                )}
              </button>

              {isSettingsOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-xl z-50 p-2 space-y-2 animate-fade-in ring-1 ring-black/5 dark:ring-white/10">
                  {/* Cabecera de cuenta si hay sesión */}
                  {user && (
                    <div className="flex items-center gap-2.5 px-2.5 py-2 border-b border-stone-100 dark:border-stone-800">
                      <div className="w-8 h-8 rounded-full overflow-hidden bg-emerald-100 dark:bg-emerald-900/70 flex items-center justify-center text-xs font-bold text-emerald-800 dark:text-emerald-200 shrink-0">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt={user.displayName || 'Google Account'} className="w-full h-full object-cover" />
                        ) : (
                          <span>{(user.email || 'G').charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        {user.displayName && (
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-100 break-words">
                            {user.displayName}
                          </p>
                        )}
                        {user.email && (
                          <p className="text-2xs text-stone-500 dark:text-stone-400 break-words">
                            {user.email}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Sección Preferencias */}
                  <div className="space-y-0.5">
                    <p className="px-2.5 pt-0.5 pb-1 text-2xs font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                      {isEn ? 'Preferences' : 'Preferencias'}
                    </p>

                    <div className="flex items-center justify-between px-2.5 py-2 rounded-xl">
                      <span className="text-xs font-semibold text-stone-700 dark:text-stone-200">
                        {isEn ? 'Language' : 'Idioma'}
                      </span>
                      <LanguageSwitcher compact />
                    </div>

                    {onToggleDarkMode && (
                      <button
                        type="button"
                        onClick={onToggleDarkMode}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 text-xs font-semibold">
                          {darkMode
                            ? <Sun className="w-4 h-4 text-amber-500" />
                            : <Moon className="w-4 h-4 text-stone-500 dark:text-stone-400" />}
                          {isEn ? 'Appearance' : 'Apariencia'}
                        </span>
                        <span className="text-2xs font-medium text-stone-500 dark:text-stone-400">
                          {darkMode ? (isEn ? 'Dark' : 'Oscuro') : (isEn ? 'Light' : 'Claro')}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setIsSettingsOpen(false);
                        window.dispatchEvent(new Event('nutripet_start_tour'));
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>{isEn ? 'Interactive Tour' : 'Tour interactivo'}</span>
                    </button>

                    {user && onOpenSubscriptionModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenSubscriptionModal();
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <Crown className="w-4 h-4 text-amber-500" />
                          <span>{isEn ? 'My Plan' : 'Mi plan'}</span>
                        </span>
                        <span className="text-2xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          {isPaidPlan ? (isEn ? 'Active' : 'Activo') : trialDaysRemaining > 0 ? `${trialDaysRemaining}d` : 'Free'}
                        </span>
                      </button>
                    )}

                    {isAdminUser && onOpenAdminModal && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          onOpenAdminModal();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>{isEn ? 'Admin Dashboard' : 'Panel Administrador'}</span>
                      </button>
                    )}
                  </div>

                  {/* Acciones de sesión y cuenta */}
                  {user && (
                    <div className="pt-1.5 border-t border-stone-100 dark:border-stone-800 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsSettingsOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-stone-500 dark:text-stone-400" />
                        <span>{isEn ? 'Sign out' : 'Cerrar sesión'}</span>
                      </button>

                      <div className="pt-1.5 mt-1 border-t border-stone-100 dark:border-stone-800">
                        <button
                          type="button"
                          onClick={() => {
                            setIsSettingsOpen(false);
                            handleDeleteAccount();
                          }}
                          disabled={isDeletingAccount}
                          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isDeletingAccount
                            ? <Loader2 className="w-4 h-4 animate-spin" />
                            : <Trash2 className="w-4 h-4" />}
                          <span>{isEn ? 'Delete account & data' : 'Eliminar cuenta y datos'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Modal para agregar mascota */}
      {/* Fuera de la cabecera: así el menú inferior no tapa el botón de crear */}
      {showAddModal && createPortal(
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[60]"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setShowAddModal(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setShowAddModal(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div 
            className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4"
            style={{
              maxHeight: '85dvh',
              overflowY: 'auto',
              margin: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 id="modal-title" className="font-heading font-extrabold text-base text-stone-900">
                {isEn ? 'Register New Pet' : 'Registrar Nueva Mascota'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 text-stone-400"
                aria-label={isEn ? 'Close modal' : 'Cerrar modal'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>


            <form onSubmit={handleAddPet} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">{isEn ? 'Name *' : 'Nombre *'}</label>
                <input
                  type="text"
                  required
                  placeholder={isEn ? 'Enter your pet’s name' : 'Escribe el nombre de tu mascota'}
                  value={newPetName}
                  onChange={e => setNewPetName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">{isEn ? 'Species' : 'Especie'}</label>
                  <select
                    value={newPetType}
                    onChange={e => {
                      const t = e.target.value as PetType;
                      const nextKg = t === 'dog' ? 15 : 4.5;
                      setNewPetType(t);
                      setNewPetBreed('');
                      setNewPetWeight(nextKg);
                      setNewPetWeightText(String(displayWeightValue(nextKg, lang)));
                      setCreateError(null);
                    }}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  >
                    <option value="dog">{isEn ? 'Dog 🐶' : 'Perro 🐶'}</option>
                    <option value="cat">{isEn ? 'Cat 🐱' : 'Gato 🐱'}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">
                    {isEn ? `Approx. weight (${weightUnit(lang)})` : `Peso aprox (${weightUnit(lang)})`}
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={newPetType === 'cat' ? (isEn ? 'e.g. 9.5' : 'ej. 4.5') : (isEn ? 'e.g. 33' : 'ej. 15')}
                    required
                    value={newPetWeightText}
                    onChange={e => handleWeightChange(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-bold font-tabular focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-pet-age" className="block font-bold text-stone-700 mb-1">
                  {isEn ? 'Approx. age *' : 'Edad aproximada *'}
                </label>
                <select
                  id="new-pet-age"
                  required
                  value={newPetAge}
                  onChange={e => setNewPetAge(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">{isEn ? '-- Choose the age --' : '-- Elige la edad --'}</option>
                  {AGE_OPTIONS_MONTHS.map(months => (
                    <option key={months} value={months}>{formatPetAge(months, isEn)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">{isEn ? 'Breed' : 'Raza'}</label>
                <select
                  value={newPetBreed}
                  onChange={e => setNewPetBreed(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                >
                  <option value="">{isEn ? '-- Mixed Breed --' : '-- Mestizo / Criollo --'}</option>
                  {filteredBreeds.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <DietPicker
                question={newPetName.trim()
                  ? (isEn ? `What does ${newPetName.trim()} eat? *` : `¿Qué come ${newPetName.trim()}? *`)
                  : (isEn ? 'What does your pet eat? *' : '¿Qué come tu mascota? *')}
                value={newPetDiet}
                onChange={diet => {
                  setNewPetDiet(diet);
                  setCreateError(null);
                }}
                isEn={isEn}
              />

              {createError && (
                <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{createError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 hover:bg-stone-50 font-bold"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  disabled={isCreatingPet}
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold disabled:opacity-50 flex items-center gap-2"
                >
                  {isCreatingPet ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isEn ? 'Creating...' : 'Creando...'}</span>
                    </>
                  ) : (
                    isEn ? 'Create Pet' : 'Crear Mascota'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Modal de Confirmación de Eliminación Segura */}
      {petToDelete && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setPetToDelete(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPetToDelete(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div 
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
            style={{
              maxHeight: '85vh',
              overflowY: 'auto',
              margin: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 border border-red-200 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 id="delete-modal-title" className="text-lg font-black text-stone-900 dark:text-stone-100">
                  {isEn ? `Delete ${petToDelete.name}?` : `¿Eliminar a ${petToDelete.name}?`}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {isEn ? 'This action cannot be undone.' : 'Esta acción no se puede deshacer.'}
                </p>
              </div>
            </div>

            <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-2xl text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{isEn ? 'Records warning' : 'Advertencia sobre el historial'}</span>
              </div>
              <p className="text-2xs leading-relaxed text-amber-800 dark:text-amber-300">
                {isEn ? (
                  <>Deleting <strong>{petToDelete.name}</strong>’s profile will permanently remove their medical records, vaccination history, weight logs, and calculated portions.</>
                ) : (
                  <>Al eliminar el perfil de <strong>{petToDelete.name}</strong>, se eliminarán sus expedientes clínicos, carnet de vacunación, registros de peso y porciones calculadas asociadas.</>
                )}
              </p>
            </div>

            {deleteError && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs rounded-xl font-bold">
                {deleteError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setPetToDelete(null);
                  setDeleteError(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-bold text-xs cursor-pointer transition-all disabled:opacity-50"
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer transition-all shadow-md active:scale-95 flex items-center gap-2 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? (isEn ? 'Deleting...' : 'Eliminando...') : (isEn ? 'Yes, delete pet' : 'Sí, eliminar mascota')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Bienvenida y Beneficios al Iniciar Sesión */}
      {showAuthModal && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onClick={() => setShowAuthModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">🐾</span>
                <h3 className="font-heading font-black text-base text-stone-900 dark:text-stone-100">
                  NutriPet Pro
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer"
                aria-label={isEn ? 'Close modal' : 'Cerrar modal'}
              >
                <X className="w-5 h-5"/>
              </button>
            </div>

            <div className="text-center space-y-2">
              <h4 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                {isEn ? 'Save your pet profiles' : 'Guarda el perfil de tus mascotas'}
              </h4>
              <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                {isEn
                  ? 'Sign in to sync medical records, calorie calculations, and health profiles in the cloud.'
                  : 'Inicia sesión para sincronizar historiales clínicos, cálculos calóricos y fichas de salud en la nube.'}
              </p>
            </div>

            <div className="space-y-2.5 bg-stone-50 dark:bg-stone-850 p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-755 text-xs">
              <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300 font-semibold">
                <span>☁️</span> <span>{isEn ? 'Automatic multi-device sync' : 'Sincronización automática multi-dispositivo'}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300 font-semibold">
                <span>📋</span> <span>{isEn ? 'Secure vaccines, weight & recipes log' : 'Historial de vacunas, peso y recetas seguro'}</span>
              </div>
              <div className="flex items-center gap-2 text-stone-700 dark:text-stone-300 font-semibold">
                <span>🎁</span> <span>{isEn ? 'Access to NutriPet Pro features' : 'Acceso a funciones NutriPet Pro'}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                setShowAuthModal(false);
                await loginWithGoogle();
              }}
              className="w-full py-3 px-4 rounded-2xl bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 border-2 border-emerald-500 text-stone-900 dark:text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md hover:scale-[1.01] active:scale-98 transition-all cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{isEn ? 'Continue with Google' : 'Continuar con Google'}</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

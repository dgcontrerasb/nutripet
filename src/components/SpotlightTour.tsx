import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { AppTab } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { BTN, BTN_LINE, H2, LINK } from './salud/ui';

interface TourStep {
  id: string;
  targetTab: AppTab;
  targetSelector: string;
  /** Figura de /public/alimentos. */
  picture: string;
  title: string;
  description: string;
}

interface Props {
  activeTab: AppTab;
  onNavigateTab: (tab: AppTab) => void;
  hasActivePet: boolean;
  isAuthenticated: boolean;
  isProOrTrial: boolean;
  petName?: string;
  onGoToSignIn: () => void;
}

export const SpotlightTour: React.FC<Props> = ({
  onNavigateTab,
  hasActivePet,
  isAuthenticated,
  isProOrTrial,
  petName,
  onGoToSignIn
}) => {
  const { isEn } = useLanguage();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [isCrossFading, setIsCrossFading] = useState<boolean>(false);

  const prevTabRef = useRef<AppTab | null>(null);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const visibleSteps = useMemo<TourStep[]>(() => {
    const name = hasActivePet && petName?.trim() ? petName.trim() : 'Boby';
    const step = (id: string, targetTab: AppTab, targetSelector: string, picture: string, es: [string, string], en: [string, string]): TourStep => {
      const [title, description] = isEn ? en : es;
      return { id, targetTab, targetSelector, picture, title, description };
    };

    const steps = [
      step('welcome-step', 'home', '#home-today-summary', 'plato_croquetas',
        [`El día de ${name}`, hasActivePet
          ? 'Aquí ves qué le toca comer ahora y cuánto. Cuando le sirvas, toca “Ya le serví”.'
          : 'Boby es una mascota de ejemplo para que mires sin miedo. Aquí ves qué le toca comer ahora y cuánto.'],
        [`${name}’s day`, hasActivePet
          ? 'See what the next meal is and how much to serve. Once you do, tap “I served it”.'
          : 'Boby is a sample pet, so look around freely. Here you see the next meal and how much to serve.']),
      step('calculator-step', 'calculator', '#print-pet-sheet', 'balanza',
        ['Cuánto darle', 'Elige qué come y cuánto se mueve, y la app calcula la cantidad de cada comida.'],
        ['How much to feed', 'Choose the food and how active your pet is, and the app works out each meal.']),
      step('foods-step', 'foods', '#toxic-foods-preview-grid', 'uvas',
        ['¿Puede comer esto?', 'Busca un alimento antes de dárselo: te dice si puede, si solo un poco o si es peligroso.'],
        ['Can they eat this?', 'Look up a food before sharing it: yes, only a little, or dangerous.']),
      step('routine-step', 'routine', '#first-routine-event-card', 'correa',
        ['Su rutina', 'Comidas, agua, paseos y juego a su hora. Puedes cambiar las horas a tu gusto.'],
        ['Their routine', 'Meals, water, walks and play, each at its time. Change the times as you like.'])
    ];

    if (!isProOrTrial) {
      return [
        ...steps,
        step('pro-overview-step', 'sheet', '#pettechsheet-container', 'carnet',
          ['Lo que añade Pro', `Código QR por si se pierde, vacunas, expediente, recetas y marcas.${isAuthenticated ? '' : ' Al entrar con Google tienes 15 días gratis, sin tarjeta.'}`],
          ['What Pro adds', `A QR code in case they get lost, vaccines, medical record, recipes and brands.${isAuthenticated ? '' : ' Sign in with Google for 15 free days, no card needed.'}`])
      ];
    }

    return [
      ...steps,
      step('recipes-step', 'recipes', '#barf-first-recipe-card', 'plato_natural',
        ['Recetas caseras', 'Elige una receta o escribe lo que tienes en casa, y te damos las cantidades. Si tiene alergias, te avisa.'],
        ['Homemade recipes', 'Pick a recipe or type what you have at home and get the amounts. It warns you about allergies.']),
      step('reminders-step', 'reminders', '#vaccine-radar-pillars', 'vacuna',
        ['Vacunas y cuidados', 'Mira qué está al día y qué falta: vacunas, pulgas, parásitos y baños.'],
        ['Vaccines and care', 'See what is up to date and what is due: vaccines, fleas, worms and baths.']),
      step('medical-step', 'medical', '#medical-subtabs-cockpit', 'estetoscopio',
        ['Su expediente', 'Guarda consultas, exámenes y fórmulas, y mira cómo cambia su peso.'],
        ['Medical record', 'Keep visits, tests and prescriptions, and see how the weight changes.']),
      step('sheet-step', 'sheet', '#pet-card-3d-flipper', 'carnet',
        ['Ficha y código QR', 'Ponle el código QR en el collar. Si se pierde, quien lo escanee verá solo lo que tú elijas.'],
        ['Pet ID and QR code', 'Put the QR code on the collar. If they get lost, whoever scans it sees only what you choose.'])
    ];
  }, [isEn, hasActivePet, petName, isProOrTrial, isAuthenticated]);

  const safeStepIndex = Math.min(currentStepIndex, Math.max(0, visibleSteps.length - 1));
  const step = visibleSteps[safeStepIndex] || visibleSteps[0];
  const isFirstStep = safeStepIndex === 0;
  const isLastStep = safeStepIndex === visibleSteps.length - 1;

  // Tour 100% bajo demanda (no interrumpe la primera pantalla de Inicio)
  useEffect(() => {
    const handleStartTour = () => {
      setCurrentStepIndex(0);
      setIsOpen(true);
    };

    window.addEventListener('nutripet_start_tour', handleStartTour);
    return () => window.removeEventListener('nutripet_start_tour', handleStartTour);
  }, []);

  // Cerrar y guardar estado en localStorage
  const handleCloseTour = useCallback(() => {
    setIsOpen(false);
    localStorage.setItem('nutripet_spotlight_completed', 'true');
  }, []);

  // Acción contextual al finalizar el tour según sesión y mascota registrada
  const handleFinishAction = () => {
    handleCloseTour();
    if (!isAuthenticated) {
      onGoToSignIn();
    } else if (!hasActivePet) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
    }
  };

  const finalButtonLabel = !isAuthenticated
    ? (isEn ? 'Sign in' : 'Iniciar sesión')
    : !hasActivePet
      ? (isEn ? 'Add my pet' : 'Crear mi mascota')
      : (isEn ? 'Done' : 'Listo');

  // Sincronización delicada por fases (Cross-fade en cambio de pestaña, morph en misma pestaña)
  useEffect(() => {
    if (!isOpen) return;

    const isTabChange = prevTabRef.current !== null && prevTabRef.current !== step.targetTab;
    prevTabRef.current = step.targetTab;

    if (isTabChange) {
      // Si cambia de vista, atenuar suavemente para evitar vuelos diagonales sobre pantallas vacías
      setIsCrossFading(true);
    }

    if (step.targetTab) {
      onNavigateTab(step.targetTab);
    }

    if (!step.targetSelector) {
      setTargetRect(null);
      setIsCrossFading(false);
      return;
    }

    let isCancelled = false;
    let observer: MutationObserver | null = null;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const measureAndCenter = () => {
      if (isCancelled || !step.targetSelector) return false;
      const el = document.querySelector(step.targetSelector);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          // Desplazamiento ergonómico: posiciona el elemento en la zona despejada superior/central
          // dejando libre los 220px inferiores donde descansa el modal sin solaparse
          const availableHeight = window.innerHeight - 240;
          const targetCenterY = 80 + Math.max(0, availableHeight / 2);
          const currentCenterY = rect.top + rect.height / 2;
          // Si no cabe entera, se alinea por arriba para que el título no quede tapado por la cabecera
          const topOffset = rect.top - 76;
          const diff = Math.min(currentCenterY - targetCenterY, topOffset);

          // Inmediatamente mostrar el recuadro sobre el elemento sin demora ni parpadeo
          setTargetRect(rect);
          setIsCrossFading(false);

          if (Math.abs(diff) > 35) {
            window.scrollBy({ top: diff, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            // Re-medir tras el scroll para asentar la posición final con exactitud milimétrica
            setTimeout(() => {
              if (!isCancelled) {
                const refreshed = el.getBoundingClientRect();
                setTargetRect(refreshed);
              }
            }, prefersReducedMotion ? 50 : 350);
          }

          return true;
        }
      }
      return false;
    };

    // 1. Intento inmediato si ya está en DOM
    if (!measureAndCenter()) {
      // 2. Reintento rápido para vistas lazy (cada 40ms)
      let attempts = 0;
      intervalId = setInterval(() => {
        attempts++;
        if (measureAndCenter()) {
          if (intervalId) clearInterval(intervalId);
        } else if (attempts > 50) {
          if (intervalId) clearInterval(intervalId);
          observer?.disconnect();
          if (!isCancelled) {
            setTargetRect(null);
            setIsCrossFading(false);
          }
        }
      }, 40);

      // 3. Observer para el instante exacto del montaje
      observer = new MutationObserver(() => {
        if (measureAndCenter()) {
          if (intervalId) clearInterval(intervalId);
          observer?.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      isCancelled = true;
      if (intervalId) clearInterval(intervalId);
      if (observer) observer.disconnect();
    };
  }, [isOpen, safeStepIndex, step.targetTab, step.targetSelector, onNavigateTab, prefersReducedMotion]);

  // Actualizar rect continuamente en scroll y resize sin retrasos
  useEffect(() => {
    if (!isOpen || !step.targetSelector) return;

    let rAFId: number | null = null;
    const updateRect = () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      rAFId = requestAnimationFrame(() => {
        const el = document.querySelector(step.targetSelector!);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            setTargetRect(rect);
          }
        }
      });
    };

    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, { passive: true });

    return () => {
      if (rAFId) cancelAnimationFrame(rAFId);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, [isOpen, step.targetSelector]);

  const handleNext = () => {
    if (isLastStep) {
      handleFinishAction();
    } else {
      setCurrentStepIndex(prev => Math.min(prev + 1, visibleSteps.length - 1));
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStepIndex(prev => Math.max(0, prev - 1));
    }
  };

  // Escape cierra; las flechas pasan de un paso a otro
  const keysRef = useRef({ next: handleNext, prev: handlePrev });
  keysRef.current = { next: handleNext, prev: handlePrev };
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseTour();
      if (e.key === 'ArrowRight' && !isLastStep) keysRef.current.next();
      if (e.key === 'ArrowLeft') keysRef.current.prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isLastStep, handleCloseTour]);

  if (!isOpen) return null;

  const placeAtTop = Boolean(
    targetRect &&
      typeof window !== 'undefined' &&
      targetRect.top > window.innerHeight * 0.52 &&
      targetRect.height < window.innerHeight * 0.5
  );

  // En pantallas anchas la tarjeta se pone al lado de lo que explica, si cabe
  const CARD_SPACE = 480;
  const side = !targetRect ? 'inset-x-3 mx-auto'
    : targetRect.left >= CARD_SPACE ? 'inset-x-3 mx-auto lg:right-auto lg:left-6 lg:mx-0 lg:w-[27rem]'
    : window.innerWidth - targetRect.right >= CARD_SPACE ? 'inset-x-3 mx-auto lg:left-auto lg:right-6 lg:mx-0 lg:w-[27rem]'
    : 'inset-x-3 mx-auto';

  return (
    <div className="fixed inset-0 z-[150] pointer-events-auto no-print select-none">
      {/* Fondo clickeable: sin doble velo cuando el spotlight ya recorta la sombra */}
      <div
        onClick={handleCloseTour}
        className={`fixed inset-0 transition-opacity duration-300 cursor-pointer ${
          targetRect ? 'bg-transparent' : 'bg-stone-900/50'
        }`}
      />

      {/* Hueco que deja ver la parte explicada */}
      {targetRect && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            top: `${Math.max(6, targetRect.top - 8)}px`,
            left: `${Math.max(6, targetRect.left - 8)}px`,
            width: `${Math.min(window.innerWidth - 12, targetRect.width + 16)}px`,
            height: `${targetRect.height + 16}px`,
            opacity: isCrossFading ? 0 : 1,
            transform: isCrossFading ? 'scale(0.97)' : 'scale(1)',
            transition: prefersReducedMotion
              ? 'none'
              : 'opacity 220ms ease, transform 220ms ease, top 350ms cubic-bezier(0.16, 1, 0.3, 1), left 350ms cubic-bezier(0.16, 1, 0.3, 1), width 350ms cubic-bezier(0.16, 1, 0.3, 1), height 350ms cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          className="fixed rounded-3xl border-[3px] border-[#ffffff] shadow-[0_0_0_9999px_rgba(28,25,23,0.6)] pointer-events-none z-[151]"
        />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        className={`fixed ${side} max-w-lg z-[152] rounded-[2rem] bg-[#ffffff] dark:bg-[#161e19] p-5 shadow-[0_18px_40px_rgba(28,25,23,0.35)] ${
          placeAtTop ? 'top-3 sm:top-6' : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-6'
        }`}
      >
        <div className="flex items-center gap-4" aria-live="polite">
          <FoodPicture foodId={step.picture} className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-400">
              {isEn ? `${safeStepIndex + 1} of ${visibleSteps.length}` : `${safeStepIndex + 1} de ${visibleSteps.length}`}
            </p>
            <h2 id="tour-title" className={H2}>{step.title}</h2>
          </div>
        </div>
        <p className="mt-2 text-base leading-snug text-stone-700 dark:text-stone-300">{step.description}</p>

        <div className="mt-4 flex gap-1.5" aria-hidden="true">
          {visibleSteps.map((s, i) => (
            <span key={s.id} className={`h-1 flex-1 rounded-full ${i <= safeStepIndex ? 'bg-stone-900 dark:bg-stone-100' : 'bg-stone-300 dark:bg-stone-700'}`} />
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          {!isLastStep && (
            <button type="button" onClick={handleCloseTour} className={LINK}>{isEn ? 'Skip' : 'Saltar'}</button>
          )}
          <span className="flex-1" />
          {!isFirstStep && (
            <button type="button" onClick={handlePrev} className={`${BTN_LINE} min-h-12!`}>{isEn ? 'Back' : 'Atrás'}</button>
          )}
          <button type="button" onClick={handleNext} className={BTN}>
            {isLastStep ? finalButtonLabel : (isEn ? 'Next' : 'Siguiente')}
          </button>
        </div>
      </div>
    </div>
  );
};

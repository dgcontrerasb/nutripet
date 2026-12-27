import React, { useRef, useState, useCallback, useEffect } from 'react';
import { ShieldCheck, Syringe, Pill, ChevronLeft, ChevronRight } from 'lucide-react';
import { ShieldPillars } from './reminderUtils';

interface BiologicalShieldRadarProps {
  shieldPillars: ShieldPillars;
  petAgeLabel: string;
  isEn: boolean;
  formatDisplayDate: (dateStr: string) => string;
}

export const BiologicalShieldRadar: React.FC<BiologicalShieldRadarProps> = ({
  shieldPillars,
  petAgeLabel,
  isEn,
  formatDisplayDate
}) => {
  const notScheduled = isEn ? 'No date set' : 'Sin fecha';
  const shieldScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollShieldLeft, setCanScrollShieldLeft] = useState(false);
  const [canScrollShieldRight, setCanScrollShieldRight] = useState(true);
  const [activeShieldIndex, setActiveShieldIndex] = useState(0);

  const checkShieldScroll = useCallback(() => {
    const el = shieldScrollRef.current;
    if (el) {
      const overflow = el.scrollWidth > el.clientWidth + 4;
      setCanScrollShieldLeft(overflow && el.scrollLeft > 10);
      setCanScrollShieldRight(overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 10);

      const cardWidth = el.clientWidth > 0 ? el.clientWidth * 0.8 : 280;
      const index = Math.round(el.scrollLeft / cardWidth);
      setActiveShieldIndex(Math.min(2, Math.max(0, index)));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(checkShieldScroll, 80);
    window.addEventListener('resize', checkShieldScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkShieldScroll);
    };
  }, [checkShieldScroll]);

  const scrollShield = (direction: 'left' | 'right') => {
    const el = shieldScrollRef.current;
    if (el) {
      const scrollAmount = Math.max(260, Math.floor(el.clientWidth * 0.82));
      el.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
      setTimeout(checkShieldScroll, 320);
    }
  };

  const scrollToShieldIndex = (index: number) => {
    const el = shieldScrollRef.current;
    if (el) {
      const scrollAmount = Math.max(260, Math.floor(el.clientWidth * 0.82));
      el.scrollTo({
        left: index * scrollAmount,
        behavior: 'smooth'
      });
      setActiveShieldIndex(index);
      setTimeout(checkShieldScroll, 320);
    }
  };

  return (
    <div className="space-y-2 mb-5">
      {/* Cabecera de controles e indicadores laterales para móvil */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className="text-2xs font-mono font-bold tracking-wider text-stone-800 dark:text-stone-100 uppercase flex items-center gap-1.5 drop-shadow-2xs">
            <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            {isEn ? 'COMPREHENSIVE PREVENTIVE PROTECTION' : 'PROTECCIÓN PREVENTIVA INTEGRAL'}
          </span>
          <span className="sm:hidden text-2xs font-mono font-extrabold px-1.5 py-0.5 rounded-md bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 shadow-2xs">
            {activeShieldIndex + 1}/3
          </span>
        </div>

        {/* Controles de deslizamiento lateral en móvil */}
        <div className="sm:hidden flex items-center gap-1.5">
          {/* Indicadores de posición (Dots interactivos) */}
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-stone-100 dark:bg-stone-800">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToShieldIndex(idx)}
                className={`transition-all rounded-full cursor-pointer ${
                  activeShieldIndex === idx
                    ? 'w-4 h-1.5 bg-[#143826] dark:bg-emerald-400'
                    : 'w-1.5 h-1.5 bg-stone-300 dark:bg-stone-600 hover:bg-stone-400'
                }`}
                aria-label={isEn ? `View pillar ${idx + 1}` : `Ver pilar ${idx + 1}`}
              />
            ))}
          </div>

          {/* Botón Flecha Izquierda */}
          <button
            type="button"
            onClick={() => scrollShield('left')}
            disabled={!canScrollShieldLeft}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              canScrollShieldLeft
                ? 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 shadow-2xs hover:border-[#143826] active:scale-90 cursor-pointer'
                : 'bg-stone-100/60 dark:bg-stone-800/40 border-stone-200/40 text-stone-300 dark:text-stone-700 cursor-not-allowed opacity-40'
            }`}
            aria-label={isEn ? 'Previous pillar' : 'Pilar anterior'}
            title={isEn ? 'Scroll to previous pillar' : 'Deslizar al pilar anterior'}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {/* Botón Flecha Derecha */}
          <button
            type="button"
            onClick={() => scrollShield('right')}
            disabled={!canScrollShieldRight}
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
              canScrollShieldRight
                ? 'bg-white dark:bg-stone-900 border-emerald-400/80 dark:border-emerald-700 text-[#143826] dark:text-emerald-300 shadow-2xs hover:border-[#143826] active:scale-90 cursor-pointer ring-2 ring-emerald-500/10'
                : 'bg-stone-100/60 dark:bg-stone-800/40 border-stone-200/40 text-stone-300 dark:text-stone-700 cursor-not-allowed opacity-40'
            }`}
            aria-label={isEn ? 'Next pillar' : 'Pilar siguiente'}
            title={isEn ? 'Scroll to next pillar' : 'Deslizar al siguiente pilar'}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Carrusel Deslizable */}
      <div className="relative">
        <div
          id="vaccine-radar-pillars"
          ref={shieldScrollRef}
          onScroll={checkShieldScroll}
          className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory flex-nowrap sm:grid sm:grid-cols-3 sm:gap-3.5 scroll-smooth"
        >
          {/* Pilar 1: Vacunas Esenciales */}
          <div className="min-w-[270px] max-w-[290px] sm:min-w-0 sm:max-w-none shrink-0 snap-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800">
                <Syringe className="w-4 h-4" />
              </div>
              <span className={`text-2xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                shieldPillars.vaccineDays === null
                  ? 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700'
                  : shieldPillars.vaccineDays < 0
                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
              }`}>
                {shieldPillars.vaccineDays === null
                  ? notScheduled
                  : shieldPillars.vaccineDays < 0
                  ? (isEn ? 'Booster Overdue' : 'Refuerzo Vencido')
                  : (isEn ? 'Scheduled' : 'Programada')}
              </span>
            </div>

            <div>
              <span className="text-2xs font-mono font-bold tracking-wider text-stone-500 dark:text-stone-400 uppercase block">
                {isEn ? 'CORE VACCINES' : 'VACUNAS ESENCIALES'}
              </span>
              <p className="font-heading font-black text-stone-900 dark:text-stone-100 text-xs sm:text-sm mt-0.5 break-words">
                {shieldPillars.nextVaccine
                  ? shieldPillars.nextVaccine.name
                  : (isEn ? `${petAgeLabel}: no vaccine scheduled` : `${petAgeLabel}: sin vacuna programada`)}
              </p>
              <p className="text-2xs text-stone-500 dark:text-stone-400 mt-0.5 font-medium">
                {shieldPillars.nextVaccine
                  ? shieldPillars.vaccineDays === 0
                    ? (isEn ? 'Scheduled for today!' : '¡Aplicación programada hoy!')
                    : shieldPillars.vaccineDays! > 0
                    ? (isEn
                        ? `Next in ${shieldPillars.vaccineDays} days (${formatDisplayDate(shieldPillars.nextVaccine.dueDate)})`
                        : `Próxima en ${shieldPillars.vaccineDays} días (${formatDisplayDate(shieldPillars.nextVaccine.dueDate)})`)
                    : (isEn
                        ? `Overdue by ${Math.abs(shieldPillars.vaccineDays!)} days`
                        : `Vencida hace ${Math.abs(shieldPillars.vaccineDays!)} días`)
                  : (isEn ? 'Add the next date to get a reminder' : 'Agrega la próxima fecha para recordarte')}
              </p>
            </div>
          </div>

          {/* Pilar 2: Protección Antipulgas & Garrapatas */}
          <div className="min-w-[270px] max-w-[290px] sm:min-w-0 sm:max-w-none shrink-0 snap-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className={`text-2xs font-extrabold px-2.5 py-0.5 rounded-full border ${shieldPillars.fleaDays === null ? 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700' : 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-800'}`}>
                {shieldPillars.fleaDays !== null
                  ? shieldPillars.fleaDays < 0
                    ? (isEn ? `Overdue (${Math.abs(shieldPillars.fleaDays)}d)` : `Vencido (${Math.abs(shieldPillars.fleaDays)}d)`)
                    : shieldPillars.fleaDays === 0
                    ? (isEn ? 'Due Today!' : '¡Toca Hoy!')
                    : (isEn ? `In ${shieldPillars.fleaDays} days` : `Faltan ${shieldPillars.fleaDays} días`)
                  : notScheduled}
              </span>
            </div>

            <div>
              <span className="text-2xs font-mono font-bold tracking-wider text-stone-500 dark:text-stone-400 uppercase block">
                {isEn ? 'FLEA & TICK PROTECTION' : 'PROTECCIÓN CONTRA PULGAS Y GARRAPATAS'}
              </span>
              <p className="font-heading font-black text-stone-900 dark:text-stone-100 text-xs sm:text-sm mt-0.5 break-words">
                {shieldPillars.nextFlea
                  ? shieldPillars.nextFlea.name
                  : (isEn ? 'Ectoparasite Shield' : 'Barrera Ectoparasitaria')}
              </p>
              <p className="text-2xs text-stone-500 dark:text-stone-400 mt-0.5 font-medium">
                {shieldPillars.nextFlea
                  ? (isEn ? `Date: ${formatDisplayDate(shieldPillars.nextFlea.dueDate)}` : `Fecha: ${formatDisplayDate(shieldPillars.nextFlea.dueDate)}`)
                  : (isEn ? 'Preventive cycle every 30 days' : 'Ciclo preventivo cada 30 días')}
              </p>
            </div>
          </div>

          {/* Pilar 3: Desparasitación Interna */}
          <div className="min-w-[270px] max-w-[290px] sm:min-w-0 sm:max-w-none shrink-0 snap-center p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shadow-2xs flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800">
                <Pill className="w-4 h-4" />
              </div>
              <span className={`text-2xs font-extrabold px-2.5 py-0.5 rounded-full border ${shieldPillars.dewormDays === null ? 'bg-stone-100 text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700' : 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200/80 dark:border-blue-800'}`}>
                {shieldPillars.dewormDays !== null
                  ? shieldPillars.dewormDays < 0
                    ? (isEn ? `Overdue (${Math.abs(shieldPillars.dewormDays)}d)` : `Vencido (${Math.abs(shieldPillars.dewormDays)}d)`)
                    : shieldPillars.dewormDays === 0
                    ? (isEn ? 'Due Today!' : '¡Toca Hoy!')
                    : (isEn ? `In ${shieldPillars.dewormDays} days` : `Faltan ${shieldPillars.dewormDays} días`)
                  : notScheduled}
              </span>
            </div>

            <div>
              <span className="text-2xs font-mono font-bold tracking-wider text-stone-500 dark:text-stone-400 uppercase block">
                {isEn ? 'INTERNAL DEWORMING' : 'DESPARASITACIÓN INTERNA'}
              </span>
              <p className="font-heading font-black text-stone-900 dark:text-stone-100 text-xs sm:text-sm mt-0.5 break-words">
                {shieldPillars.nextDeworm
                  ? shieldPillars.nextDeworm.name
                  : (isEn ? 'Gastrointestinal Control' : 'Control Gastrointestinal')}
              </p>
              <p className="text-2xs text-stone-500 dark:text-stone-400 mt-0.5 font-medium">
                {shieldPillars.nextDeworm
                  ? (isEn ? `Scheduled: ${formatDisplayDate(shieldPillars.nextDeworm.dueDate)}` : `Programado: ${formatDisplayDate(shieldPillars.nextDeworm.dueDate)}`)
                  : (isEn ? 'Oral protocol every 90 days' : 'Pauta oral cada 90 días')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

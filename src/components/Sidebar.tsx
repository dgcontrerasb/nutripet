import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Home,
  Calculator,
  AlertTriangle,
  Award,
  FileText,
  Stethoscope,
  Bell,
  Tag,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Clock,
  Utensils,
  Star,
  Lock
} from 'lucide-react';
import { AppTab } from '../types';
import { NutriPetLogo } from './NutriPetLogo';
import { useLanguage } from '../context/LanguageContext';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isProOrTrial: boolean;
  onOpenFeedbackModal?: () => void;
  petName: string;
  petType: 'dog' | 'cat';
  petPhotoUrl?: string;
}

interface MenuItem {
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isPro?: boolean;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const getMenuSections = (isEn: boolean): MenuSection[] => [
  {
    title: isEn ? 'NUTRITION' : 'ALIMENTACIÓN',
    items: [
      { id: 'calculator', label: isEn ? 'Portions & Diet' : 'Porciones & Dieta', icon: Calculator },
      { id: 'foods', label: isEn ? 'Food Safety Guide' : 'Semáforo Alimentos', icon: AlertTriangle },
      { id: 'recipes', label: isEn ? 'BARF & Recipes' : 'Dietas BARF & Recetas', icon: Utensils, isPro: true },
      { id: 'advisor', label: isEn ? 'Brands & Transition' : 'Marcas & Transición', icon: Award, isPro: true },
    ]
  },
  {
    title: isEn ? 'HEALTH & ROUTINE' : 'SALUD & RUTINA',
    items: [
      { id: 'routine', label: isEn ? 'Schedule & Routine' : 'Horarios & Rutina', icon: Clock },
      { id: 'reminders', label: isEn ? 'Vaccines & Alerts' : 'Vacunas & Alertas', icon: Bell, isPro: true },
      { id: 'medical', label: isEn ? 'Medical & Weight' : 'Expediente & Peso', icon: Stethoscope, isPro: true },
    ]
  },
  {
    title: isEn ? 'GUIDES & EMERGENCY' : 'GUÍAS & EMERGENCIA',
    items: [
      { id: 'sheet', label: isEn ? 'Pet ID & SOS QR' : 'Ficha & QR SOS', icon: FileText, isPro: true },
      { id: 'guides', label: isEn ? 'Tips & First Aid' : 'Tips & Emergencias', icon: BookOpen },
      { id: 'breeds', label: isEn ? 'Breeds & Risks' : 'Razas & Riesgos', icon: Tag },
    ]
  }
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isProOrTrial,
  onOpenFeedbackModal,
  petName,
  petType,
  petPhotoUrl
}) => {
  const { isEn } = useLanguage();
  const MENU_SECTIONS = getMenuSections(isEn);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('nutripet_sidebar_collapsed') === 'true';
  });
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  useEffect(() => {
    localStorage.setItem('nutripet_sidebar_collapsed', String(isCollapsed));
    window.dispatchEvent(new Event('sidebar_toggle'));
  }, [isCollapsed]);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [isMobileOpen]);

  const handleSelectTab = (tab: AppTab) => {
    onSelectTab(tab);
    setIsMobileOpen(false);
  };

  const renderNavLinks = (onClickHandler: (tab: AppTab) => void, showText: boolean) => {
    const isHomeActive = activeTab === 'home';
    return (
      <div className="space-y-4">
        {/* Acceso principal: Inicio / Hoy */}
        <div className="pb-2 border-b border-stone-100 dark:border-stone-800/80">
          <button
            type="button"
            onClick={() => onClickHandler('home')}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-semibold text-xs transition-colors relative cursor-pointer group ${
              isHomeActive
                ? 'bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200 font-bold'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100/80 dark:hover:bg-stone-800/70'
            } ${!showText ? 'justify-center px-2' : ''}`}
          >
            <Home
              className={`w-4 h-4 shrink-0 transition-colors ${
                isHomeActive
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-300'
              }`}
            />
            {showText && (
              <span className="leading-snug flex-1 min-w-0 text-left truncate">
                {isEn ? 'Home' : 'Inicio'}
              </span>
            )}
            {!showText && (
              <div className="absolute left-14 scale-0 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all bg-stone-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-md z-40 pointer-events-none select-none">
                {isEn ? 'Home' : 'Inicio'}
              </div>
            )}
          </button>
        </div>

        {MENU_SECTIONS.map((sec, idx) => (
          <div
            key={sec.title}
            className={`space-y-1 ${idx > 0 && showText ? 'pt-2 border-t border-stone-100 dark:border-stone-800/80' : ''}`}
          >
            {showText ? (
              <div className="px-2.5 pb-0.5 select-none">
                <span className="text-[10px] font-bold tracking-widest uppercase block text-stone-400 dark:text-stone-500">
                  {sec.title}
                </span>
              </div>
            ) : (
              idx > 0 && <div className="h-px bg-stone-100 dark:bg-stone-800 my-2 mx-2" />
            )}

            <div className="space-y-0.5">
              {sec.items.map((item) => {
                const isActive = activeTab === item.id;
                const isLockedPro = Boolean(item.isPro && !isProOrTrial);
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onClickHandler(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl font-semibold text-xs transition-colors relative cursor-pointer group ${
                      isActive
                        ? isLockedPro
                          ? 'bg-amber-50/90 text-amber-950 dark:bg-amber-950/45 dark:text-amber-200 font-bold'
                          : 'bg-emerald-50/90 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-200 font-bold'
                        : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100/80 dark:hover:bg-stone-800/70'
                    } ${!showText ? 'justify-center px-2' : ''}`}
                  >
                    <IconComp
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive
                          ? isLockedPro
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                          : isLockedPro
                          ? 'text-amber-500/85 group-hover:text-amber-600'
                          : 'text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-300'
                      }`}
                    />

                    {showText && (
                      <span className="leading-snug flex-1 min-w-0 text-left truncate">
                        {item.label}
                      </span>
                    )}

                    {showText && isLockedPro && (
                      <span
                        className={`inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border shrink-0 ${
                          isActive
                            ? 'bg-amber-100/90 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border-amber-300/80 dark:border-amber-700/70'
                            : 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800/50'
                        }`}
                      >
                        <Lock className="w-2.5 h-2.5" />
                        <span>PRO</span>
                      </span>
                    )}

                    {!showText && (
                      <div className="absolute left-14 scale-0 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all bg-stone-900 text-white text-[11px] font-semibold px-2.5 py-1.5 rounded-lg whitespace-nowrap shadow-md z-40 pointer-events-none select-none flex items-center gap-1.5">
                        <span>{item.label}</span>
                        {isLockedPro && (
                          <span className="text-[9px] font-bold uppercase text-amber-300">PRO</span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const mobileTabs: Array<{ id: AppTab; label: string; icon: React.ComponentType<{ className?: string }>; isPro?: boolean }> = [
    { id: 'home', label: isEn ? 'Home' : 'Inicio', icon: Home },
    { id: 'calculator', label: isEn ? 'Portions' : 'Porciones', icon: Calculator },
    { id: 'foods', label: isEn ? 'Foods' : 'Semáforo', icon: AlertTriangle },
    { id: 'reminders', label: isEn ? 'Vaccines' : 'Vacunas', icon: Bell, isPro: true },
  ];

  return (
    <>
      {/* 📱 Barra inferior fija y acoplada para móvil (sin flotar sobre el contenido) */}
      <nav
        aria-label={isEn ? 'Mobile navigation' : 'Navegación móvil'}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 no-print bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200/90 dark:border-stone-800 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-15 max-w-lg mx-auto px-1">
          {mobileTabs.map(item => {
            const isActive = activeTab === item.id;
            const isLockedPro = Boolean(item.isPro && !isProOrTrial);
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer relative ${
                  isActive
                    ? isLockedPro
                      ? 'text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-emerald-700 dark:text-emerald-400 font-bold'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
                }`}
              >
                <span className="relative">
                  <Icon className="w-5 h-5" />
                  {isLockedPro && (
                    <span className="absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
                  )}
                </span>
                <span className="truncate max-w-[64px] leading-tight">{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            aria-label={isEn ? 'More sections' : 'Más secciones'}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              isMobileOpen
                ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="leading-tight">{isEn ? 'More' : 'Más'}</span>
          </button>
        </div>
      </nav>

      {/* 💻 Menú lateral de escritorio: Sticky, agrupado por objetivo */}
      <aside
        className={`hidden lg:flex flex-col border-r border-stone-200/90 dark:border-stone-800 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md shrink-0 select-none no-print transition-all duration-300 sticky top-[57px] z-30 overflow-x-hidden ${
          isCollapsed ? 'w-18' : 'w-60'
        }`}
        style={{
          height: 'calc(100vh - 57px)',
          maxHeight: 'calc(100vh - 57px)',
        }}
      >
        {/* Cabecera con Logo NutriPet OTB y botón colapsar */}
        <div className="px-3 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between h-14 shrink-0 relative">
          {!isCollapsed ? (
            <div className="flex items-center gap-2 pr-7">
              <NutriPetLogo size="sm" />
            </div>
          ) : (
            <div className="w-full flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsCollapsed(false)}
                className="w-8 h-8 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors"
                title={isEn ? 'Expand menu' : 'Expandir menú'}
                aria-label={isEn ? 'Expand menu' : 'Expandir menú'}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(true)}
              className="absolute right-2.5 w-7 h-7 rounded-lg bg-stone-50 dark:bg-stone-800 border border-stone-200/90 dark:border-stone-700 flex items-center justify-center text-stone-500 dark:text-stone-300 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors"
              title={isEn ? 'Collapse menu' : 'Contraer menú'}
              aria-label={isEn ? 'Collapse menu' : 'Contraer menú'}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Enlaces de Navegación */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden p-3 scrollbar-thin">
          {renderNavLinks(handleSelectTab, !isCollapsed)}
        </nav>

        {/* Panel Inferior Compacto: Opinión */}
        {onOpenFeedbackModal && (
          <div className="p-2.5 border-t border-stone-100 dark:border-stone-800 shrink-0 select-none">
            {!isCollapsed ? (
              <button
                type="button"
                onClick={onOpenFeedbackModal}
                className="w-full py-1.5 px-2.5 rounded-xl bg-stone-50/80 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 border border-stone-200/80 dark:border-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title={isEn ? 'Rate & Feedback' : 'Calificar y Opinión'}
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                <span className="truncate">{isEn ? 'Feedback' : 'Opinión'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenFeedbackModal}
                className="w-8 h-8 rounded-xl bg-stone-50/80 dark:bg-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 flex items-center justify-center mx-auto border border-stone-200/80 dark:border-stone-700 cursor-pointer transition-colors"
                title={isEn ? 'Rate & Feedback' : 'Calificar y Opinión'}
                aria-label={isEn ? 'Rate & Feedback' : 'Calificar y Opinión'}
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              </button>
            )}
          </div>
        )}
      </aside>

      {/* 📱 Cajón modal móvil independiente */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-[120] lg:hidden flex no-print">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer z-0"
            />

            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="relative w-72 max-w-[85vw] bg-white dark:bg-stone-900 h-full shadow-2xl flex flex-col z-[130] border-r border-stone-200 dark:border-stone-800 overflow-hidden"
            >
              <div className="px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 min-h-16 shrink-0 bg-white dark:bg-stone-900">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 overflow-hidden flex items-center justify-center shrink-0">
                    {petPhotoUrl ? (
                      <img src={petPhotoUrl} alt={petName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-base">{petType === 'dog' ? '🐶' : '🐱'}</span>
                    )}
                  </div>
                  <div className="truncate">
                    <span className="text-xs font-bold text-stone-900 dark:text-stone-100 block leading-tight truncate">{petName}</span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold block uppercase tracking-wider">
                      {isEn ? 'NutriPet OTB' : 'NutriPet OTB'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsMobileOpen(false)}
                  aria-label={isEn ? 'Close navigation menu' : 'Cerrar menú lateral'}
                  className="w-9 h-9 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto p-4 scrollbar-none">
                {renderNavLinks(handleSelectTab, true)}
              </nav>

              {onOpenFeedbackModal && (
                <div className="px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-stone-100 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/90 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileOpen(false);
                      onOpenFeedbackModal();
                    }}
                    className="w-full py-2 px-2.5 rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-50 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 border border-stone-200 dark:border-stone-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                    <span className="truncate">{isEn ? 'Feedback' : 'Opinión'}</span>
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, PawPrint, Star } from 'lucide-react';
import type { AppTab } from '../types';
import { NutriPetLogo } from './NutriPetLogo';
import { useLanguage } from '../context/LanguageContext';
import { PLACES, placeOf, type Place, type Section } from './navigation';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isProOrTrial: boolean;
  onOpenFeedbackModal: () => void;
  petName: string;
  petPhotoUrl?: string;
}

const TIP =
  'pointer-events-none fixed left-[4.75rem] z-50 hidden whitespace-nowrap rounded-lg bg-stone-900 px-2.5 py-1.5 text-sm font-semibold text-white shadow-md group-hover:block group-focus-visible:block';

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelectTab, isProOrTrial, onOpenFeedbackModal, petName, petPhotoUrl }) => {
  const { isEn } = useLanguage();
  const L = isEn ? 1 : 0;
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => localStorage.getItem('nutripet_sidebar_collapsed') === 'true');
  const activePlace = placeOf(activeTab);
  const photo = petPhotoUrl && petPhotoUrl !== brokenPhoto ? petPhotoUrl : null;

  useEffect(() => {
    localStorage.setItem('nutripet_sidebar_collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const placeName = (place: Place) => (place.label ? place.label[L] : petName);

  const sideLink = (section: Section) => {
    const active = activeTab === section.id;
    const locked = Boolean(section.isPro && !isProOrTrial);
    const Icon = section.icon;
    return (
      <button
        key={section.id}
        type="button"
        onClick={() => onSelectTab(section.id)}
        aria-current={active ? 'page' : undefined}
        aria-label={isCollapsed ? section.label[L] : undefined}
        className={`group flex min-h-9 w-full items-center gap-3 rounded-xl px-3 text-left text-sm cursor-pointer transition-colors ${isCollapsed ? 'justify-center' : ''} ${
          active
            ? 'bg-stone-900 dark:bg-stone-100 font-bold text-white dark:text-stone-900 shadow-btn'
            : 'font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-900/6 dark:hover:bg-white/8'
        }`}
      >
        <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" />
        {isCollapsed ? (
          <span className={TIP} aria-hidden="true">{section.label[L]}</span>
        ) : (
          <>
            <span className="min-w-0 flex-1 leading-snug">{section.label[L]}</span>
            {locked && <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold"><Lock className="h-3 w-3" />PRO</span>}
          </>
        )}
      </button>
    );
  };

  return (
    <>
      {/* Celular: los cuatro lugares */}
      <nav
        aria-label={isEn ? 'Main menu' : 'Menú principal'}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 no-print border-t border-stone-900/10 dark:border-white/10 bg-[#fbf8f2] dark:bg-[#161e19] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(68,48,20,0.08)]"
      >
        <div className="mx-auto grid h-14 max-w-lg grid-cols-4 px-1">
          {PLACES.map(place => {
            const active = place.id === activePlace.id;
            const Icon = place.icon;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => onSelectTab(place.sections[0].id)}
                aria-current={active ? 'true' : undefined}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-sm leading-tight cursor-pointer ${
                  active ? 'font-extrabold text-stone-900 dark:text-stone-100' : 'font-semibold text-stone-600 dark:text-stone-400'
                }`}
              >
                <span className={`flex h-6 w-11 items-center justify-center rounded-full ${active ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900' : ''}`}>
                  {place.id === 'pet' && photo ? (
                    <img src={photo} alt="" onError={() => setBrokenPhoto(photo)} className="h-5 w-5 rounded-full object-cover" />
                  ) : (
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
                  )}
                </span>
                <span className="max-w-full truncate">{placeName(place)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* PC: los mismos lugares con todas sus secciones a la vista */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 select-none no-print sticky top-[57px] z-30 h-[calc(100vh-57px)] border-r border-stone-900/10 dark:border-white/10 bg-[#fbf8f2] dark:bg-[#161e19] transition-[width] duration-200 motion-reduce:transition-none ${isCollapsed ? 'w-18' : 'w-60'}`}
      >
        <div className={`flex h-14 shrink-0 items-center border-b border-stone-900/10 dark:border-white/10 px-3 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          {!isCollapsed && <NutriPetLogo size="sm" />}
          <button
            type="button"
            onClick={() => setIsCollapsed(c => !c)}
            aria-expanded={!isCollapsed}
            aria-label={isCollapsed ? (isEn ? 'Expand menu' : 'Abrir menú') : (isEn ? 'Collapse menu' : 'Encoger menú')}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-600 dark:text-stone-300 cursor-pointer hover:bg-stone-900/6 dark:hover:bg-white/8"
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav aria-label={isEn ? 'Main menu' : 'Menú principal'} className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2 scrollbar-thin">
          {PLACES.map((place, i) => (
            <div key={place.id} className={i === 0 ? '' : isCollapsed ? 'mt-2 border-t border-stone-900/10 dark:border-white/10 pt-2' : 'mt-3'}>
              {i > 0 && !isCollapsed && (
                <h2 className="mb-1 flex items-center gap-2 px-3 font-heading text-base font-extrabold text-stone-900 dark:text-stone-100">
                  {place.id === 'pet' && (photo
                    ? <img src={photo} alt="" onError={() => setBrokenPhoto(photo)} className="h-6 w-6 shrink-0 rounded-full object-cover" />
                    : <PawPrint className="h-4 w-4 shrink-0" />)}
                  <span className="min-w-0 truncate">{placeName(place)}</span>
                </h2>
              )}
              <div>{place.sections.map(sideLink)}</div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-stone-900/10 dark:border-white/10 px-2.5 py-1">
          <button
            type="button"
            onClick={onOpenFeedbackModal}
            aria-label={isEn ? 'Give your opinion' : 'Dar tu opinión'}
            className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-stone-700 dark:text-stone-300 cursor-pointer hover:bg-stone-900/6 dark:hover:bg-white/8"
          >
            <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-500" />
            {!isCollapsed && (isEn ? 'Feedback' : 'Tu opinión')}
          </button>
        </div>
      </aside>
    </>
  );
};

import React from 'react';
import type { AppTab, PetType } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { placeOf } from './navigation';

/** Celular: las secciones del lugar actual, siempre a la vista. En PC están en el menú lateral. */
export const SectionTabs: React.FC<{ activeTab: AppTab; petType: PetType; onSelectTab: (tab: AppTab) => void }> = ({ activeTab, petType, onSelectTab }) => {
  const { isEn } = useLanguage();
  const { sections } = placeOf(activeTab);
  if (sections.length < 2) return null;

  return (
    <nav
      aria-label={isEn ? 'Sections' : 'Secciones'}
      className="relief lg:hidden no-print -mx-3 -mt-2 sm:-mx-5 sm:-mt-3 bg-[#f4efe6] dark:bg-[#1c241f] px-2 pt-3 pb-1"
    >
      <div className="mx-auto grid max-w-lg border-b border-stone-900/10 dark:border-white/10" style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))` }}>
        {sections.map(section => {
          const active = section.id === activeTab;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectTab(section.id)}
              aria-current={active ? 'page' : undefined}
              className={`-mb-px flex min-w-0 flex-col items-center border-b-[3px] px-0.5 pb-1.5 text-sm leading-tight cursor-pointer ${
                active
                  ? 'border-stone-900 dark:border-stone-100 font-extrabold text-stone-900 dark:text-stone-100'
                  : 'border-transparent font-semibold text-stone-600 dark:text-stone-400'
              }`}
            >
              <FoodPicture foodId={section.id === 'breeds' && petType === 'cat' ? 'gato' : section.picture} className={`h-8 w-8 ${active ? '' : 'opacity-70'}`} />
              <span className="mt-0.5">{section.label[isEn ? 1 : 0]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

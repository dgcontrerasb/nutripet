import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ compact = false }) => {
  const { lang, setLanguage } = useLanguage();

  return (
    <div
      role="group"
      aria-label={lang === 'en' ? 'Language selector' : 'Selector de idioma'}
      className="inline-flex items-center rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-100/90 dark:bg-stone-800/90 p-0.5 shadow-2xs shrink-0"
    >
      {!compact && (
        <Globe className="w-3.5 h-3.5 text-stone-400 dark:text-stone-500 ml-1.5 mr-1 shrink-0 hidden sm:block" />
      )}
      <button
        type="button"
        onClick={() => setLanguage('es')}
        aria-pressed={lang === 'es'}
        title="Español (Métrico · LATAM)"
        className={`px-2 py-1 rounded-lg text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${
          lang === 'es'
            ? 'bg-white dark:bg-stone-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
            : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
        }`}
      >
        ES
      </button>
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={lang === 'en'}
        title="English (Imperial · US & Global)"
        className={`px-2 py-1 rounded-lg text-[10.5px] font-black tracking-wide transition-all cursor-pointer ${
          lang === 'en'
            ? 'bg-white dark:bg-stone-900 text-emerald-700 dark:text-emerald-400 shadow-2xs'
            : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
        }`}
      >
        EN
      </button>
    </div>
  );
};

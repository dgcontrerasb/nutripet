import React, { createContext, useContext, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AppTab } from '../types';

export type Language = 'es' | 'en';

export const LANG_STORAGE_KEY = 'nutripet_lang';

export const TAB_PATHS: Record<Language, Record<AppTab, string>> = {
  es: {
    calculator: '/porciones',
    routine: '/horarios',
    foods: '/semaforo',
    recipes: '/recetas',
    sheet: '/ficha',
    medical: '/expediente',
    reminders: '/vacunas',
    advisor: '/marcas',
    breeds: '/razas',
    guides: '/guias',
  },
  en: {
    calculator: '/en/portions',
    routine: '/en/schedule',
    foods: '/en/foods',
    recipes: '/en/recipes',
    sheet: '/en/id-card',
    medical: '/en/medical',
    reminders: '/en/vaccines',
    advisor: '/en/brands',
    breeds: '/en/breeds',
    guides: '/en/guides',
  },
};

export const SIGN_IN_PATHS: Record<Language, string> = {
  es: '/sign-in',
  en: '/en/sign-in',
};

const ALL_PATH_TO_TAB: Record<string, AppTab> = {
  // Spanish canonical & aliases
  '/': 'calculator',
  '/porciones': 'calculator',
  '/calculadora': 'calculator',
  '/horarios': 'routine',
  '/rutina': 'routine',
  '/semaforo': 'foods',
  '/recetas': 'recipes',
  '/barf': 'recipes',
  '/ficha': 'sheet',
  '/carnet': 'sheet',
  '/expediente': 'medical',
  '/peso': 'medical',
  '/vacunas': 'reminders',
  '/alertas': 'reminders',
  '/marcas': 'advisor',
  '/razas': 'breeds',
  '/guias': 'guides',
  '/tips': 'guides',

  // English canonical & aliases
  '/en': 'calculator',
  '/en/portions': 'calculator',
  '/en/calculator': 'calculator',
  '/en/schedule': 'routine',
  '/en/routine': 'routine',
  '/en/foods': 'foods',
  '/en/recipes': 'recipes',
  '/en/barf': 'recipes',
  '/en/id-card': 'sheet',
  '/en/sheet': 'sheet',
  '/en/medical': 'medical',
  '/en/weight': 'medical',
  '/en/vaccines': 'reminders',
  '/en/reminders': 'reminders',
  '/en/brands': 'advisor',
  '/en/breeds': 'breeds',
  '/en/guides': 'guides',
  '/en/tips': 'guides',
};

export function isEnglishPath(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return lower === '/en' || lower.startsWith('/en/');
}

export function getPreferredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'es') return stored;
  } catch {
    // ignore storage errors
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('en')) {
    return 'en';
  }
  return 'es';
}

export function getTabPath(tab: AppTab, lang: Language): string {
  return TAB_PATHS[lang][tab] || TAB_PATHS[lang].calculator;
}

export function getSignInPath(lang: Language): string {
  return SIGN_IN_PATHS[lang];
}

export function parseTabFromPath(pathname: string): AppTab {
  const normalized = pathname.toLowerCase().replace(/\/$/, '') || '/';
  return ALL_PATH_TO_TAB[normalized] || 'calculator';
}

export function translatePathname(pathname: string, targetLang: Language): string {
  const normalized = pathname.toLowerCase().replace(/\/$/, '') || '/';

  // Sign-in routes
  if (
    normalized === '/sign-in' ||
    normalized === '/sing-in' ||
    normalized === '/login' ||
    normalized === '/en/sign-in' ||
    normalized === '/en/login'
  ) {
    return SIGN_IN_PATHS[targetLang];
  }

  // Public QR routes stay on their own path
  if (
    normalized.startsWith('/qr/') ||
    normalized.startsWith('/pet/') ||
    normalized.startsWith('/public/')
  ) {
    return pathname;
  }

  const tab = parseTabFromPath(normalized);
  return getTabPath(tab, targetLang);
}

interface LanguageContextValue {
  lang: Language;
  isEn: boolean;
  setLanguage: (nextLang: Language) => void;
  toggleLanguage: () => void;
  tabPath: (tab: AppTab) => string;
  signInPath: string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const lang: Language = isEnglishPath(location.pathname) ? 'en' : 'es';
  const isEn = lang === 'en';

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      // Only persist when on a real route (not root '/' before RootRedirect)
      if (location.pathname !== '/') {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      }
    } catch {
      // ignore storage errors
    }
  }, [lang, location.pathname]);

  const setLanguage = useCallback(
    (nextLang: Language) => {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      } catch {
        // ignore storage errors
      }
      const nextPath = translatePathname(location.pathname, nextLang);
      if (nextPath !== location.pathname) {
        navigate(`${nextPath}${location.search}`, { replace: true });
      }
    },
    [location.pathname, location.search, navigate]
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(lang === 'es' ? 'en' : 'es');
  }, [lang, setLanguage]);

  const tabPath = useCallback((tab: AppTab) => getTabPath(tab, lang), [lang]);
  const signInPath = SIGN_IN_PATHS[lang];

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isEn,
      setLanguage,
      toggleLanguage,
      tabPath,
      signInPath,
    }),
    [lang, isEn, setLanguage, toggleLanguage, tabPath, signInPath]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}

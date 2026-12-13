import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const COOKIE_CONSENT_KEY = 'nutripet_cookie_consent';
export const OPEN_COOKIE_SETTINGS_EVENT = 'nutripet:open-cookie-settings';
export const COOKIE_CONSENT_CHANGED_EVENT = 'nutripet:cookie-consent-changed';

export type CookieConsentChoice = 'accepted' | 'essential';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function getSavedCookieConsent(): CookieConsentChoice | null {
  try {
    const val = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    if (val === 'accepted' || val === 'essential') return val;
  } catch {
    // Ignore storage access errors in private browsing modes
  }
  return null;
}

export function applyCookieConsent(choice: CookieConsentChoice): void {
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
  } catch {
    // Ignore storage access errors
  }

  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: choice === 'accepted' ? 'granted' : 'denied',
    });
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_CHANGED_EVENT, { detail: choice }));
  }
}

export function openCookieSettings(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export const CookieConsentBanner: React.FC = () => {
  const { isEn } = useLanguage();
  const [visible, setVisible] = useState<boolean>(false);
  const [hasExistingChoice, setHasExistingChoice] = useState<boolean>(false);

  useEffect(() => {
    const existing = getSavedCookieConsent();
    if (!existing) {
      setVisible(true);
      setHasExistingChoice(false);
    } else {
      setHasExistingChoice(true);
    }

    const handleOpenSettings = () => {
      setHasExistingChoice(getSavedCookieConsent() !== null);
      setVisible(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    };
  }, []);

  if (!visible) return null;

  const handleSelect = (choice: CookieConsentChoice) => {
    applyCookieConsent(choice);
    setHasExistingChoice(true);
    setVisible(false);
  };

  return (
    <aside
      role="dialog"
      aria-label={isEn ? 'Cookie preferences' : 'Preferencias de cookies'}
      className="fixed inset-x-3 bottom-[4.75rem] lg:bottom-4 lg:left-auto lg:right-5 lg:max-w-md z-[85] no-print animate-in fade-in slide-in-from-bottom-3 duration-200"
    >
      <div className="rounded-2xl border border-stone-200/90 dark:border-stone-700/90 bg-white/95 dark:bg-[#131a16]/95 backdrop-blur-md shadow-xl shadow-stone-900/10 dark:shadow-black/40 p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/70 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-400">
            <Cookie className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-stone-800 dark:text-stone-100">
                {isEn ? 'Privacy & Cookies' : 'Privacidad y Cookies'}
              </h2>
              {hasExistingChoice && (
                <button
                  type="button"
                  onClick={() => setVisible(false)}
                  aria-label={isEn ? 'Close' : 'Cerrar'}
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-300">
              {isEn ? (
                <>
                  We use essential storage for your session, language, and theme. Optional anonymous analytics (Google Analytics) stay{' '}
                  <strong className="font-semibold text-stone-800 dark:text-stone-100">off by default</strong> unless you accept.{' '}
                  <Link
                    to="/cookies"
                    className="underline decoration-emerald-600/60 underline-offset-2 text-emerald-800 dark:text-emerald-400 font-semibold hover:text-emerald-700"
                  >
                    Learn more
                  </Link>
                  .
                </>
              ) : (
                <>
                  Usamos almacenamiento esencial para tu sesión, idioma y tema. La analítica anónima opcional (Google Analytics) está{' '}
                  <strong className="font-semibold text-stone-800 dark:text-stone-100">desactivada por defecto</strong> hasta que la aceptes.{' '}
                  <Link
                    to="/cookies"
                    className="underline decoration-emerald-600/60 underline-offset-2 text-emerald-800 dark:text-emerald-400 font-semibold hover:text-emerald-700"
                  >
                    Ver detalle
                  </Link>
                  .
                </>
              )}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelect('essential')}
                className="flex-1 min-w-[120px] px-3 py-2 rounded-xl text-xs font-bold border border-stone-300 dark:border-stone-600 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors cursor-pointer"
              >
                {isEn ? 'Essential only' : 'Solo esenciales'}
              </button>
              <button
                type="button"
                onClick={() => handleSelect('accepted')}
                className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#143826] hover:bg-[#1a4932] dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isEn ? 'Accept analytics' : 'Aceptar analíticas'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default CookieConsentBanner;

import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { BTN_LINE } from './salud/ui';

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
  const { pathname } = useLocation();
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

  // En la pantalla de entrada taparía el botón de Google: se pregunta al pasar a la app. Mientras, la analítica sigue apagada.
  if (!visible || /\/(sign-in|sing-in|login)\/?$/.test(pathname)) return null;

  const handleSelect = (choice: CookieConsentChoice) => {
    applyCookieConsent(choice);
    setHasExistingChoice(true);
    setVisible(false);
  };

  // Queda por debajo de las ventanas (z-50 o más): nunca tapa un formulario y vuelve a verse al cerrarlas.
  // Los dos botones pesan lo mismo a propósito.
  return (
    <aside
      aria-label={isEn ? 'Cookie preferences' : 'Preferencias de cookies'}
      className="fixed inset-x-3 bottom-[4.75rem] z-[45] rounded-3xl border border-[#d8cdb9] bg-[#ffffff] p-4 shadow-[0_10px_30px_rgba(68,48,20,0.22)] no-print sm:left-auto sm:right-5 sm:w-[26rem] sm:p-5 lg:bottom-5 dark:border-white/12 dark:bg-[#161e19]"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-heading text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">
          {isEn ? 'Can we count visits?' : '¿Nos dejas contar las visitas?'}
        </h2>
        {hasExistingChoice && (
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label={isEn ? 'Close' : 'Cerrar'}
            className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-700 dark:text-stone-300 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <p className="mt-1 text-sm leading-snug text-stone-700 dark:text-stone-300">
        {isEn
          ? 'With Google Analytics, only if you accept. What the app needs to work is always on. '
          : 'Con Google Analytics y solo si aceptas. Lo que la app necesita para funcionar siempre está activo. '}
        <Link to="/cookies" className="font-bold text-stone-900 dark:text-stone-100 underline underline-offset-4 decoration-stone-400 hover:decoration-current">
          {isEn ? 'See details' : 'Ver detalle'}
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => handleSelect('essential')} className={`${BTN_LINE} px-2!`}>{isEn ? 'Essential only' : 'Solo esenciales'}</button>
        <button type="button" onClick={() => handleSelect('accepted')} className={`${BTN_LINE} px-2!`}>{isEn ? 'Accept analytics' : 'Aceptar analíticas'}</button>
      </div>
    </aside>
  );
};

export default CookieConsentBanner;

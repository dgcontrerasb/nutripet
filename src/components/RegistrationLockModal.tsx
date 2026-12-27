import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { FoodPicture } from './FoodPicture';
import { GoogleIcon } from './salud/BrandIcons';
import { BTN, BTN_LINE, Dialog } from './salud/ui';

const NOTICE_SHOWN_KEY = 'nutripet_sign_in_notice_shown';

/** Abre el aviso una única vez por dispositivo. Si no se puede recordar, no se muestra. */
export const showSignInNoticeOnce = () => {
  try {
    if (localStorage.getItem(NOTICE_SHOWN_KEY)) return;
    localStorage.setItem(NOTICE_SHOWN_KEY, '1');
  } catch {
    return;
  }
  window.dispatchEvent(new Event('nutripet_open_sign_in_notice'));
};

interface RegistrationLockModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Aviso para quien usa la app sin cuenta. Se cierra solo al entrar. */
export const RegistrationLockModal: React.FC<RegistrationLockModalProps> = ({ isOpen, onClose }) => {
  const { user, activePet, loginWithGoogle } = usePets();
  const { isEn } = useLanguage();
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    setLoginError(null);
    if (isOpen && user) closeRef.current();
  }, [isOpen, user]);

  if (!isOpen || user) return null;

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error('Error al iniciar sesión con Google:', err);
      setLoginError(isEn ? 'We couldn’t sign you in. Check your connection and try again.' : 'No pudimos entrar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const benefits: Array<[string, string, string]> = [
    ['perro', isEn ? 'Safe in your account' : 'Seguros en tu cuenta', isEn ? 'Even if you change or lose your phone.' : 'Aunque cambies o pierdas el celular.'],
    ['balanza', isEn ? 'On any phone or computer' : 'En cualquier celular o computador', isEn ? 'Sign in and everything is there.' : 'Entras y todo está ahí.'],
    ['carnet', isEn ? '15 days of Pro, free' : '15 días de Pro gratis', isEn ? 'No card needed and no automatic charges.' : 'Sin tarjeta y sin cobros automáticos.']
  ];

  return (
    <Dialog
      title={activePet ? (isEn ? `Don’t lose ${activePet.name}’s details` : `No pierdas los datos de ${activePet.name}`) : (isEn ? 'Save your pet’s details' : 'Guarda los datos de tu mascota')}
      subtitle={isEn ? 'For now they are only on this device.' : 'Por ahora solo están en este dispositivo.'}
      onClose={onClose}
      isEn={isEn}
      footer={
        <>
          {loginError && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{loginError}</p>}
          <button type="button" onClick={handleGoogleLogin} disabled={isLoggingIn} className={`${BTN} w-full min-h-14!`}>
            {isLoggingIn
              ? <Loader2 className="h-5 w-5 animate-spin" />
              : <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffffff]"><GoogleIcon className="h-4.5 w-4.5" /></span>}
            {isLoggingIn ? (isEn ? 'Connecting…' : 'Conectando…') : (isEn ? 'Continue with Google' : 'Continuar con Google')}
          </button>
          <button type="button" onClick={onClose} className={`${BTN_LINE} w-full min-h-12!`}>{isEn ? 'Not now' : 'Ahora no'}</button>
        </>
      }
    >
      <ul className="relief space-y-4">
        {benefits.map(([picture, title, detail]) => (
          <li key={picture} className="flex items-center gap-4">
            <FoodPicture foodId={picture} className="h-16 w-16 shrink-0" />
            <div className="min-w-0">
              <p className="text-base font-extrabold leading-snug text-stone-900 dark:text-stone-100">{title}</p>
              <p className="text-sm leading-snug text-stone-600 dark:text-stone-400">{detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Dialog>
  );
};

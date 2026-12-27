import React, { useEffect, useRef } from 'react';
import { PawPrint } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PetsLoader } from './PetsLoader';

interface AccountTransitionProps {
  mode: 'in' | 'out';
  isOpen: boolean;
  onComplete: () => void;
  userName?: string | null;
}

const DURATION_MS = 2000;
const PAWS = [0, 1, 2, 3, 4];

/** Saludo al entrar y despedida al salir: perro y gato saltan, las huellas aparecen o se van, y continúa solo. */
export const AccountTransition: React.FC<AccountTransitionProps> = ({ mode, isOpen, onComplete, userName }) => {
  const { isEn } = useLanguage();
  // Con una referencia, un cambio en la página de atrás no reinicia la espera
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => completeRef.current(), DURATION_MS);
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const name = userName?.trim().split(' ')[0];
  const greeting = mode === 'in' ? (isEn ? 'Hi' : 'Hola') : (isEn ? 'See you soon' : 'Hasta pronto');
  const detail = mode === 'in'
    ? (isEn ? 'Everything is ready.' : 'Todo está listo.')
    : (isEn ? 'You have signed out.' : 'Cerraste tu sesión.');

  return (
    <div role="status" className="fixed inset-0 z-[9999] flex select-none flex-col items-center justify-center bg-[#f4efe6] px-6 text-center dark:bg-[#1c241f]">
      <div className={mode === 'in' ? 'pets-enter' : 'pets-leave'}>
        <PetsLoader className="[--pet:8rem] sm:[--pet:10rem]" />
      </div>
      <p className="mt-6 max-w-full font-heading text-3xl font-extrabold leading-tight text-stone-900 dark:text-stone-100 sm:text-4xl [overflow-wrap:anywhere]">
        {greeting}{name ? `, ${name}` : ''}
      </p>
      <p className="mt-1 text-base text-stone-700 dark:text-stone-300">{detail}</p>
      <div aria-hidden="true" className="mt-7 flex gap-4">
        {PAWS.map(i => (
          <PawPrint
            key={i}
            fill="currentColor"
            className={`h-6 w-6 text-[#1f7a4d] dark:text-[#7fcfa3] ${i % 2 ? '-translate-y-2' : ''} ${mode === 'in' ? 'paw-in' : 'paw-out'}`}
            style={{ animationDelay: `${200 + i * 260}ms` }}
          />
        ))}
      </div>
    </div>
  );
};

import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export const BTN =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-stone-900 dark:bg-stone-100 px-5 text-base font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_20px_-8px_rgba(28,25,23,0.55)] text-white dark:text-stone-900 cursor-pointer hover:bg-stone-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed';
export const BTN_LINE =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-300 dark:border-stone-600 px-4 text-sm font-bold text-stone-800 dark:text-stone-100 cursor-pointer hover:border-stone-900 dark:hover:border-stone-200';
export const LINK =
  'inline-flex min-h-11 items-center text-left text-sm font-bold text-stone-800 dark:text-stone-200 underline underline-offset-4 decoration-stone-400 cursor-pointer hover:decoration-current';
export const INPUT =
  'w-full min-h-12 rounded-xl border border-stone-300 dark:border-stone-600 bg-[#ffffff] dark:bg-stone-900 px-3.5 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-500 focus:outline-hidden focus:border-stone-900 dark:focus:border-stone-100';
export const H2 = 'font-heading text-xl sm:text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100';
/** Recuadro sin fondo: borde fino con filo de luz, y la sombra la lleva la figura. */
export const CARD =
  'rounded-3xl border border-[#d8cdb9] dark:border-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_1px_0_rgba(255,255,255,0.6)] dark:shadow-none [&_img]:drop-shadow-[0_6px_6px_rgba(68,48,20,0.22)] dark:[&_img]:drop-shadow-[0_6px_6px_rgba(0,0,0,0.45)]';
export const CARD_TAP = `${CARD} cursor-pointer hover:border-stone-500 dark:hover:border-white/40 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] motion-reduce:transition-none motion-reduce:transform-none`;
export const LIST = 'divide-y divide-stone-900/10 dark:divide-white/10';

/** Las funciones que guardan datos piden registrar una mascota cuando se está viendo el ejemplo. */
export const askForPet = () => window.dispatchEvent(new Event('nutripet_open_add_pet'));

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<[T, string]>;
  label: string;
  id?: string;
}

export function Segmented<T extends string>({ value, onChange, options, label, id }: SegmentedProps<T>) {
  return (
    <div
      id={id}
      role="group"
      aria-label={label}
      className="grid gap-1 rounded-2xl bg-[#e6dfd2] dark:bg-stone-800 shadow-[inset_0_1px_3px_rgba(68,48,20,0.18)] p-1 lg:max-w-lg"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`min-h-11 rounded-xl px-1.5 text-sm font-bold leading-tight cursor-pointer transition-colors ${
            value === key
              ? 'bg-[#ffffff] dark:bg-stone-950 text-stone-900 dark:text-stone-100 shadow-[0_2px_6px_rgba(68,48,20,0.22)]'
              : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export const Field: React.FC<{ label: string; hint?: React.ReactNode; children: React.ReactNode }> = ({ label, hint, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-bold text-stone-800 dark:text-stone-200">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-sm text-stone-600 dark:text-stone-400">{hint}</span>}
  </label>
);

interface DialogProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  isEn: boolean;
  /** Con onSubmit el contenido va dentro de un formulario. */
  onSubmit?: (e: React.FormEvent) => void;
  footer: React.ReactNode;
  children: React.ReactNode;
}

/** Ventana: sube desde abajo en el celular y queda centrada en pantallas grandes. */
export const Dialog: React.FC<DialogProps> = ({ title, subtitle, onClose, isEn, onSubmit, footer, children }) => {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
      if (e.key !== 'Tab' || !boxRef.current) return;
      const items = [...boxRef.current.querySelectorAll<HTMLElement>('button, input, select, textarea, a[href]')].filter(el => !el.hasAttribute('disabled'));
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === boxRef.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  const body = (
    <>
      <div className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6">{children}</div>
      <div className="flex shrink-0 flex-col gap-2 border-t border-stone-900/10 dark:border-white/10 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</div>
    </>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-6"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[2rem] bg-[#ffffff] dark:bg-[#161e19] outline-hidden sm:max-w-lg sm:rounded-[2rem]"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 px-5 pt-5 pb-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className={`${H2} break-words`}>{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-stone-600 dark:text-stone-400 break-words">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Cerrar'}
            className="-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-700 dark:text-stone-300 cursor-pointer hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {onSubmit ? <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">{body}</form> : body}
      </div>
    </div>,
    document.body
  );
};

/** Borrar con confirmación en el mismo lugar, sin ventanas extra. */
export const DeleteButton: React.FC<{ isEn: boolean; onDelete: () => void; label?: string }> = ({ isEn, onDelete, label }) => {
  const [asking, setAsking] = React.useState(false);
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac] underline underline-offset-4 cursor-pointer">
        {label ?? (isEn ? 'Delete' : 'Borrar')}
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
      {isEn ? 'Delete it?' : '¿Borrar?'}
      <button type="button" onClick={onDelete} className="min-h-11 rounded-xl bg-[#c0281f] px-4 text-white cursor-pointer">{isEn ? 'Yes, delete' : 'Sí, borrar'}</button>
      <button type="button" onClick={() => setAsking(false)} className={BTN_LINE}>No</button>
    </span>
  );
};

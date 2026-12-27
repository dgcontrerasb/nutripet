import React from 'react';

interface PageSheetProps {
  title: string;
  subtitle?: React.ReactNode;
  /** Acción pequeña a la derecha del título. */
  action?: React.ReactNode;
  /** Contenido dentro de la franja clara, p. ej. un buscador. */
  band?: React.ReactNode;
  id?: string;
  /** Dentro de otra hoja: sin fondo ni márgenes propios. */
  bare?: boolean;
  children: React.ReactNode;
}

/** Fondo de las páginas interiores: ocupa todo el ancho en el celular y es un panel redondeado en PC. */
export const SHEET =
  'relief -mx-3 -mt-2 sm:-mx-5 sm:-mt-3 lg:mx-0 lg:mt-0 lg:rounded-3xl lg:border lg:border-stone-900/10 lg:dark:border-white/10 bg-[#f4efe6] dark:bg-[#1c241f]';

/** Página interior: título y contenido sobre el mismo fondo claro, sin hoja blanca. */
export const PageSheet: React.FC<PageSheetProps> = ({ title, subtitle, action, band, id, bare, children }) => (
  <section id={id} className={bare ? undefined : SHEET}>
    <div className={bare ? 'pb-5' : 'px-4 pt-5 pb-5 sm:px-8 sm:pt-7'}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-heading text-[1.75rem] sm:text-4xl font-extrabold leading-[1.1] text-stone-900 dark:text-stone-100 break-words">{title}</h1>
          {subtitle && <div className="mt-1.5 text-sm text-stone-700 dark:text-stone-300">{subtitle}</div>}
        </div>
        {action && <div className="shrink-0 no-print">{action}</div>}
      </div>
      {band && <div className="mt-4">{band}</div>}
    </div>
    <div className={bare ? undefined : 'px-4 pt-1 pb-8 sm:px-8'}>{children}</div>
  </section>
);

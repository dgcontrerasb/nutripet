import React, { useState } from 'react';
import { LINK } from './ui';

const STEP = 10;

interface Options<T> {
  /** Ordenados del más reciente al más antiguo. */
  items: T[];
  dateOf: (item: T) => string;
  /** Cuántos se ven al entrar. */
  first: number;
  isEn: boolean;
}

/** Historiales que crecen con los años: lo reciente primero, el resto de 10 en 10 y con filtro por año. */
export function useHistory<T>({ items, dateOf, first, isEn }: Options<T>) {
  const [count, setCount] = useState(first);
  const [year, setYear] = useState('');

  const years = [...new Set(items.map(item => dateOf(item).slice(0, 4)))].sort().reverse();
  const activeYear = years.includes(year) ? year : '';
  const list = activeYear ? items.filter(item => dateOf(item).startsWith(activeYear)) : items;
  const left = Math.max(0, list.length - count);

  const yearFilter: React.ReactNode = years.length > 1 && items.length > first && (
    <select
      value={activeYear}
      onChange={e => { setYear(e.target.value); setCount(first); }}
      aria-label={isEn ? 'Filter by year' : 'Filtrar por año'}
      className="min-h-11 shrink-0 rounded-xl border border-stone-300 dark:border-stone-600 bg-transparent dark:bg-[#1c241f] px-3 text-sm font-bold text-stone-800 dark:text-stone-100 cursor-pointer"
    >
      <option value="">{isEn ? 'All years' : 'Todos los años'}</option>
      {years.map(y => <option key={y} value={y}>{y}</option>)}
    </select>
  );

  const more: React.ReactNode = (left > 0 || count > first) && (
    <div className="mt-1 flex flex-wrap gap-x-6">
      {left > 0 && (
        <button type="button" onClick={() => setCount(c => c + STEP)} className={LINK}>
          {isEn ? `Show ${Math.min(STEP, left)} more (${left} left)` : `Ver ${Math.min(STEP, left)} más (${left === 1 ? 'queda' : 'quedan'} ${left})`}
        </button>
      )}
      {count > first && <button type="button" onClick={() => setCount(first)} className={LINK}>{isEn ? 'Show less' : 'Ver menos'}</button>}
    </div>
  );

  return { shown: list.slice(0, count), yearFilter, more };
}

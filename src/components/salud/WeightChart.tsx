import React, { useEffect, useRef, useState } from 'react';
import type { WeightLog } from '../../types';

interface Props {
  /** Ordenados del más antiguo al más reciente. */
  logs: WeightLog[];
  /** Peso meta en kg; null si no aplica (cachorros). */
  targetKg: number | null;
  toDisplay: (kg: number) => number;
  unit: string;
  isEn: boolean;
  formatDate: (date: string) => string;
}

const H = 230;
const PAD = { top: 28, right: 14, bottom: 30, left: 38 };
const dayOf = (date: string) => Date.parse(`${date}T12:00:00Z`) / 864e5;

/** Pasos redondos para el eje: 0,1 · 0,2 · 0,5 · 1 · 2 · 5... */
const niceStep = (range: number) => {
  const raw = range / 3;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find(m => m * power >= raw) ?? 10) * power;
};

export const WeightChart: React.FC<Props> = ({ logs, targetKg, toDisplay, unit, isEn, formatDate }) => {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const values = logs.map(l => toDisplay(l.weightKg));
  const target = targetKg === null ? null : toDisplay(targetKg);
  const all = target === null ? values : [...values, target];
  const low = Math.min(...all);
  const high = Math.max(...all);
  const margin = Math.max((high - low) * 0.15, high * 0.02, 0.1);
  const step = niceStep(high - low + margin * 2);
  const min = Math.max(0, Math.floor((low - margin) / step) * step);
  const max = Math.ceil((high + margin) / step) * step;
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step);
  const decimals = step < 1 ? Math.ceil(-Math.log10(step)) : 0;
  const number = (v: number, d = 1) => String(Number(v.toFixed(d)));

  const start = dayOf(logs[0].date);
  const span = dayOf(logs[logs.length - 1].date) - start;
  const inner = width - PAD.left - PAD.right;
  // Varios pesajes el mismo día: se reparten por orden, porque la fecha no los separa
  const x = (i: number) => PAD.left + 6 + (span > 0 ? (dayOf(logs[i].date) - start) / span : i / Math.max(1, logs.length - 1)) * (inner - 12);
  const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
  const last = logs.length - 1;
  const shown = active !== null && active <= last ? active : last;

  const pick = (clientX: number) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    const px = clientX - rect.left;
    setActive(logs.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  };

  return (
    <figure>
      <figcaption className="text-base text-stone-700 dark:text-stone-300" aria-live="polite">
        <strong className="font-heading text-xl font-extrabold text-stone-900 dark:text-stone-100">{number(values[shown], 2)} {unit}</strong>
        <span className="text-sm"> · {formatDate(logs[shown].date)}</span>
      </figcaption>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={isEn ? 'Weight over time' : 'Peso en el tiempo'}
        aria-valuemin={1}
        aria-valuemax={logs.length}
        aria-valuenow={shown + 1}
        aria-valuetext={`${number(values[shown], 2)} ${unit}, ${formatDate(logs[shown].date)}`}
        onPointerMove={e => pick(e.clientX)}
        onPointerDown={e => pick(e.clientX)}
        onPointerLeave={e => e.pointerType === 'mouse' && setActive(null)}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') setActive(Math.max(0, shown - 1));
          else if (e.key === 'ArrowRight') setActive(Math.min(last, shown + 1));
          else return;
          e.preventDefault();
        }}
        className="mt-1 w-full cursor-pointer touch-pan-y select-none text-stone-600 dark:text-stone-400"
      >
        <svg width={width} height={H} className="block max-w-full" aria-hidden="true">
          {ticks.map(t => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="currentColor" strokeOpacity="0.18" />
              <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="13" fill="currentColor">{number(t, decimals)}</text>
            </g>
          ))}
          {target !== null && (
            <g className="text-stone-900 dark:text-stone-100">
              <line x1={PAD.left} x2={width - PAD.right} y1={y(target)} y2={y(target)} stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5" />
              <text x={PAD.left + 6} y={y(target) - 7} fontSize="13" fontWeight="700" fill="currentColor" className="stroke-[#f4efe6] dark:stroke-[#1c241f]" strokeWidth="4" paintOrder="stroke">
                {isEn ? 'Goal' : 'Meta'} {number(target)} {unit}
              </text>
            </g>
          )}
          <g className="text-[#1f7a4d] dark:text-[#7fd3a6]">
            {active !== null && <line x1={x(shown)} x2={x(shown)} y1={PAD.top - 8} y2={H - PAD.bottom} stroke="currentColor" strokeOpacity="0.5" />}
            <polygon points={`${x(0)},${H - PAD.bottom} ${values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} ${x(last)},${H - PAD.bottom}`} fill="currentColor" fillOpacity="0.1" />
            <polyline points={values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {values.map((v, i) => (values.length <= 14 || i === shown) && (
              <circle key={logs[i].id} cx={x(i)} cy={y(v)} r={i === shown ? 7 : 4.5} fill="currentColor" className="stroke-[#f4efe6] dark:stroke-[#1c241f]" strokeWidth="2" />
            ))}
          </g>
          <text x={PAD.left} y={H - 8} fontSize="13" fill="currentColor">{formatDate(logs[0].date)}</text>
          <text x={width - PAD.right} y={H - 8} textAnchor="end" fontSize="13" fill="currentColor">{formatDate(logs[last].date)}</text>
        </svg>
      </div>
    </figure>
  );
};

import React, { useEffect, useState } from 'react';

interface KibbleCaloriesFieldProps {
  value?: number;
  isEn: boolean;
  onCommit: (kcalPer100g: number) => void;
}

const DEFAULT_KCAL = 360;

/** Acepta kcal por 100 g (250-600) o por kg (2500-6000), como venga en el empaque. */
const parseKcal = (text: string): number | null => {
  const value = Number(text.trim().replace(',', '.'));
  if (value >= 250 && value <= 600) return Math.round(value);
  if (value >= 2500 && value <= 6000) return Math.round(value / 10);
  return null;
};

export const KibbleCaloriesField: React.FC<KibbleCaloriesFieldProps> = ({ value, isEn, onCommit }) => {
  const current = value || DEFAULT_KCAL;
  const [text, setText] = useState(String(current));
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    setText(String(current));
    setInvalid(false);
  }, [current]);

  const commit = () => {
    const parsed = parseKcal(text);
    setInvalid(parsed === null);
    if (parsed === null) return;
    setText(String(parsed));
    if (parsed !== value) onCommit(parsed);
  };

  return (
    <div className="space-y-1 text-sm text-stone-600 dark:text-stone-300 no-print">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <label htmlFor="kibble-kcal" className="font-semibold">
          {isEn ? 'Calories on your bag:' : 'Calorías de tu saco:'}
        </label>
        <input
          id="kibble-kcal"
          type="text"
          inputMode="decimal"
          value={text}
          onChange={e => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={e => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
          aria-invalid={invalid}
          aria-describedby="kibble-kcal-help"
          className="h-11 w-20 px-2 text-base text-center rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 tabular-nums font-bold text-stone-900 dark:text-stone-100"
        />
        <span>{isEn ? 'kcal per 100 g' : 'kcal por 100 g'}</span>
      </div>
      <p id="kibble-kcal-help" className={invalid ? 'font-semibold text-red-700 dark:text-red-400' : 'text-xs'}>
        {invalid
          ? (isEn ? 'Enter 250 to 600 per 100 g, or 2500 to 6000 per kg.' : 'Escribe entre 250 y 600 por 100 g, o entre 2500 y 6000 por kg.')
          : (isEn ? 'Printed on the package. If you don’t find it, leave 360.' : 'Viene en el empaque. Si no lo encuentras, deja 360.')}
      </p>
    </div>
  );
};

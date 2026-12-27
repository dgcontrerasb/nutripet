import React, { useEffect, useState } from 'react';
import { monthsSince } from '../utils/petAge';

interface BirthDateFieldProps {
  birthDate?: string;
  isEn: boolean;
  onCommit: (birthDate: string) => void;
}

/** Guarda la fecha solo cuando está completa y es válida, para no perder la anterior mientras se escribe. */
export const BirthDateField: React.FC<BirthDateFieldProps> = ({ birthDate, isEn, onCommit }) => {
  const [text, setText] = useState(birthDate || '');

  useEffect(() => {
    setText(birthDate || '');
  }, [birthDate]);

  return (
    <input
      type="date"
      value={text}
      onChange={e => {
        setText(e.target.value);
        if (monthsSince(e.target.value) !== null) onCommit(e.target.value);
      }}
      onBlur={() => {
        if (monthsSince(text) === null) setText(birthDate || '');
      }}
      aria-label={isEn ? 'Birth date' : 'Fecha de nacimiento'}
      className="min-w-0 w-full px-2.5 py-1.5 rounded-xl border border-stone-900/15 dark:border-white/15 bg-white dark:bg-stone-900 font-bold text-stone-800 dark:text-stone-200 dark:[color-scheme:dark]"
    />
  );
};

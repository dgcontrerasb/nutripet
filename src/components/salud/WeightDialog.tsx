import React, { useState } from 'react';
import { usePets } from '../../context/PetContext';
import { useLanguage } from '../../context/LanguageContext';
import { displayWeightValue, lbToKg } from '../../utils/units';
import { getLocalDateString } from '../reminders/reminderUtils';
import type { PetProfile } from '../../types';
import { BTN, Dialog, Field, INPUT } from './ui';

/** Anotar un pesaje. La usan el Expediente y la Ficha. */
export const WeightDialog: React.FC<{ pet: PetProfile; onClose: () => void }> = ({ pet, onClose }) => {
  const { addWeightLog } = usePets();
  const { lang, isEn } = useLanguage();
  /** El peso se guarda como texto mientras se escribe, para aceptar "13," a medias. */
  const [form, setForm] = useState(() => ({ date: getLocalDateString(), weight: '', notes: '' }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = parseFloat(form.weight.replace(',', '.'));
    if (!(value > 0)) return;
    await addWeightLog({
      date: form.date,
      weightKg: isEn ? lbToKg(value) : value,
      notes: form.notes.trim() || undefined
    });
    onClose();
  };

  return (
    <Dialog
      title={isEn ? `How much does ${pet.name} weigh?` : `¿Cuánto pesa ${pet.name}?`}
      onClose={onClose}
      isEn={isEn}
      onSubmit={handleSubmit}
      footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
    >
      <Field label={isEn ? 'Weight in pounds (lb)' : 'Peso en kilos (kg)'}>
        <input
          type="text"
          inputMode="decimal"
          required
          pattern="[0-9]{1,3}([.,][0-9]{1,2})?"
          title={isEn ? 'A number, e.g. 28.5' : 'Un número, por ejemplo 12,5'}
          value={form.weight}
          onChange={e => setForm({ ...form, weight: e.target.value })}
          placeholder={String(displayWeightValue(pet.weightKg, lang))}
          className={`${INPUT} text-2xl! font-extrabold`}
        />
      </Field>
      <Field label={isEn ? 'Date' : 'Fecha'}>
        <input type="date" required max={getLocalDateString()} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className={INPUT} />
      </Field>
      <Field label={isEn ? 'Note (optional)' : 'Nota (opcional)'}>
        <input
          type="text"
          value={form.notes}
          onChange={e => setForm({ ...form, notes: e.target.value })}
          placeholder={isEn ? 'e.g. At the vet' : 'Ej. En la veterinaria'}
          className={INPUT}
        />
      </Field>
    </Dialog>
  );
};

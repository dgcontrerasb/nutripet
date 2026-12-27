import React, { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import type { ActivityLevel, Gender, PetProfile, PetType } from '../../types';
import { POPULAR_BREEDS } from '../../data';
import { useLanguage } from '../../context/LanguageContext';
import { displayWeightValue, lbToKg } from '../../utils/units';
import { formatPetAge, monthsSince } from '../../utils/petAge';
import { resizePetPhoto } from '../../utils/petPhoto';
import { getLocalizedBreedName } from '../../i18n/breedsEn';
import { getLocalDateString } from '../reminders/reminderUtils';
import { BTN, BTN_LINE, CARD, Field, H2, INPUT, Segmented } from '../salud/ui';

interface PetEditFormProps {
  draft: PetProfile;
  setDraft: React.Dispatch<React.SetStateAction<PetProfile | null>>;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  onCancel: () => void;
}

const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

const Group: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className={`${CARD} min-w-0 space-y-5 p-4 sm:p-6`}>
    <h2 className={H2}>{title}</h2>
    {children}
  </section>
);

export const PetEditForm: React.FC<PetEditFormProps> = ({ draft, setDraft, isSaving, onSubmit, onCancel }) => {
  const { lang, isEn } = useLanguage();
  const set = (changes: Partial<PetProfile>) => setDraft(prev => (prev ? { ...prev, ...changes } : prev));
  const [photoError, setPhotoError] = useState<string | null>(null);

  /** El peso se escribe como texto para aceptar "13," a medias y no redondear las libras. */
  const [weightText, setWeightText] = useState('');
  useEffect(() => {
    setWeightText(draft.weightKg ? String(displayWeightValue(draft.weightKg, lang)) : '');
  }, [lang]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return setPhotoError(isEn ? 'That file is not a photo.' : 'Ese archivo no es una foto.');
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError(isEn ? 'The photo is over 10 MB. Try a smaller one.' : 'La foto pesa más de 10 MB. Prueba con otra.');
    setPhotoError(null);
    resizePetPhoto(file)
      .then(photoUrl => set({ photoUrl }))
      .catch(() => setPhotoError(isEn ? 'We couldn’t read that photo. Try another one.' : 'No pudimos leer esa foto. Prueba con otra.'));
  };

  const months = monthsSince(draft.birthDate);
  const qrHint = isEn ? 'You can show it on the QR code.' : 'Puedes mostrarlo en el código QR.';
  const text = (key: 'microchip' | 'veterinarian' | 'ownerName' | 'emergencyContact' | 'allergies' | 'knownDiseases', label: string, placeholder?: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input type="text" value={draft[key] || ''} onChange={e => set({ [key]: e.target.value })} placeholder={placeholder} className={INPUT} />
    </Field>
  );
  const phone = (key: 'veterinarianPhone' | 'ownerPhone', label: string) => (
    <Field label={label}>
      <input type="tel" value={draft[key] || ''} onChange={e => set({ [key]: e.target.value })} className={INPUT} />
    </Field>
  );

  return (
    <form onSubmit={onSubmit}>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-5 [&>:last-child]:grow">
          <Group title={isEn ? 'Your pet' : 'Tu mascota'}>
            <div className="flex items-center gap-4">
              <img
                src={draft.photoUrl || '/silueta-mascota.webp'}
                alt=""
                className={`h-24 w-24 shrink-0 ${draft.photoUrl ? 'rounded-2xl object-cover shadow-[0_6px_14px_rgba(68,48,20,0.25)]' : 'object-contain'}`}
              />
              <div className="flex min-w-0 flex-col items-start gap-1">
                <label className={`${BTN_LINE} focus-within:outline-2 focus-within:outline-offset-2`}>
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {draft.photoUrl ? (isEn ? 'Change photo' : 'Cambiar foto') : (isEn ? 'Add photo' : 'Poner foto')}
                  <input type="file" accept="image/*" onChange={handlePhoto} className="sr-only" />
                </label>
                {draft.photoUrl && (
                  <button type="button" onClick={() => set({ photoUrl: undefined })} className="min-h-11 text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac] underline underline-offset-4 cursor-pointer">
                    {isEn ? 'Remove photo' : 'Quitar foto'}
                  </button>
                )}
              </div>
            </div>
            {photoError && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{photoError}</p>}

            <Field label={isEn ? 'Name' : 'Nombre'}>
              <input type="text" required value={draft.name ?? ''} onChange={e => set({ name: e.target.value })} className={INPUT} />
            </Field>
            <Segmented<PetType>
              value={draft.type}
              onChange={type => type !== draft.type && set({ type, breedId: '', breedCustom: undefined })}
              label={isEn ? 'Species' : 'Especie'}
              options={[['dog', isEn ? 'Dog' : 'Perro'], ['cat', isEn ? 'Cat' : 'Gato']]}
            />
            <Segmented<Gender>
              value={draft.gender || 'male'}
              onChange={gender => set({ gender })}
              label={isEn ? 'Sex' : 'Sexo'}
              options={[['male', isEn ? 'Male' : 'Macho'], ['female', isEn ? 'Female' : 'Hembra']]}
            />
            <Field label={isEn ? 'Breed' : 'Raza'}>
              <select value={draft.breedId} onChange={e => set({ breedId: e.target.value })} className={INPUT}>
                <option value="">{draft.breedCustom || (isEn ? 'Other or mixed breed' : 'Otra, mestizo o criollo')}</option>
                {POPULAR_BREEDS.filter(b => b.type === draft.type).map(b => (
                  <option key={b.id} value={b.id}>{getLocalizedBreedName(b.id, POPULAR_BREEDS, lang, draft.type)}</option>
                ))}
              </select>
            </Field>
            <Field label={isEn ? 'Birth date' : 'Fecha de nacimiento'} hint={months !== null ? `${isEn ? 'Age' : 'Edad'}: ${formatPetAge(months, isEn)}` : undefined}>
              <input type="date" max={getLocalDateString()} value={draft.birthDate || ''} onChange={e => set({ birthDate: e.target.value })} className={INPUT} />
            </Field>
          </Group>

          <Group title={isEn ? 'Weight and activity' : 'Peso y actividad'}>
            <Field label={isEn ? 'Weight in pounds (lb)' : 'Peso en kilos (kg)'}>
              <input
                type="text"
                inputMode="decimal"
                required
                pattern="[0-9]{1,3}([.,][0-9]{1,2})?"
                title={isEn ? 'A number, e.g. 28.5' : 'Un número, por ejemplo 12,5'}
                value={weightText}
                onChange={e => {
                  setWeightText(e.target.value);
                  const value = parseFloat(e.target.value.replace(',', '.')) || 0;
                  set({ weightKg: isEn ? lbToKg(value) : value });
                }}
                className={INPUT}
              />
            </Field>
            <Field label={isEn ? 'Activity' : 'Actividad'}>
              <select
                value={draft.type === 'cat' && draft.activity !== 'low' ? 'moderate' : draft.activity}
                onChange={e => set({ activity: e.target.value as ActivityLevel })}
                className={INPUT}
              >
                {(draft.type === 'cat'
                  ? [['low', isEn ? 'A little: calm, always at home' : 'Poca: vida tranquila en casa'], ['moderate', isEn ? 'A lot: goes out or plays a lot' : 'Mucha: sale o juega bastante']]
                  : [
                      ['low', isEn ? 'A little: under 1 hour a day' : 'Poca: menos de 1 hora al día'],
                      ['moderate', isEn ? 'Normal: 1 to 3 hours walking' : 'Normal: 1 a 3 horas de paseo'],
                      ['high', isEn ? 'A lot: 1 to 3 hours running' : 'Mucha: 1 a 3 horas corriendo'],
                      ['working', isEn ? 'Working dog: 3 to 6 hours of effort' : 'Trabajo: 3 a 6 horas de esfuerzo']
                    ]
                ).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <label className="flex min-h-11 items-center gap-3 text-base font-bold text-stone-800 dark:text-stone-200 cursor-pointer">
              <input type="checkbox" checked={draft.neutered} onChange={e => set({ neutered: e.target.checked })} className="h-6 w-6 shrink-0 accent-[#1f7a4d]" />
              {isEn ? 'Spayed or neutered' : 'Está esterilizado o castrado'}
            </label>
          </Group>
        </div>

        <div className="flex min-w-0 flex-col gap-5 [&>:last-child]:grow">
          <Group title={isEn ? 'Health' : 'Salud'}>
            {text('allergies', isEn ? 'Allergies' : 'Alergias', isEn ? 'e.g. Chicken' : 'Ej. Pollo')}
            {text('knownDiseases', isEn ? 'Known conditions' : 'Enfermedades')}
            {text('microchip', isEn ? 'Microchip number' : 'Número de microchip')}
            <Field label={isEn ? 'Care notes' : 'Notas de cuidado'} hint={qrHint}>
              <textarea rows={3} value={draft.notes || ''} onChange={e => set({ notes: e.target.value })} placeholder={isEn ? 'Habits or special care' : 'Hábitos o cuidados especiales'} className={`${INPUT} py-3 leading-relaxed`} />
            </Field>
          </Group>

          <Group title={isEn ? 'Owner' : 'Responsable'}>
            {text('ownerName', isEn ? 'Name' : 'Nombre')}
            {phone('ownerPhone', isEn ? 'Phone' : 'Teléfono')}
            {text('emergencyContact', isEn ? 'Backup contact' : 'Otro contacto', isEn ? 'Name and phone' : 'Nombre y teléfono', qrHint)}
          </Group>
        </div>

        <div className="lg:col-span-2">
          <Group title={isEn ? 'Veterinarian' : 'Veterinario'}>
            <div className="grid gap-5 lg:grid-cols-2">
              {text('veterinarian', isEn ? 'Name or clinic' : 'Nombre o clínica')}
              {phone('veterinarianPhone', isEn ? 'Phone' : 'Teléfono')}
            </div>
          </Group>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse sm:justify-start">
        <button type="submit" disabled={isSaving} className={`${BTN} min-h-14! sm:min-w-52`}>{isSaving ? (isEn ? 'Saving…' : 'Guardando…') : (isEn ? 'Save' : 'Guardar')}</button>
        <button type="button" onClick={onCancel} className={`${BTN_LINE} min-h-14!`}>{isEn ? 'Cancel' : 'Cancelar'}</button>
      </div>
    </form>
  );
};

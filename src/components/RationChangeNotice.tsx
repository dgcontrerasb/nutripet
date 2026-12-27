import React, { useEffect, useState } from 'react';
import type { DietType, PetProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { BTN_LINE } from './salud/ui';

/** Las mascotas creadas después de esta fecha nunca vieron las raciones anteriores. Ajustar si se publica más tarde. */
const LAST_OLD_RATION = '2027-02-01';
const noticeKey = (petId: string) => `nutripet_ration_2026_${petId}`;

/** Se da por visto. También al crear una mascota, que ya empieza con la ración nueva. */
export const markRationNoticeSeen = (petId: string) => {
  try {
    localStorage.setItem(noticeKey(petId), '1');
  } catch {
    // Sin almacenamiento, el aviso solo vuelve a salir
  }
};

const wasSeen = (petId: string) => {
  try {
    return localStorage.getItem(noticeKey(petId)) === '1';
  } catch {
    return false;
  }
};

/** Mascotas a las que el ajuste a FEDIAF 2024 les bajó la ración. */
const rationWentDown = ({ type, stage, activity }: PetProfile, diet: DietType) => {
  if (stage === 'puppy_kitten') return false;
  const veryActive = activity === 'high' || activity === 'working';
  if (diet !== 'barf' && (type === 'cat' || (activity === 'working' && stage === 'adult'))) return true;
  return diet !== 'kibble' && veryActive;
};

export const RationChangeNotice: React.FC<{ pet: PetProfile; diet: DietType }> = ({ pet, diet }) => {
  const { isEn } = useLanguage();
  const [closedFor, setClosedFor] = useState<string | null>(null);

  const wentDown = rationWentDown(pet, diet);

  // Si su ración no bajó con la versión nueva, un cambio posterior de actividad o de dieta no debe mostrar el aviso
  useEffect(() => {
    if (!wentDown) markRationNoticeSeen(pet.id);
  }, [pet.id, wentDown]);

  if (closedFor === pet.id || !wentDown || (pet.createdAt ?? '') >= LAST_OLD_RATION || wasSeen(pet.id)) return null;

  return (
    <div role="status" className="rounded-2xl bg-[#fff1d6] dark:bg-[#33270f] px-4 py-3.5 text-sm leading-relaxed text-[#5c3a05] dark:text-[#f6dca6] no-print">
      <p className="font-heading text-base font-extrabold leading-tight">
        {isEn ? `${pet.name}’s amount is now smaller` : `La cantidad de ${pet.name} ahora es menor`}
      </p>
      <p className="mt-1">
        {isEn
          ? 'We adjusted it to the FEDIAF 2024 guide. If you were giving more, lower it little by little over 1 or 2 weeks, not all at once.'
          : 'La ajustamos a la guía FEDIAF 2024. Si le dabas más, bájala poco a poco en 1 o 2 semanas, no de golpe.'}
      </p>
      {pet.type === 'cat' && (
        <p className="mt-1">
          <strong>
            {isEn ? 'If your cat goes 24 hours without eating, call the vet right away.' : 'Si pasa 24 horas sin comer, llama enseguida al veterinario.'}
          </strong>{' '}
          {isEn ? 'In cats it can damage the liver.' : 'En gatos puede dañar el hígado.'}
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          markRationNoticeSeen(pet.id);
          setClosedFor(pet.id);
        }}
        className={`${BTN_LINE} mt-3`}
      >
        {isEn ? 'Got it' : 'Entendido'}
      </button>
    </div>
  );
};

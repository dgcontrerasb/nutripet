import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Phone, QrCode } from 'lucide-react';
import type { PetProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { formatWeight } from '../../utils/units';
import { monthsSince } from '../../utils/petAge';
import { getPublicPetCard, getPublicPetUrl } from '../../services/publicPetService';
import { auth } from '../../lib/firebase';
import { BTN, CARD, LINK, LIST, Segmented } from '../salud/ui';

interface PetIdCard3DProps {
  pet: PetProfile;
  breedName: string;
  age: string;
  isDemo: boolean;
  isExportModalOpen: boolean;
  onOpenExportModal: () => void;
  onStartEdit: () => void;
}

const toTel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
const SIDE = `${CARD} col-start-1 row-start-1 flex h-full min-w-0 flex-col p-4 sm:p-6 [backface-visibility:hidden]`;

export const PetIdCard3D: React.FC<PetIdCard3DProps> = ({ pet, breedName, age, isDemo, isExportModalOpen, onOpenExportModal, onStartEdit }) => {
  const { lang, isEn } = useLanguage();
  const [side, setSide] = useState<'id' | 'sos'>('id');
  const [brokenPhoto, setBrokenPhoto] = useState<string | null>(null);
  const [qrThumbUrl, setQrThumbUrl] = useState<string | null>(null);
  const flipped = side === 'sos';
  const notRecorded = isEn ? 'Not recorded' : 'Sin registrar';
  const allergies = pet.allergies?.trim();

  useEffect(() => setSide('id'), [pet.id]);

  // Miniatura del mismo QR público (una lectura para saber si está activo).
  // Solo se muestra si la persona dejó activa la ficha pública; se revisa de nuevo al cerrar la ventana del QR.
  useEffect(() => {
    let isMounted = true;
    setQrThumbUrl(null);
    if (isDemo || isExportModalOpen || !auth.currentUser) return;
    const publicId = pet.publicId || pet.id;

    getPublicPetCard(publicId)
      .then(card => (card?.active
        ? QRCode.toDataURL(getPublicPetUrl(publicId), { width: 160, margin: 1, color: { dark: '#143826', light: '#ffffff' } })
        : null))
      .then(url => { if (isMounted) setQrThumbUrl(url); })
      .catch(() => { if (isMounted) setQrThumbUrl(null); });

    return () => { isMounted = false; };
  }, [pet.id, pet.publicId, isDemo, isExportModalOpen]);

  const birth = pet.birthDate && monthsSince(pet.birthDate) !== null
    ? new Date(`${pet.birthDate.slice(0, 10)}T12:00:00`).toLocaleDateString(isEn ? 'en-US' : 'es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : null;

  const facts: Array<[string, string]> = [
    [isEn ? 'Age' : 'Edad', age],
    [isEn ? 'Born' : 'Nació', birth || notRecorded],
    [isEn ? 'Weight' : 'Peso', formatWeight(pet.weightKg, lang)],
    [isEn ? 'Spayed or neutered' : pet.gender === 'female' ? 'Esterilizada' : 'Esterilizado', pet.neutered ? (isEn ? 'Yes' : 'Sí') : 'No'],
    ['Microchip', pet.microchip?.trim() || notRecorded]
  ];

  const contacts: Array<[string, string | undefined, string | undefined]> = [
    [isEn ? 'Owner' : 'Responsable', pet.ownerName?.trim(), pet.ownerPhone?.trim()],
    [isEn ? 'Veterinarian' : 'Veterinario', pet.veterinarian?.trim(), pet.veterinarianPhone?.trim()]
  ];

  const qrButton = (
    <button type="button" onClick={onOpenExportModal} className={`${BTN} min-h-14! w-full`}>
      <QrCode className="h-5 w-5 shrink-0" aria-hidden="true" />
      {isEn ? 'QR code and printing' : 'Código QR e imprimir'}
    </button>
  );

  return (
    <div id="pet-card-3d-flipper" className="mx-auto w-full max-w-md min-w-0 lg:max-w-none">
      <Segmented
        value={side}
        onChange={setSide}
        label={isEn ? 'Card side' : 'Lado del carnet'}
        options={[['id', isEn ? 'ID card' : 'Carnet'], ['sos', isEn ? 'Emergency' : 'Emergencia']]}
      />

      <div className="mt-4 overflow-x-clip [perspective:1200px]">
        <div className={`grid grid-cols-1 transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
          {/* Carnet */}
          <div className={SIDE} inert={flipped}>
            <div className="flex items-center gap-4">
              <img
                src={pet.photoUrl && pet.photoUrl !== brokenPhoto ? pet.photoUrl : '/silueta-mascota.webp'}
                onError={() => pet.photoUrl && setBrokenPhoto(pet.photoUrl)}
                alt=""
                className={`h-28 w-28 shrink-0 sm:h-32 sm:w-32 ${pet.photoUrl && pet.photoUrl !== brokenPhoto ? 'rounded-3xl object-cover shadow-[0_8px_18px_rgba(68,48,20,0.28)]' : 'object-contain'}`}
              />
              <div className="min-w-0">
                <h2 className="font-heading text-3xl font-extrabold leading-tight text-stone-900 dark:text-stone-100 break-words">{pet.name}</h2>
                <p className="mt-1 text-base leading-snug text-stone-700 dark:text-stone-300 break-words">{breedName}</p>
                <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
                  {pet.type === 'dog'
                    ? (isEn ? 'Dog' : pet.gender === 'female' ? 'Perra' : 'Perro')
                    : (isEn ? 'Cat' : pet.gender === 'female' ? 'Gata' : 'Gato')}
                  {isEn && ` · ${pet.gender === 'female' ? 'Female' : 'Male'}`}
                </p>
              </div>
            </div>
            <dl className={`mt-4 mb-4 ${LIST}`}>
              {facts.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                  <dt className="shrink-0 text-sm text-stone-600 dark:text-stone-400">{label}</dt>
                  <dd className="min-w-0 text-right text-base font-bold text-stone-900 dark:text-stone-100 break-words">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto">{qrButton}</div>
          </div>

          {/* Emergencia */}
          <div className={`${SIDE} [transform:rotateY(180deg)]`} inert={!flipped}>
            <div className={`rounded-2xl px-4 py-3 ${allergies ? 'bg-[#c0281f] text-white' : 'border border-stone-300 dark:border-stone-600 text-stone-900 dark:text-stone-100'}`}>
              <p className="text-sm font-bold">{isEn ? 'Allergies' : 'Alergias'}</p>
              <p className="text-base font-bold leading-snug break-words">{allergies || notRecorded}</p>
            </div>
            <div className={`mt-2 mb-4 ${LIST}`}>
              {contacts.map(([label, name, phone]) => (
                <div key={label} className="py-3">
                  <p className="text-sm text-stone-600 dark:text-stone-400">{label}</p>
                  <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{name || notRecorded}</p>
                  {phone ? (
                    <a href={toTel(phone)} className="mt-2 flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#1f7a4d] dark:border-[#7fd3a6] px-3 text-base font-bold text-[#1f7a4d] dark:text-[#7fd3a6]">
                      <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{isEn ? 'Call' : 'Llamar'} {phone}</span>
                    </a>
                  ) : (
                    <button type="button" onClick={onStartEdit} className={LINK}>{isEn ? 'Add phone' : 'Agregar teléfono'}</button>
                  )}
                </div>
              ))}
              {pet.emergencyContact?.trim() && (
                <div className="py-3">
                  <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Backup contact' : 'Otro contacto'}</p>
                  <p className="text-base font-bold text-stone-900 dark:text-stone-100 break-words">{pet.emergencyContact}</p>
                </div>
              )}
            </div>
            <div className="mt-auto">
              {qrThumbUrl ? (
                <button type="button" onClick={onOpenExportModal} className="flex w-full items-center gap-4 text-left cursor-pointer">
                  <img src={qrThumbUrl} alt={isEn ? 'QR code' : 'Código QR'} className="h-20 w-20 shrink-0 rounded-xl" />
                  <span className="min-w-0">
                    <span className="block text-base font-bold text-stone-900 dark:text-stone-100">{isEn ? 'The QR code is public' : 'El código QR está público'}</span>
                    <span className="block text-sm leading-snug text-stone-600 dark:text-stone-400">{isEn ? 'Whoever scans it sees the card. Tap to print it or make it private.' : 'Quien lo escanee ve la ficha. Toca para imprimirlo o hacerlo privado.'}</span>
                  </span>
                </button>
              ) : qrButton}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

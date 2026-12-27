import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Phone } from 'lucide-react';
import { FoodPicture } from './FoodPicture';
import { WhatsAppIcon } from './salud/BrandIcons';
import { BTN, BTN_LINE, CARD, H2, LIST } from './salud/ui';
import { NutriPetLogo } from './NutriPetLogo';
import { PublicPetEmergencyCard } from '../types';
import { getPreferredLanguage, Language } from '../context/LanguageContext';
import { formatWeight } from '../utils/units';
import { formatPetAge } from '../utils/petAge';

export const PublicPetProfile: React.FC = () => {
  const { publicToken } = useParams<{ publicToken?: string }>();
  const [lang, setLang] = useState<Language>(() => getPreferredLanguage());
  const isEn = lang === 'en';
  const [card, setCard] = useState<PublicPetEmergencyCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<'missing' | 'inactive' | 'not_found' | null>(null);

  useEffect(() => {
    const fetchPublicCard = async () => {
      if (!publicToken) {
        console.warn('⚠️ [QR Público] Token no especificado en URL.');
        setErrorCode('missing');
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'publicPets', publicToken);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data() as PublicPetEmergencyCard;
          if (data.active) {
            setCard(data);
            setLoading(false);
            return;
          } else {
            console.warn('⚠️ [QR Público] Carnet inactivo.');
            setErrorCode('inactive');
            setLoading(false);
            return;
          }
        } else {
          console.warn('⚠️ [QR Público] Documento no existe.');
          setErrorCode('not_found');
        }
      } catch (err: any) {
        console.error('❌ [QR Público] Error de lectura:', err?.message || err);
        setErrorCode('not_found');
      }

      setLoading(false);
    };

    fetchPublicCard();
  }, [publicToken]);

  const shell = (children: React.ReactNode) => (
    <div className="relief min-h-dvh bg-[#f4efe6] dark:bg-[#1c241f] px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-stone-900 dark:text-stone-100">
      <div className="mx-auto w-full max-w-md">
        <div className="flex items-center justify-between">
          <Link to={isEn ? '/en/home' : '/'} aria-label="NutriPet"><NutriPetLogo size="sm" /></Link>
          <button type="button" onClick={() => setLang(isEn ? 'es' : 'en')} className={BTN_LINE}>{isEn ? 'Español' : 'English'}</button>
        </div>
        {children}
      </div>
    </div>
  );

  if (loading) {
    return shell(<p role="status" className="mt-24 text-center text-lg font-bold">{isEn ? 'Opening the card…' : 'Abriendo la ficha…'}</p>);
  }

  if (errorCode || !card) {
    return shell(
      <div className="mt-12 text-center">
        <FoodPicture foodId="carnet" className="mx-auto h-32 w-32" />
        <h1 className="mt-4 font-heading text-2xl font-extrabold leading-tight">{isEn ? 'This card is not available' : 'Esta ficha no está disponible'}</h1>
        <p className="mt-2 text-base text-stone-700 dark:text-stone-300">
          {isEn ? 'The owner has it as private, or the code is wrong.' : 'Su dueño la tiene privada, o el código no es correcto.'}
        </p>
        <p className="mt-5 text-base text-stone-700 dark:text-stone-300">
          {isEn ? 'Is it your pet? Open its card in NutriPet, tap “QR code and printing” and choose “Public”.' : '¿Es tu mascota? Abre su ficha en NutriPet, toca “Código QR e imprimir” y elige “Público”.'}
        </p>
        <Link to={isEn ? '/en/home' : '/'} className={`${BTN} mt-6 w-full`}>{isEn ? 'Go to NutriPet' : 'Ir a NutriPet'}</Link>
      </div>
    );
  }

  const phone = card.shareOwnerContact ? card.ownerPhone?.trim() : '';
  const digits = (phone || '').replace(/\D/g, '');
  const tel = (value: string) => `tel:${value.replace(/[^\d+]/g, '')}`;
  const age = card.ageMonths
    ? formatPetAge(card.ageMonths, isEn)
    : card.stage === 'puppy_kitten'
      ? (card.type === 'cat' ? (isEn ? 'Kitten' : 'Gatito') : (isEn ? 'Puppy' : 'Cachorro'))
      : card.stage === 'senior' ? 'Senior' : (isEn ? 'Adult' : 'Adulto');
  const facts: Array<[string, string]> = [
    [isEn ? 'Age' : 'Edad', age],
    ...(card.gender ? [[isEn ? 'Sex' : 'Sexo', card.gender === 'male' ? (isEn ? 'Male' : 'Macho') : (isEn ? 'Female' : 'Hembra')] as [string, string]] : []),
    [isEn ? 'Weight' : 'Peso', formatWeight(card.weightKg, lang)],
    [isEn ? 'Neutered' : 'Esterilización', card.neutered ? (isEn ? 'Yes' : 'Sí') : 'No'],
    ...(card.microchip ? [['Microchip', card.microchip] as [string, string]] : [])
  ];
  const health = card.shareHealthEmergencyInfo
    ? ([[isEn ? 'Allergies' : 'Alergias', card.allergies], [isEn ? 'Conditions' : 'Enfermedades', card.knownDiseases]] as Array<[string, string | undefined]>).filter(([, value]) => value)
    : [];
  const backup = card.shareBackupContact ? card.backupContact?.trim() : '';
  // "Otro contacto" es texto libre: se busca el teléfono para poder llamar
  const backupPhone = backup?.match(/\+?\d[\d\s().-]{5,}\d/)?.[0];
  const notes = card.shareCareNotes ? card.careNotes?.trim() : '';
  const hello = isEn
    ? `Hi, I found ${card.name}. I scanned the NutriPet code on the collar. Where can we meet?`
    : `Hola, encontré a ${card.name}. Escaneé el código NutriPet de su collar. ¿Dónde nos vemos?`;

  return shell(
    <main className="mt-5">
      <div className="flex items-center gap-4">
        {card.photoUrl
          ? <img src={card.photoUrl} alt="" className="h-32 w-32 shrink-0 rounded-3xl object-cover shadow-[0_8px_18px_rgba(68,48,20,0.28)]" />
          : <FoodPicture foodId={card.type === 'cat' ? 'gato' : 'perro'} className="h-32 w-32 shrink-0" />}
        <div className="min-w-0">
          <p className="text-base text-stone-700 dark:text-stone-300">{isEn ? 'Hi, I’m' : 'Hola, soy'}</p>
          <h1 className="font-heading text-4xl font-extrabold leading-none break-words">{card.name}</h1>
          <p className="mt-1.5 text-base leading-snug text-stone-700 dark:text-stone-300 break-words">{card.breedName}</p>
        </div>
      </div>

      {health.length > 0 && (
        <div className="mt-5 rounded-2xl bg-[#c0281f] px-4 py-3 text-white">
          {health.map(([label, value]) => (
            <p key={label} className="text-base leading-snug break-words"><strong>{label}:</strong> {value}</p>
          ))}
          <p className="mt-1 text-sm">{isEn ? 'Please do not feed without asking the owner.' : 'No le des comida sin preguntarle al dueño.'}</p>
        </div>
      )}

      {phone ? (
        <div className="mt-5 space-y-2.5">
          <h2 className={H2}>{isEn ? 'Did you find me? Tell my family' : '¿Me encontraste? Avisa a mi familia'}</h2>
          <a href={tel(phone)} className={`${BTN} min-h-14! w-full text-lg!`}>
            <Phone className="h-5 w-5 shrink-0" />
            <span className="min-w-0 break-words">{isEn ? 'Call' : 'Llamar'} {phone}</span>
          </a>
          <a href={`https://wa.me/${digits}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer" className={`${BTN_LINE} min-h-14! w-full rounded-2xl! text-base!`}>
            <WhatsAppIcon className="h-6 w-6 shrink-0 text-[#1fa855]" />
            {isEn ? 'Message on WhatsApp' : 'Escribir por WhatsApp'}
          </a>
          {card.ownerName && <p className="text-center text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Owner' : 'Responsable'}: {card.ownerName}</p>}
        </div>
      ) : (
        <p className="mt-5 text-base leading-snug">
          {isEn ? 'The owner keeps the phone private. If you found this pet, take it to a nearby vet: they can help find the family.' : 'Su dueño tiene el teléfono en privado. Si la encontraste, llévala a una veterinaria cercana: pueden ayudar a ubicar a su familia.'}
        </p>
      )}

      {backup && (
        <div className={`mt-4 flex items-center gap-3 px-4 py-3 ${CARD}`}>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Another contact' : 'Otro contacto'}</p>
            <p className="text-base font-bold leading-snug break-words">{backup}</p>
          </div>
          {backupPhone && <a href={tel(backupPhone)} className={BTN_LINE}><Phone className="h-4 w-4" />{isEn ? 'Call' : 'Llamar'}</a>}
        </div>
      )}

      {notes && (
        <div className="mt-6">
          <h2 className={H2}>{isEn ? 'How to care for me' : 'Cómo cuidarme'}</h2>
          <p className="mt-1 whitespace-pre-line text-base leading-snug break-words">{notes}</p>
        </div>
      )}

      <dl className={`mt-6 px-4 ${CARD} ${LIST}`}>
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-sm text-stone-600 dark:text-stone-400">{label}</dt>
            <dd className="min-w-0 text-right text-base font-bold break-words">{value}</dd>
          </div>
        ))}
      </dl>

      {card.shareVetContact && (card.veterinarian || card.veterinarianPhone) && (
        <div className={`mt-4 flex items-center gap-3 px-4 py-3 ${CARD}`}>
          <FoodPicture foodId="estetoscopio" className="h-14 w-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Veterinarian' : 'Veterinario'}</p>
            {card.veterinarian && <p className="text-base font-bold leading-snug break-words">{card.veterinarian}</p>}
          </div>
          {card.veterinarianPhone && <a href={tel(card.veterinarianPhone)} className={BTN_LINE}><Phone className="h-4 w-4" />{isEn ? 'Call' : 'Llamar'}</a>}
        </div>
      )}
    </main>
  );
};

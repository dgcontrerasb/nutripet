import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PetProfile, CalculationResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { formatWeight } from '../utils/units';
import { formatPetAge } from '../utils/petAge';
import { getPublicPetUrl } from '../services/publicPetService';
import { FoodPicture } from './FoodPicture';
import { WhatsAppIcon } from './salud/BrandIcons';
import { BTN, BTN_LINE, CARD, Dialog } from './salud/ui';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: PetProfile;
  result: CalculationResult;
  breedName?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  profile,
  breedName,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const { lang, isEn } = useLanguage();

  if (!isOpen) return null;

  // Solo lo que está registrado: sin líneas de "no registrado"
  const isDog = profile.type === 'dog';
  const species = isEn ? (isDog ? 'Dog' : 'Cat') : (isDog ? 'Perro' : 'Gato');
  const breed = breedName || profile.breedCustom;
  const contact = [profile.ownerName, profile.ownerPhone].map(v => v?.trim()).filter(Boolean).join(', ');
  const message = [
    `🐾 *${profile.name}*`,
    [species, breed].filter(Boolean).join(' · '),
    profile.ageMonths ? `${isEn ? 'Age' : 'Edad'}: ${formatPetAge(profile.ageMonths, isEn)}` : '',
    `${isEn ? 'Weight' : 'Peso'}: ${formatWeight(profile.weightKg, lang)}`,
    profile.neutered ? (isEn ? 'Spayed or neutered' : 'Esterilización: sí') : '',
    contact ? `${isEn ? 'Owner' : 'Responsable'}: ${contact}` : '',
    '',
    `${isEn ? 'Pet profile' : 'Su ficha'}: ${getPublicPetUrl(profile.publicId || profile.id)}`
  ].filter((line, i) => line || i === 6).join('\n');

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = message;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  return (
    <Dialog
      title={isEn ? `Share ${profile.name}’s details` : `Compartir los datos de ${profile.name}`}
      onClose={onClose}
      isEn={isEn}
      footer={
        <>
          <button type="button" onClick={handleWhatsAppShare} className={`${BTN} w-full min-h-14!`}>
            <WhatsAppIcon className="h-6 w-6 shrink-0" />
            {isEn ? 'Send on WhatsApp' : 'Enviar por WhatsApp'}
          </button>
          <button type="button" onClick={handleCopy} className={`${BTN_LINE} w-full min-h-12!`}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span aria-live="polite">{copied ? (isEn ? 'Copied' : 'Copiado') : (isEn ? 'Copy the text' : 'Copiar el texto')}</span>
          </button>
        </>
      }
    >
      <div className="relief flex items-center gap-4">
        <FoodPicture foodId="carnet" className="h-20 w-20 shrink-0" />
        <p className="text-base leading-snug text-stone-700 dark:text-stone-300">
          {isEn ? 'For the vet, a sitter or your family. This is what they will get:' : 'Para el veterinario, quien lo cuide o tu familia. Esto es lo que recibirán:'}
        </p>
      </div>
      <p className={`${CARD} whitespace-pre-line p-4 text-base leading-relaxed text-stone-900 dark:text-stone-100 [overflow-wrap:anywhere]`}>{message.replace(/\*/g, '')}</p>
      <p className="text-sm leading-snug text-stone-600 dark:text-stone-400">
        {isEn ? 'The link only opens if the QR code is set to Public in Pet ID and QR.' : 'El enlace solo se abre si el código QR está en Público, en Ficha y QR.'}
      </p>
    </Dialog>
  );
};

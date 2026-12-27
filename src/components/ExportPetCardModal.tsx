import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { formatWeight } from '../utils/units';
import { auth } from '../lib/firebase';
import { Download, Loader2, Lock, Phone } from 'lucide-react';
import { FoodPicture } from './FoodPicture';
import { WhatsAppIcon } from './salud/BrandIcons';
import { BTN, BTN_LINE, Dialog, H2, LIST, Segmented } from './salud/ui';
import { POPULAR_BREEDS } from '../data';
import { downloadElementAsPdf } from '../utils/pdfExport';
import { 
  ensurePublicPetCard, 
  getPublicPetCard,
  getPublicPetUrl
} from '../services/publicPetService';

import { ProFeatureLock } from './ProFeatureLock';
import { formatPetAge } from '../utils/petAge';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onOpenSubscriptionModal?: () => void;
}

/** Lo que el tutor deja ver al escanear el QR. */
const DEFAULT_SHARE = { health: true, owner: true, vet: true, microchip: true, backup: false, notes: false };
type Share = typeof DEFAULT_SHARE;

export const ExportPetCardModal: React.FC<Props> = ({ isOpen, onClose, onOpenSubscriptionModal }) => {
  const { activePet, reminders, setPetPublicId, isProOrTrial } = usePets();
  const { lang, isEn } = useLanguage();
  const handleOpenSub = onOpenSubscriptionModal || (() => {});
  const [isExporting, setIsExporting] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);

  // Estados para la gestión del Pasaporte QR Público
  const [qrActive, setQrActive] = useState<boolean>(false);
  const [share, setShare] = useState<Share>(DEFAULT_SHARE);
  // Lo último guardado: sirve para saber si hay cambios sin guardar
  const [savedShare, setSavedShare] = useState<Share>(DEFAULT_SHARE);

  const [isLoadingQr, setIsLoadingQr] = useState<boolean>(false);
  const [isSavingQr, setIsSavingQr] = useState<boolean>(false);
  const [qrStatusMsg, setQrStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Estado del QR Data URL generado 100% en local en el navegador
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState<boolean>(false);

  // Cargar estado del QR existente de forma 100% segura (solo lectura getDoc, nunca escrituras)
  useEffect(() => {
    if (!isOpen || !activePet) return;

    const loadQrState = async () => {
      setIsLoadingQr(true);
      setQrStatusMsg(null);
      try {
        const publicId = activePet.publicId || activePet.id;
        const data = await getPublicPetCard(publicId);
        if (data) {
          setQrActive(Boolean(data.active));
          const loaded: Share = {
            health: data.shareHealthEmergencyInfo ?? true,
            owner: data.shareOwnerContact ?? true,
            vet: data.shareVetContact ?? true,
            microchip: data.hideMicrochip !== true,
            backup: data.shareBackupContact === true,
            notes: data.shareCareNotes === true
          };
          setShare(loaded);
          setSavedShare(loaded);
        } else {
          setQrActive(false);
          setShare(DEFAULT_SHARE);
          setSavedShare(DEFAULT_SHARE);
        }
      } catch (e: any) {
        console.warn('⚠️ [ExportPetCardModal] No se pudo recuperar el estado QR previo:', e?.message || e);
        setQrActive(false);
      } finally {
        setIsLoadingQr(false);
      }
    };

    loadQrState();
  }, [isOpen, activePet?.id, activePet?.publicId]);

  const publicId = activePet ? (activePet.publicId || activePet.id) : '';
  const breed = activePet ? POPULAR_BREEDS.find(b => b.id === activePet.breedId) : null;
  const breedName = activePet ? (breed ? breed.name : activePet.breedCustom || (isEn ? 'Mixed / Unique' : 'Mestizo / Único')) : '';
  const photoSrc = activePet ? (activePet.photoUrl || activePet.photoURL) : null;

  useEffect(() => {
    setPhotoError(false);
  }, [activePet?.id, photoSrc]);

  // URL del QR estable y única basada en publicId (100% local, cero escrituras a Firestore)
  const qrUrl = (qrActive && publicId)
    ? getPublicPetUrl(publicId)
    : null;

  // Generación local del código QR como Data URL (PNG base64 puro, sin llamadas a servidores externos)
  useEffect(() => {
    let isMounted = true;

    if (!qrUrl) {
      setQrDataUrl(null);
      setIsGeneratingQr(false);
      return;
    }

    setIsGeneratingQr(true);

    QRCode.toDataURL(qrUrl, {
      width: 600,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
      .then((dataUrl) => {
        if (isMounted) {
          setQrDataUrl(dataUrl);
          setIsGeneratingQr(false);
        }
      })
      .catch((err) => {
        console.error('❌ [QR] Error generando QR local:', err);
        if (isMounted) {
          setQrDataUrl(null);
          setIsGeneratingQr(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [qrUrl]);

  if (!isOpen || !activePet) return null;

  // Guardar o alternar estado del carnet público en publicPets/{publicId} usando la función centralizada única
  const handleSavePublicQr = async (forceActiveState?: boolean) => {
    if (!isProOrTrial) {
      if (handleOpenSub) handleOpenSub();
      return;
    }

    if (!auth.currentUser?.uid) {
      setQrStatusMsg({
        type: 'error',
        text: isEn
          ? 'You must be signed in to manage the public QR passport.'
          : 'Debes haber iniciado sesión para administrar el carnet QR público.'
      });
      return;
    }

    setIsSavingQr(true);
    setQrStatusMsg(null);

    const newActiveState = forceActiveState !== undefined ? forceActiveState : qrActive;

    try {
      const savedPublicId = await ensurePublicPetCard(activePet, {
        active: newActiveState,
        shareHealth: share.health,
        shareOwner: share.owner,
        shareVet: share.vet,
        shareMicrochip: share.microchip,
        shareBackup: share.backup,
        shareNotes: share.notes
      }, auth.currentUser);

      if (savedPublicId) {
        if (activePet.publicId !== savedPublicId) {
          activePet.publicId = savedPublicId;
          await setPetPublicId(activePet.id, savedPublicId);
        }
        setQrActive(newActiveState);
        setSavedShare(share);
        setQrStatusMsg({
          type: 'success',
          text: newActiveState
            ? (isEn
                ? 'Saved. The QR code is public.'
                : 'Guardado. El código QR está público.')
            : (isEn
                ? 'The QR code is private. Nobody can see the card.'
                : 'El código QR está privado. Nadie puede ver la ficha.')
        });
      } else {
        setQrStatusMsg({
          type: 'error',
          text: isEn
            ? 'Could not update the public card. Please check your pet’s details.'
            : 'No se pudo actualizar el carnet público. Revisa los datos de la mascota.'
        });
      }
    } catch (error: any) {
      console.error('❌ [QR] Error Firestore completo:', {
        code: error?.code,
        message: error?.message,
        publicId,
        uid: auth.currentUser?.uid,
        petId: activePet?.id,
        petPublicId: activePet?.publicId
      });
      const code = error?.code || '';
      if (code === 'permission-denied') {
        setQrStatusMsg({
          type: 'error',
          text: isEn
            ? 'You do not have permission to edit this card or the format does not meet security rules.'
            : 'No tienes permisos para modificar este carnet o el formato no cumple con las reglas de seguridad.'
        });
      } else {
        setQrStatusMsg({
          type: 'error',
          text: isEn
            ? `Database connection error: ${error?.message || error}`
            : `Error al conectar con la base de datos: ${error?.message || error}`
        });
      }
    } finally {
      setIsSavingQr(false);
    }
  };

  const calculateAge = () => {
    if (activePet.birthDate) {
      const birth = new Date(activePet.birthDate);
      const now = new Date();
      let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
      if (now.getDate() < birth.getDate()) months--;
      if (months <= 0) return isEn ? 'Under 1 month' : 'Menos de 1 mes';
      const years = Math.floor(months / 12);
      const remMonths = months % 12;
      if (isEn) {
        if (years === 0) return `${remMonths} ${remMonths === 1 ? 'month' : 'months'}`;
        if (remMonths === 0) return `${years} ${years === 1 ? 'year' : 'years'}`;
        return `${years} ${years === 1 ? 'year' : 'years'} & ${remMonths} ${remMonths === 1 ? 'month' : 'months'}`;
      }
      if (years === 0) return `${remMonths} meses`;
      if (remMonths === 0) return `${years} ${years === 1 ? 'año' : 'años'}`;
      return `${years} ${years === 1 ? 'año' : 'años'} y ${remMonths} meses`;
    }
    return formatPetAge(activePet.ageMonths, isEn);
  };

  const formattedWeight = formatWeight(activePet.weightKg, lang);

  const handleShareWhatsApp = () => {
    const qrLink = qrActive ? getPublicPetUrl(publicId) : null;
    const lines = isEn
      ? [
          `🐾 *PET HEALTH ID & VETERINARY CARD - ${activePet.name.toUpperCase()}* 🐾`,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          `• *Species:* ${activePet.type === 'dog' ? '🐶 Canine' : '🐱 Feline'}`,
          `• *Breed:* ${breedName}`,
          `• *Age:* ${calculateAge()}`,
          `• *Current Weight:* ${formattedWeight}`,
          `• *Spayed / Neutered:* ${activePet.neutered ? 'Yes' : 'No'}`,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          `👤 *OWNER & CONTACT:*`,
          `• *Owner:* ${activePet.ownerName || 'Not recorded'}`,
          activePet.ownerPhone ? `• *Phone:* ${activePet.ownerPhone}` : null,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          qrLink ? `🛡️ *Digital QR Passport:* ${qrLink}` : null,
          `✨ _Generated with NutriPet (https://nutripet-v2.vercel.app/en)_`
        ].filter(Boolean).join('\n')
      : [
          `🐾 *FICHA TÉCNICA Y CARNET VETERINARIO - ${activePet.name.toUpperCase()}* 🐾`,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          `• *Especie:* ${activePet.type === 'dog' ? '🐶 Canino' : '🐱 Felino'}`,
          `• *Raza:* ${breedName}`,
          `• *Edad:* ${calculateAge()}`,
          `• *Peso Actual:* ${formattedWeight}`,
          `• *Esterilizado:* ${activePet.neutered ? 'Sí' : 'No'}`,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          `👤 *TUTOR Y CONTACTO:*`,
          `• *Tutor:* ${activePet.ownerName || 'No registrado'}`,
          activePet.ownerPhone ? `• *Teléfono:* ${activePet.ownerPhone}` : null,
          `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
          qrLink ? `🛡️ *Pasaporte Digital QR:* ${qrLink}` : null,
          `✨ _Generado con NutriPet (https://nutripet-v2.vercel.app)_`
        ].filter(Boolean).join('\n');

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(lines)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Descarga limpia y segura a PDF
  const handleDownloadPdf = async () => {
    if (!isProOrTrial) {
      if (handleOpenSub) handleOpenSub();
      return;
    }

    if (!activePet) return;
    setIsExporting(true);
    setPdfError(null);

    const safeName = activePet.name ? activePet.name.replace(/\s+/g, '_') : (isEn ? 'Pet' : 'Mascota');
    const filename = isEn ? `Pet_ID_${safeName}_NutriPet.pdf` : `Carnet_${safeName}_NutriPet.pdf`;

    try {
      await downloadElementAsPdf('printable-pet-card', filename);
    } catch (err: any) {
      const errorMsg = err?.message || (isEn ? 'Error exporting pet card to PDF.' : 'Error al exportar el carnet a PDF.');
      console.error('❌ [PDF] Error de exportación capturado en modal:', err);
      setPdfError(errorMsg);
    } finally {
      setIsExporting(false);
    }
  };

  const day = (iso: string) => {
    const date = new Date(`${iso.slice(0, 10)}T12:00:00`);
    return isNaN(date.getTime()) ? iso : date.toLocaleDateString(isEn ? 'en-US' : 'es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const care: Array<[string, string, typeof reminders]> = [
    ['vacuna', isEn ? 'Vaccines' : 'Vacunas', reminders.filter(r => r.type === 'vaccine')],
    ['pipeta', isEn ? 'Deworming' : 'Desparasitación', reminders.filter(r => r.type === 'deworming')]
  ];
  const isCat = activePet.type === 'cat';
  const facts: Array<[string, string]> = [
    [isEn ? 'Age' : 'Edad', calculateAge()],
    [isEn ? 'Weight' : 'Peso', formattedWeight],
    [isEn ? 'Sex' : 'Sexo', activePet.gender === 'male' ? (isEn ? 'Male' : 'Macho') : activePet.gender === 'female' ? (isEn ? 'Female' : 'Hembra') : '—'],
    [isEn ? 'Neutered' : 'Esterilización', activePet.neutered ? (isEn ? 'Yes' : 'Sí') : 'No'],
    ['Microchip', activePet.microchip?.trim() || '—']
  ];
  const contacts: Array<[string, string | undefined, string | undefined]> = [
    [isEn ? 'Owner' : 'Responsable', activePet.ownerName, activePet.ownerPhone],
    [isEn ? 'Veterinarian' : 'Veterinario', activePet.veterinarian, activePet.veterinarianPhone]
  ];
  const health: Array<[string, string]> = [
    [isEn ? 'Allergies' : 'Alergias', activePet.allergies?.trim() || ''],
    [isEn ? 'Conditions' : 'Enfermedades', activePet.knownDiseases?.trim() || ''],
    [isEn ? 'Care notes' : 'Cuidados', activePet.notes?.trim() || '']
  ].filter((row): row is [string, string] => Boolean(row[1]));

  // Debajo de cada opción se lee exactamente lo que verá quien escanee
  const join = (...parts: Array<string | undefined>) => parts.map(part => part?.trim()).filter(Boolean).join(' · ');
  const options: Array<[keyof Share, string, string]> = [
    ['health', isEn ? 'Allergies and conditions' : 'Alergias y enfermedades', join(activePet.allergies, activePet.knownDiseases)],
    ['owner', isEn ? 'Your phone' : 'Tu teléfono', join(activePet.ownerName, activePet.ownerPhone)],
    ['backup', isEn ? 'Another contact' : 'Otro contacto', join(activePet.emergencyContact)],
    ['vet', isEn ? 'Your vet' : 'Tu veterinario', join(activePet.veterinarian, activePet.veterinarianPhone)],
    ['notes', isEn ? 'Care notes' : 'Notas de cuidado', join(activePet.notes)],
    ['microchip', 'Microchip', join(activePet.microchip)]
  ];
  const isBusy = isSavingQr || isLoadingQr;
  const hasChanges = options.some(([key]) => share[key] !== savedShare[key]);

  return (
    <Dialog
      wide
      title={isEn ? `${activePet.name}’s QR code` : `Código QR de ${activePet.name}`}
      onClose={onClose}
      isEn={isEn}
      footer={
        <>
          {pdfError && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{pdfError}</p>}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleDownloadPdf} disabled={isExporting} className={`${BTN} px-3!`}>
              {isExporting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Download className="h-5 w-5 shrink-0" />}
              {isExporting ? (isEn ? 'Preparing…' : 'Preparando…') : (isEn ? 'Download PDF' : 'Descargar PDF')}
            </button>
            <button type="button" onClick={handleShareWhatsApp} className={`${BTN_LINE} min-h-12! rounded-2xl! text-base!`}>
              <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#1fa855]" />
              WhatsApp
            </button>
          </div>
        </>
      }
    >
      {!isProOrTrial && (
        <ProFeatureLock
          compact
          featureName={isEn ? 'the QR code and the PDF card' : 'el código QR y el carnet en PDF'}
          description={isEn ? 'If your pet gets lost, whoever scans the tag can call you right away.' : 'Si tu mascota se pierde, quien escanee la placa puede llamarte enseguida.'}
          benefits={isEn ? ['Card in PDF to print', 'QR code for the collar tag'] : ['Carnet en PDF para imprimir', 'Código QR para la placa del collar']}
          onOpenSubscriptionModal={handleOpenSub}
        />
      )}

      <div className="relief grid gap-x-10 gap-y-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <section className="min-w-0 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl border border-[#d8cdb9] bg-[#ffffff] p-1.5 shadow-[0_8px_18px_rgba(68,48,20,0.16)]">
              {qrUrl && qrDataUrl ? (
                <img src={qrDataUrl} alt={isEn ? 'QR code' : 'Código QR'} className="h-full w-full" />
              ) : isLoadingQr || isGeneratingQr ? (
                <Loader2 className="h-7 w-7 animate-spin text-[#746d67]" />
              ) : (
                <Lock className="h-10 w-10 text-[#746d67]" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className={H2}>{qrActive ? (isEn ? 'It is public' : 'Está público') : (isEn ? 'It is private' : 'Está privado')}</h3>
              <p className="mt-1 text-sm leading-snug text-stone-700 dark:text-stone-300">
                {qrActive
                  ? (isEn ? 'Whoever scans it can help your pet get home.' : 'Quien lo escanee puede ayudar a que vuelva a casa.')
                  : (isEn ? 'Make it public to print it on the collar tag.' : 'Hazlo público para ponerlo en la placa del collar.')}
              </p>
            </div>
          </div>

          <Segmented<'private' | 'public'>
            value={qrActive ? 'public' : 'private'}
            onChange={v => {
              if (!isBusy && (v === 'public') !== qrActive) handleSavePublicQr(v === 'public');
            }}
            label={isEn ? 'Who can see it' : 'Quién puede verlo'}
            options={[['private', isEn ? 'Private' : 'Privado'], ['public', isEn ? 'Public' : 'Público']]}
          />

          <div>
            <h4 className="text-base font-extrabold text-stone-900 dark:text-stone-100">{isEn ? 'What people will see' : 'Qué se verá'}</h4>
            <p className="mt-0.5 text-sm leading-snug text-stone-600 dark:text-stone-400">
              {isEn ? 'Always: name, photo, breed, age, sex, weight and whether neutered. You choose the rest:' : 'Siempre: nombre, foto, raza, edad, sexo, peso y esterilización. Lo demás lo eliges tú:'}
            </p>
            <ul className={`mt-1 ${LIST}`}>
              {options.map(([key, label, content]) => (
                <li key={key}>
                  <label className="flex min-h-14 cursor-pointer items-center gap-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{label}</span>
                      <span className="line-clamp-2 text-sm leading-snug text-stone-600 dark:text-stone-400 break-words">{content || (isEn ? 'Empty: add it with “Edit”' : 'Vacío: escríbelo en “Editar”')}</span>
                    </span>
                    <input type="checkbox" checked={share[key]} disabled={isBusy} onChange={e => setShare(prev => ({ ...prev, [key]: e.target.checked }))} className="peer sr-only" />
                    <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-[#cfc5b3] dark:bg-stone-700 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-[#ffffff] after:shadow after:transition-transform peer-checked:bg-[#1f7a4d] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-stone-900 dark:peer-focus-visible:outline-stone-100" />
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {hasChanges && (
            <button type="button" onClick={() => handleSavePublicQr()} disabled={isBusy} className={`${BTN} w-full`}>
              {isSavingQr ? (isEn ? 'Saving…' : 'Guardando…') : (isEn ? 'Save changes' : 'Guardar cambios')}
            </button>
          )}
          {qrStatusMsg && (
            <p role={qrStatusMsg.type === 'error' ? 'alert' : 'status'} className={`text-sm font-bold ${qrStatusMsg.type === 'error' ? 'text-[#c0281f] dark:text-[#ffb4ac]' : 'text-[#1f7a4d] dark:text-[#7fd3a6]'}`}>
              {qrStatusMsg.text}
            </p>
          )}
        </section>

        <section className="min-w-0">
          <h3 className={`${H2} mb-3`}>{isEn ? 'Card to print' : 'Carnet para imprimir'}</h3>
          {/* Siempre claro, también en modo oscuro: es el papel que se imprime. Colores fijos por eso. */}
          <div id="printable-pet-card" className="@container rounded-3xl border border-[#d8cdb9] bg-[#ffffff] p-4 text-[#1c1917] @lg:p-7">
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#1c1917] pb-3">
              <span className="flex items-center gap-2 font-heading text-lg font-black leading-none">
                <span className="block h-9 w-[27px] shrink-0 overflow-hidden"><img src="/logo.png" alt="" className="h-full w-auto max-w-none -translate-x-[9.5%]" /></span>
                <span>Nutri<span className="text-[#0c9964]">Pet</span></span>
              </span>
              <span className="text-sm font-bold">{isEn ? 'Pet ID card' : 'Carnet de mascota'}</span>
            </div>

            <div className="flex items-center gap-4 py-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl @lg:h-36 @lg:w-36">
                {photoSrc && !photoError
                  ? <img src={photoSrc} alt="" onError={() => setPhotoError(true)} className="h-full w-full object-cover" />
                  : <FoodPicture foodId={isCat ? 'gato' : 'perro'} className="h-full w-full" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-heading text-2xl font-extrabold leading-tight break-words @lg:text-4xl">{activePet.name}</p>
                <p className="mt-0.5 text-sm leading-snug text-[#57534e] break-words @lg:text-lg">{isCat ? (isEn ? 'Cat' : 'Gato') : (isEn ? 'Dog' : 'Perro')} · {breedName}</p>
              </div>
              {qrUrl && qrDataUrl && (
                <div className="shrink-0 text-center">
                  <img src={qrDataUrl} alt={isEn ? 'QR code' : 'Código QR'} className="h-20 w-20 @lg:h-36 @lg:w-36" />
                  <p className="text-card-xs font-bold">{isEn ? 'Scan me' : 'Escanéame'}</p>
                </div>
              )}
            </div>

            <dl className="grid grid-cols-2 gap-x-5 border-t border-[#d8cdb9] @lg:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0 border-b border-[#e9e1d2] py-2">
                  <dt className="text-card-xs text-[#57534e]">{label}</dt>
                  <dd className="text-card-sm font-bold break-words">{value}</dd>
                </div>
              ))}
            </dl>

            {health.length > 0 && (
              <div className="mt-4 space-y-1 rounded-2xl border-2 border-[#c0281f] px-3.5 py-2.5 text-card-sm">
                {health.map(([label, value]) => (
                  <p key={label} className="break-words"><strong className="text-[#c0281f]">{label}:</strong> {value}</p>
                ))}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 @md:grid-cols-2">
              {contacts.map(([label, name, phone]) => (
                <div key={label} className="min-w-0">
                  <p className="text-card-xs text-[#57534e]">{label}</p>
                  <p className="text-card-sm font-bold break-words">{name?.trim() || (isEn ? 'Not recorded' : 'Sin registrar')}</p>
                  {phone?.trim() && <p className="flex items-center gap-1.5 text-card-sm font-bold"><Phone className="h-3.5 w-3.5 shrink-0" />{phone}</p>}
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-x-5 gap-y-3 border-t border-[#d8cdb9] pt-3 @md:grid-cols-2">
              {care.map(([picture, label, items]) => (
                <div key={picture} className="flex min-w-0 items-start gap-2.5">
                  <FoodPicture foodId={picture} className="h-11 w-11 shrink-0" />
                  <div className="min-w-0 flex-1 text-card-sm">
                    <p className="font-extrabold">{label}</p>
                    {items.length === 0 && <p className="text-[#57534e]">{isEn ? 'No records' : 'Sin registros'}</p>}
                    {items.slice(0, 4).map(item => (
                      <p key={item.id} className="leading-snug break-words">
                        {item.name} · {day(item.dueDate)}{!item.completed && (isEn ? ' (due)' : ' (pendiente)')}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-8 text-center text-card-xs text-[#57534e]">
              <p className="border-t border-[#a8a29e] pt-1">{isEn ? 'Owner’s signature' : 'Firma del responsable'}</p>
              <p className="border-t border-[#a8a29e] pt-1">{isEn ? 'Vet’s stamp and signature' : 'Sello y firma del veterinario'}</p>
            </div>
          </div>
        </section>
      </div>
    </Dialog>
  );
};

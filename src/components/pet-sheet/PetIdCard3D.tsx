import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Edit3,
  AlertTriangle,
  ShieldCheck,
  Phone,
  RotateCw,
  QrCode,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { PetProfile } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { formatWeight } from '../../utils/units';
import { formatPetAge } from '../../utils/petAge';
import { getPublicPetCard, getPublicPetUrl } from '../../services/publicPetService';
import { auth } from '../../lib/firebase';

export interface WeightStatusBadge {
  label: string;
  color: string;
}

interface PetIdCard3DProps {
  formData: PetProfile;
  targetPetId: string;
  targetPetPublicId?: string;
  fullBreedName: string;
  autoAge: string | null;
  effectiveIdealWeight: number;
  weightStatus: WeightStatusBadge | null;
  vetName: string;
  vetPhone: string;
  ownerName: string;
  ownerPhone: string;
  allergyText: string;
  emergencyContactText?: string;
  isDemo: boolean;
  isExportModalOpen: boolean;
  onOpenExportModal: () => void;
  onStartEdit: () => void;
}

export const PetIdCard3D: React.FC<PetIdCard3DProps> = ({
  formData,
  targetPetId,
  targetPetPublicId,
  fullBreedName,
  autoAge,
  effectiveIdealWeight,
  weightStatus,
  vetName,
  vetPhone,
  ownerName,
  ownerPhone,
  allergyText,
  emergencyContactText,
  isDemo,
  isExportModalOpen,
  onOpenExportModal,
  onStartEdit,
}) => {
  const { lang, isEn } = useLanguage();
  const notRecorded = isEn ? 'Not recorded' : 'Sin registrar';
  const toTel = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
  const [isFlipped, setIsFlipped] = useState(false);
  const [qrThumbUrl, setQrThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    setIsFlipped(false);
  }, [targetPetId]);

  // Miniatura del mismo QR público de "Ver Ficha QR" (una lectura para saber si está activo)
  useEffect(() => {
    let isMounted = true;
    setQrThumbUrl(null);
    // El QR solo se muestra si la persona dejó activa la ficha pública (se revisa de nuevo al cerrar "Ver Ficha QR")
    if (isDemo || isExportModalOpen || !auth.currentUser) return;
    const publicId = targetPetPublicId || targetPetId;

    getPublicPetCard(publicId)
      .then(card => (card?.active
        ? QRCode.toDataURL(getPublicPetUrl(publicId), {
            width: 140,
            margin: 1,
            color: {
              dark: '#143826',
              light: '#ffffff',
            },
          })
        : null))
      .then(url => {
        if (isMounted) setQrThumbUrl(url);
      })
      .catch(() => {
        if (isMounted) setQrThumbUrl(null);
      });

    return () => {
      isMounted = false;
    };
  }, [targetPetId, targetPetPublicId, isDemo, isExportModalOpen]);

  return (
    <div className="lg:col-span-5 xl:col-span-4 w-full flex justify-center">
      <div id="pet-card-3d-flipper" className="relative [perspective:1000px] w-full max-w-[340px]">

        {/* Botón Flotante Lateral Izquierdo de Giro */}
        <button
          type="button"
          onClick={() => setIsFlipped(prev => !prev)}
          title={isEn ? 'Flip ID card (Front / SOS Back)' : 'Girar carnet (Anverso / Reverso SOS)'}
          className="absolute -left-2.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-white dark:bg-stone-850 shadow-md border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:border-emerald-500/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Botón Flotante Lateral Derecho de Giro */}
        <button
          type="button"
          onClick={() => setIsFlipped(prev => !prev)}
          title={isEn ? 'Flip ID card (Front / SOS Back)' : 'Girar carnet (Anverso / Reverso SOS)'}
          className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-white dark:bg-stone-850 shadow-md border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:border-emerald-500/50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {/* Contenedor 3D con giro suave y fondo blanco 100% sólido */}
        <div
          className={`grid w-full transition-transform duration-700 [transform-style:preserve-3d] will-change-transform antialiased ${
            isFlipped ? '[transform:rotateY(180deg)]' : ''
          }`}
        >
          {/* ANVERSO: CREDENCIAL MÉDICA VERTICAL (BLANCO SÓLIDO SIN BLUR) */}
          <div
            className={`col-start-1 row-start-1 [backface-visibility:hidden] will-change-transform antialiased bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-3 h-full ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Badge Centrado */}
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-card-xs font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{isEn ? '🏅 Official Clinical ID Card' : '🏅 Credencial Clínica Oficial'}</span>
              </span>
            </div>

            {/* Foto y Datos Centrales */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div className="relative w-20 h-20 rounded-full bg-stone-100 dark:bg-stone-800 border-2 border-emerald-600 dark:border-emerald-400 ring-4 ring-emerald-500/15 overflow-hidden flex items-center justify-center shrink-0 shadow-sm">
                {formData.photoUrl ? (
                  <img src={formData.photoUrl} alt={formData.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl">{formData.type === 'dog' ? '🐶' : '🐱'}</span>
                )}
              </div>

              <div className="pt-0.5">
                <h2 className="font-editorial text-2xl font-semibold text-stone-900 dark:text-stone-100 leading-tight">
                  {formData.name}
                </h2>
                <p className="text-card-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {fullBreedName}
                </p>
              </div>

              <div className="flex items-center justify-center gap-1.5 flex-wrap pt-0.5">
                <span className="text-card-xs font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                  {formData.type === 'dog'
                    ? (isEn ? '🐶 Canine' : '🐶 Canino')
                    : (isEn ? '🐱 Feline' : '🐱 Felino')}{' '}
                  •{' '}
                  {formData.gender === 'female'
                    ? (isEn ? 'Female ♀️' : 'Hembra ♀️')
                    : (isEn ? 'Male ♂️' : 'Macho ♂️')}
                </span>
                {weightStatus && (
                  <span className={`text-card-xs font-extrabold px-2 py-0.5 rounded-full border ${weightStatus.color}`}>
                    {weightStatus.label}
                  </span>
                )}
              </div>
            </div>

            {/* 4 Atributos Oficiales en Cuadrícula Compacta */}
            <div className="grid grid-cols-2 gap-2 text-left pt-1">
              <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800">
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                  {isEn ? 'Age' : 'Edad'}
                </span>
                <span className="text-card-xs font-extrabold text-stone-900 dark:text-stone-100 block mt-0.5 break-words">
                  {autoAge || formatPetAge(formData.ageMonths, isEn)}
                </span>
                <span className="text-card-xs text-stone-400 block break-words">
                  {isEn ? 'DOB:' : 'Nac:'} {formData.birthDate || 'N/A'}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800">
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                  {isEn ? 'Weight / Goal' : 'Peso / Meta'}
                </span>
                <span className="text-card-sm font-black font-tabular text-stone-900 dark:text-stone-100 block mt-0.5 break-words">
                  {formatWeight(formData.weightKg, lang)}{' '}
                  <span className="text-card-xs font-semibold text-stone-500 dark:text-stone-400">
                    / {formatWeight(effectiveIdealWeight, lang)}
                  </span>
                </span>
                <span className="text-card-xs text-stone-400 block break-words">
                  {formData.neutered
                    ? (isEn ? '✅ Spayed/Neutered' : '✅ Esterilizado')
                    : (isEn ? 'Not neutered' : 'Sin esterilizar')}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800">
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                  Microchip ISO
                </span>
                <span className="text-card-xs font-mono font-extrabold text-stone-900 dark:text-stone-100 block mt-0.5 break-words">
                  {formData.microchip || (isEn ? 'Unregistered' : 'Sin registro')}
                </span>
                <span className="text-card-xs text-stone-400 block break-words">
                  {isEn ? 'Official ID' : 'ID Oficial'}
                </span>
              </div>

              <div className="p-2 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800">
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                  {isEn ? 'Veterinarian' : 'Veterinario'}
                </span>
                <span className="text-card-xs font-extrabold text-stone-900 dark:text-stone-100 block mt-0.5 break-words">
                  {vetName || notRecorded}
                </span>
                {vetPhone && (
                  <a
                    href={toTel(vetPhone)}
                    className="text-card-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-0.5 break-words"
                  >
                    <Phone className="w-2.5 h-2.5 shrink-0" /> {vetPhone}
                  </a>
                )}
              </div>
            </div>

            {/* Botón Píldora para Girar */}
            <div className="flex justify-center pt-0.5">
              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 font-bold text-card-xs transition-all cursor-pointer active:scale-95"
              >
                <RotateCw className="w-3 h-3 text-rose-600" />
                <span>{isEn ? '🔄 Flip to SOS Card' : '🔄 Girar Ficha SOS'}</span>
              </button>
            </div>

            {/* Base de la Credencial: Botones de Acción */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
              <button
                type="button"
                onClick={onOpenExportModal}
                className="flex-1 bg-[#143826] hover:bg-[#1a4a32] text-white py-2 px-3 rounded-xl text-card-xs font-bold shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span>{isEn ? 'View QR Card' : 'Ver Ficha QR'}</span>
              </button>

              <button
                type="button"
                onClick={() => isDemo ? window.dispatchEvent(new Event('nutripet_open_add_pet')) : onStartEdit()}
                className="bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 py-2 px-3 rounded-xl text-card-xs font-bold border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5 shrink-0" />
                <span>{isDemo ? (isEn ? 'Register my pet' : 'Registrar mi mascota') : (isEn ? 'Edit' : 'Editar')}</span>
              </button>
            </div>
          </div>

          {/* REVERSO: FICHA DE EMERGENCIA SOS (BLANCO SÓLIDO) */}
          <div
            className={`col-start-1 row-start-1 [backface-visibility:hidden] will-change-transform antialiased [transform:rotateY(180deg)] bg-white dark:bg-[#1a231d] border border-stone-200/90 dark:border-stone-800 rounded-3xl p-5 shadow-xs flex flex-col justify-between gap-3.5 h-full ${
              isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Título Superior */}
            <div className="text-center pb-1 border-b border-stone-100 dark:border-stone-800">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-900/60 text-card-xs font-mono font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />
                <span>{isEn ? `SOS CARD MODE • ${formData.name}` : `MODO FICHA SOS • ${formData.name}`}</span>
              </span>
            </div>

            {/* Llamada Directa Veterinario */}
            <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-emerald-200/80 dark:border-emerald-800/60 space-y-1.5 text-left">
              <div>
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                  {isEn ? '🩺 Veterinarian' : '🩺 Veterinario'}
                </span>
                <p className="text-card-xs font-extrabold text-stone-900 dark:text-stone-100 break-words">
                  {vetName || notRecorded}
                </p>
              </div>
              {vetPhone ? <a
                href={toTel(vetPhone)}
                className="w-full py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-tabular font-extrabold text-card-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-2xs transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{isEn ? `Call (${vetPhone})` : `Llamar (${vetPhone})`}</span>
              </a> : (
                <p className="text-card-xs text-stone-600 dark:text-stone-300">
                  {isEn ? 'No phone recorded' : 'Sin teléfono registrado'}
                </p>
              )}
            </div>

            {/* Llamada Directa Tutor */}
            <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-emerald-200/80 dark:border-emerald-800/60 space-y-1.5 text-left">
              <div>
                <span className="text-card-xs font-mono font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 block">
                  {isEn ? '👤 Responsible Owner' : '👤 Tutor Responsable'}
                </span>
                <p className="text-card-xs font-extrabold text-stone-900 dark:text-stone-100 break-words">
                  {ownerName || notRecorded}
                </p>
              </div>
              {ownerPhone ? <a
                href={toTel(ownerPhone)}
                className="w-full py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-tabular font-extrabold text-card-xs sm:text-[13px] flex items-center justify-center gap-1.5 shadow-2xs transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{isEn ? `Call Owner (${ownerPhone})` : `Llamar Tutor (${ownerPhone})`}</span>
              </a> : (
                <p className="text-card-xs text-stone-600 dark:text-stone-300">
                  {isEn ? 'No phone recorded' : 'Sin teléfono registrado'}
                </p>
              )}
            </div>

            {/* Alerta Médica Alergia */}
            {allergyText ? <div className="p-2.5 rounded-xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 text-left space-y-0.5">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-rose-600 text-white text-card-xs font-black uppercase">
                {isEn ? 'Medical Alert' : 'Alerta Médica'}
              </span>
              <p className="text-card-xs font-black text-rose-950 dark:text-rose-200">
                {isEn ? `Allergy: ${allergyText}` : `Alergia: ${allergyText}`}
              </p>
              <p className="text-card-xs text-rose-800 dark:text-rose-300 leading-tight">
                {emergencyContactText
                  ? (isEn ? `Backup contact: ${emergencyContactText}` : `Contacto respaldo: ${emergencyContactText}`)
                  : (isEn ? 'Avoid feeding this protein' : 'Evitar suministrar esta proteína')}
              </p>
            </div> : (
              <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200/80 dark:border-stone-800 text-left space-y-0.5">
                <p className="text-card-xs font-bold text-stone-900 dark:text-stone-100">
                  {isEn ? 'Allergies: not recorded' : 'Alergias: sin registrar'}
                </p>
                {emergencyContactText && (
                  <p className="text-card-xs text-stone-600 dark:text-stone-300 leading-tight">
                    {isEn ? `Backup contact: ${emergencyContactText}` : `Contacto respaldo: ${emergencyContactText}`}
                  </p>
                )}
              </div>
            )}

            {/* Mini QR de Emergencia */}
            <div className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-stone-900/40 border border-stone-200/80 dark:border-stone-800">
              <div className="text-left text-card-xs text-stone-500">
                <span className="font-bold text-stone-800 dark:text-stone-200 block">
                  {isEn ? 'SOS QR Passport' : 'Pasaporte QR SOS'}
                </span>
                <span>
                  {qrThumbUrl
                    ? (isEn ? 'Quick emergency scan' : 'Escaneo rápido de auxilio')
                    : (isEn ? 'Private. Tap the icon to turn it on.' : 'Privado. Toca el ícono para activarlo.')}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenExportModal}
                aria-label={isEn ? 'Open QR card' : 'Abrir ficha QR'}
                className="p-1 rounded-lg bg-white border border-stone-200 shadow-3xs cursor-pointer hover:scale-105 transition-transform"
              >
                {qrThumbUrl ? (
                  <img src={qrThumbUrl} alt="QR SOS" className="w-10 h-10 object-contain rounded" />
                ) : (
                  <QrCode className="w-10 h-10 text-[#143826]" />
                )}
              </button>
            </div>

            {/* Volver a la Credencial */}
            <div className="pt-1 border-t border-stone-100 dark:border-stone-800">
              <button
                type="button"
                onClick={() => setIsFlipped(false)}
                className="w-full py-1.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-200 font-bold text-card-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCw className="w-3 h-3 text-emerald-600" />
                <span>{isEn ? 'Back to ID Card' : 'Volver a Credencial'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

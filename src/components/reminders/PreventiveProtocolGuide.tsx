import React from 'react';
import { PetProfile, Reminder } from '../../types';
import { FoodPicture } from '../FoodPicture';
import { BTN_LINE, CARD, H2, LIST } from '../salud/ui';
import { getReminderKind } from './reminderUtils';

interface PreventiveProtocolGuideProps {
  petType: PetProfile['type'];
  petAgeLabel: string;
  isEn: boolean;
  onAddQuickTemplate: (name: string, type: Reminder['type'], defaultDays: number, dosage?: string) => void;
}

interface Template {
  name: string;
  /** Título corto en pantalla; `name` es lo que se guarda. */
  title: string;
  text: string;
  type: Reminder['type'];
  days: number;
  every: string;
  dosage: string;
}

export const getPreventiveTemplates = (petType: PetProfile['type'], isEn: boolean): Record<string, Template> => {
  const dog = petType === 'dog';
  const yearly = isEn ? 'Once a year' : 'Cada año';
  const halfYear = isEn ? 'Every 6 months' : 'Cada 6 meses';
  const yearDose = isEn ? '1 annual dose' : '1 dosis anual';
  const t = (es: string, en: string) => (isEn ? en : es);
  return {
    rabies: {
      name: dog ? t('Vacuna Antirrábica Anual', 'Annual Rabies Vaccine') : t('Vacuna Antirrábica Felina', 'Feline Rabies Vaccine'),
      title: t('Antirrábica', 'Rabies'), text: t('Contra la rabia', 'Against rabies'),
      type: 'vaccine', days: 365, every: yearly, dosage: yearDose
    },
    core: dog
      ? {
          name: t('Vacuna Polivalente Canina (Sextuple)', 'Canine DHPP+L Core Vaccine'),
          title: t('Polivalente', 'DHPP + L'),
          text: t('Parvovirus, moquillo, adenovirus y leptospirosis', 'Parvovirus, distemper, adenovirus and leptospirosis'),
          type: 'vaccine', days: 365, every: yearly, dosage: yearDose
        }
      : {
          name: t('Vacuna Triple Felina RPC', 'Feline FVRCP Core Vaccine'),
          title: t('Triple felina', 'FVRCP'),
          text: t('Panleucopenia, rinotraqueitis y calicivirus', 'Panleukopenia, rhinotracheitis and calicivirus'),
          type: 'vaccine', days: 365, every: yearly, dosage: yearDose
        },
    extra: dog
      ? {
          name: t('Vacuna Contra Tos de Perreras', 'Bordetella (Kennel Cough) Vaccine'),
          title: t('Tos de las perreras', 'Kennel cough'), text: t('Refuerzo respiratorio', 'Respiratory booster'),
          type: 'vaccine', days: 180, every: halfYear, dosage: t('1 dosis semestral', '1 semi-annual dose')
        }
      : {
          name: t('Vacuna Leucemia Felina', 'Feline Leukemia (FeLV) Vaccine'),
          title: t('Leucemia felina', 'Feline leukemia'), text: t('Contra el virus FeLV', 'Against FeLV virus'),
          type: 'vaccine', days: 365, every: yearly, dosage: yearDose
        },
    flea: {
      name: dog ? t('Pipeta o Pastilla Antipulgas / Garrapatas', 'Flea & Tick Spot-On / Chewable') : t('Pipeta Antipulgas Felina', 'Feline Flea Spot-On'),
      title: t('Antipulgas', 'Flea and tick'),
      text: dog ? t('Pipeta o pastilla', 'Spot-on or chewable') : t('Pipeta para gatos, en el cuello', 'Spot-on for cats, on the neck'),
      type: 'deworming', days: 30, every: t('Cada mes', 'Every month'),
      dosage: dog ? t('1 dosis mensual', '1 monthly dose') : t('1 pipeta en cuello', '1 topical pipette on neck')
    },
    deworm: {
      name: dog ? t('Desparasitante Interno Oral', 'Oral Internal Dewormer') : t('Desparasitante Interno Felino', 'Feline Internal Dewormer'),
      title: t('Desparasitante interno', 'Internal dewormer'), text: t('Según su peso', 'Based on body weight'),
      type: 'deworming', days: 90, every: t('Cada 3 meses', 'Every 3 months'), dosage: t('1 dosis según peso', '1 dose by weight')
    },
    checkup: {
      name: t('Control Veterinario General', 'General Veterinary Checkup'),
      title: t('Control veterinario', 'Vet checkup'), text: t('Chequeo preventivo', 'Preventive exam'),
      type: 'checkup', days: 180, every: halfYear, dosage: t('Chequeo preventivo', 'Preventive wellness exam')
    }
  };
};

export const PreventiveProtocolGuide: React.FC<PreventiveProtocolGuideProps> = ({ petType, petAgeLabel, isEn, onAddQuickTemplate }) => (
  <section className="no-print">
    <h2 className={H2}>
      {petType === 'dog' ? (isEn ? 'The usual for dogs' : 'Lo habitual en perros') : (isEn ? 'The usual for cats' : 'Lo habitual en gatos')}
    </h2>
    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
      {isEn
        ? `Stage: ${petAgeLabel}. Reference dates; your vet sets the right plan.`
        : `Etapa: ${petAgeLabel}. Son fechas de referencia; el plan lo define tu veterinario.`}
    </p>
    <ul className={`mt-3 px-4 py-1.5 ${CARD} ${LIST}`}>
      {Object.entries(getPreventiveTemplates(petType, isEn)).map(([key, item]) => (
        <li key={key} className="flex items-center gap-3 py-2.5">
          <FoodPicture foodId={getReminderKind(item, isEn).picture} className="h-11 w-11 shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block font-heading text-base font-bold leading-snug text-stone-900 dark:text-stone-100">{item.title}</span>
            <span className="block text-sm leading-snug text-stone-600 dark:text-stone-400">{item.text}. {item.every}.</span>
          </span>
          <button
            type="button"
            onClick={() => onAddQuickTemplate(item.name, item.type, item.days, item.dosage)}
            aria-label={isEn ? `Add ${item.title}` : `Agregar ${item.title}`}
            className={`${BTN_LINE} shrink-0 px-3!`}
          >
            {isEn ? 'Add' : 'Agregar'}
          </button>
        </li>
      ))}
    </ul>
  </section>
);

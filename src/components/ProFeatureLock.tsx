import React from 'react';
import { Check, Lock } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface ProFeatureLockProps {
  featureName: string;
  description?: string;
  benefits?: string[];
  priceText?: string;
  ctaText?: string;
  onOpenSubscriptionModal: () => void;
  compact?: boolean;
}

export const ProFeatureLock: React.FC<ProFeatureLockProps> = ({
  featureName,
  description,
  benefits,
  priceText,
  ctaText,
  onOpenSubscriptionModal,
  compact = false,
}) => {
  const { isEn } = useLanguage();

  const resolvedDescription =
    description ??
    (isEn
      ? 'This feature is part of NutriPet Pro. Your free trial ended, but your pets and data remain completely safe.'
      : 'Esta función forma parte de NutriPet Pro. Tu prueba gratuita terminó, pero tus mascotas y datos siguen seguros.');

  const resolvedBenefits =
    benefits ??
    (isEn
      ? [
          'Full, unlimited access to this feature',
          'Cloud-synced health history and metrics',
          'Priority support and continuous updates'
        ]
      : [
          'Acceso completo e ilimitado a esta función',
          'Historial y métricas sincronizados en la nube',
          'Soporte prioritario y actualizaciones continuas'
        ]);

  const resolvedPriceText =
    priceText ?? (isEn ? 'From $2.99 USD' : 'Desde $9.900 COP / $2.99 USD');

  const resolvedCtaText =
    ctaText ?? (isEn ? 'Unlock Pro' : 'Desbloquear Pro');

  return (
    <div className={`rounded-3xl border border-stone-900/10 dark:border-white/10 bg-[#ffffff] dark:bg-[#161e19] text-left ${compact ? 'p-5 sm:p-6' : 'p-5 sm:p-10'}`}>
      <div className="mx-auto max-w-xl">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f4efe6] dark:bg-stone-800 text-stone-900 dark:text-stone-100">
            <Lock className="h-5 w-5" />
          </span>
          <span className="text-sm font-bold text-stone-600 dark:text-stone-400">NutriPet Pro</span>
        </div>
        <h2 className={`mt-4 font-heading font-extrabold leading-tight text-balance text-stone-900 dark:text-stone-100 ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
          {isEn ? `Unlock ${featureName}` : `Desbloquea ${featureName}`}
        </h2>
        <p className="mt-2 text-base leading-relaxed text-stone-700 dark:text-stone-300">{resolvedDescription}</p>

        {resolvedBenefits.length > 0 && (
          <ul className="mt-5 space-y-2.5">
            {resolvedBenefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2.5 text-base leading-snug text-stone-800 dark:text-stone-200">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onOpenSubscriptionModal}
          className="mt-6 min-h-14 w-full rounded-2xl bg-stone-900 dark:bg-stone-100 px-6 text-base font-bold text-white dark:text-stone-900 cursor-pointer hover:bg-stone-800 dark:hover:bg-white"
        >
          {resolvedCtaText}
        </button>
        <p className="mt-2.5 text-center text-sm text-stone-600 dark:text-stone-400">{resolvedPriceText}</p>
      </div>
    </div>
  );
};

export default ProFeatureLock;

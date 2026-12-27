import React, { useEffect, useState } from 'react';
import { Globe, Loader2 } from 'lucide-react';
import { MAX_PETS_PER_USER, usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { CountryFlag } from './CountryFlag';
import { FoodPicture } from './FoodPicture';
import { BTN, CARD, Dialog, H2 } from './salud/ui';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlanId = 'pro_monthly' | 'pro_annual';
type Currency = 'COP' | 'USD';

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose }) => {
  const { user, subscription, trialDaysRemaining, loginWithGoogle } = usePets();
  const { isEn } = useLanguage();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('pro_monthly');
  const [currency, setCurrency] = useState<Currency>(isEn ? 'USD' : 'COP');
  const [isProcessing, setIsProcessing] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    setCurrency(isEn ? 'USD' : 'COP');
  }, [isEn]);

  useEffect(() => {
    setIsProcessing(false);
    setPayError(null);
  }, [isOpen]);

  if (!isOpen) return null;

  const isPro = ['pro', 'pro_monthly', 'pro_annual'].includes(subscription?.tier || '') &&
    subscription?.status === 'active';
  const effectiveCurrency: Currency = isEn ? 'USD' : currency;
  const paymentMethod = effectiveCurrency === 'COP' ? 'Wompi' : 'PayPal';
  const amount = effectiveCurrency === 'COP'
    ? selectedPlan === 'pro_annual' ? '$69.900 COP' : '$9.900 COP'
    : selectedPlan === 'pro_annual' ? '$19.99 USD' : '$2.99 USD';

  const handleSubscribe = async () => {
    if (!user || isProcessing) return;

    setIsProcessing(true);
    setPayError(null);
    try {
      const idToken = await user.getIdToken();

      if (effectiveCurrency === 'COP') {
        const response = await fetch('/api/wompi/create-checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`
          },
          body: JSON.stringify({ planId: selectedPlan })
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          throw new Error(data?.error || `Wompi rechazó la solicitud (${response.status}).`);
        }
        if (
          data?.isConfigured !== true ||
          typeof data.publicKey !== 'string' ||
          typeof data.amountInCents !== 'number' ||
          typeof data.reference !== 'string' ||
          typeof data.signature !== 'string' ||
          typeof data.redirectUrl !== 'string'
        ) {
          throw new Error('El servidor no devolvió los datos necesarios para iniciar el pago con Wompi.');
        }

        const checkoutUrl = `https://checkout.wompi.co/p/?public-key=${encodeURIComponent(data.publicKey)}&currency=COP&amount-in-cents=${data.amountInCents}&reference=${encodeURIComponent(data.reference)}&signature:integrity=${encodeURIComponent(data.signature)}&redirect-url=${encodeURIComponent(data.redirectUrl)}`;
        window.location.href = checkoutUrl;
        return;
      }

      const response = await fetch('/api/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`
        },
        body: JSON.stringify({ planId: selectedPlan })
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.error ||
            (isEn
              ? `PayPal declined the request (${response.status}).`
              : `PayPal rechazó la solicitud (${response.status}).`)
        );
      }
      if (typeof data?.approveUrl !== 'string') {
        throw new Error(
          isEn
            ? 'The server did not return a PayPal approval link.'
            : 'El servidor no devolvió el enlace de aprobación de PayPal.'
        );
      }

      window.location.href = data.approveUrl;
    } catch (error) {
      console.warn('Subscription checkout error:', error);
      setPayError(error instanceof Error
        ? error.message
        : (isEn ? 'Could not start checkout. Please try again.' : 'No se pudo iniciar el pago. Inténtalo de nuevo.'));
      setIsProcessing(false);
    }
  };

  const pesos = effectiveCurrency === 'COP';
  const plans: Array<{ id: PlanId; title: string; gift: string; total: string; price: string; badge?: string }> = [
    {
      id: 'pro_monthly',
      title: isEn ? '1 month' : '1 mes',
      gift: isEn ? '+ 1 month free' : '+ 1 mes de regalo',
      total: isEn ? '60 days in total' : '60 días en total',
      price: pesos ? '$9.900 COP' : '$2.99 USD'
    },
    {
      id: 'pro_annual',
      title: isEn ? '12 months' : '12 meses',
      gift: isEn ? '+ 2 months free' : '+ 2 meses de regalo',
      total: isEn ? '425 days in total' : '425 días en total',
      price: pesos ? '$69.900 COP' : '$19.99 USD',
      badge: isEn ? 'Best value' : 'Más tiempo'
    }
  ];

  const included: Array<[string, string]> = [
    ['carnet', isEn ? 'Pet ID and QR code' : 'Ficha y código QR'],
    ['vacuna', isEn ? 'Vaccines and reminders' : 'Vacunas y recordatorios'],
    ['estetoscopio', isEn ? 'Medical record and weight' : 'Expediente y peso'],
    ['plato_natural', isEn ? 'Homemade recipes' : 'Recetas caseras'],
    ['bolsa_natural', isEn ? 'Food brands' : 'Marcas de comida'],
    ['perro', isEn ? `Up to ${MAX_PETS_PER_USER} pets` : `Hasta ${MAX_PETS_PER_USER} mascotas`]
  ];

  const validUntil = subscription?.validUntil;
  // Una fecha sin hora se lee a mediodía para que no salte al día anterior
  const validDate = validUntil ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(validUntil) ? `${validUntil}T12:00:00` : validUntil) : null;
  const validText = validDate && !Number.isNaN(validDate.getTime())
    ? validDate.toLocaleDateString(isEn ? 'en-US' : 'es-CO', { day: 'numeric', month: 'long', year: 'numeric' })
    : validUntil;

  const option = (selected: boolean) =>
    `${CARD} relative cursor-pointer p-4 text-left ${selected ? 'border-stone-900! dark:border-stone-100! ring-1 ring-stone-900 dark:ring-stone-100' : 'hover:border-stone-500 dark:hover:border-white/40'}`;

  const includedList = (
    <section>
      <h3 className={`${H2} mb-3 sm:text-xl!`}>{isEn ? 'What you get' : 'Qué incluye'}</h3>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2.5">
        {included.map(([picture, label]) => (
          <li key={picture} className="flex min-w-0 items-center gap-2.5 text-sm font-bold leading-snug text-stone-900 dark:text-stone-100">
            <FoodPicture foodId={picture} className="h-11 w-11 shrink-0" />
            <span className="min-w-0">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );

  if (isPro) {
    return (
      <Dialog
        title={isEn ? 'Your plan is active' : 'Tu plan está activo'}
        subtitle={subscription?.planName || 'NutriPet Pro'}
        onClose={onClose}
        isEn={isEn}
        footer={<button type="button" onClick={onClose} className={`${BTN} w-full`}>{isEn ? 'Got it' : 'Entendido'}</button>}
      >
        <div className={`${CARD} p-4`}>
          <p className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Valid until' : 'Válido hasta'}</p>
          <p className="font-heading text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100">{validText || (isEn ? 'The date in your account' : 'La fecha indicada en tu cuenta')}</p>
          <p className="mt-2 text-sm text-stone-700 dark:text-stone-300">
            {isEn ? 'It was a one-time payment. It does not renew by itself.' : 'Es un pago único. No se renueva solo.'}
          </p>
        </div>
        {includedList}
      </Dialog>
    );
  }

  const legalLink = 'underline underline-offset-2 hover:text-stone-900 dark:hover:text-stone-100';

  return (
    <Dialog
      wide
      title="NutriPet Pro"
      subtitle={isEn ? 'One-time payment. It does not renew by itself.' : 'Un solo pago. No se renueva solo.'}
      onClose={onClose}
      isEn={isEn}
      footer={
        <>
          {payError && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{payError}</p>}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-baseline justify-between gap-3 sm:block">
              <span className="text-sm text-stone-600 dark:text-stone-400">{isEn ? 'Total due today' : 'Total a pagar hoy'}</span>
              <span className="block font-heading text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100">{amount}</span>
            </p>
            {user ? (
              <button type="button" onClick={handleSubscribe} disabled={isProcessing} className={`${BTN} min-h-14! sm:min-w-64`}>
                {isProcessing && <Loader2 className="h-5 w-5 animate-spin" />}
                {isProcessing
                  ? (isEn ? `Opening ${paymentMethod}…` : `Abriendo ${paymentMethod}…`)
                  : (isEn ? `Pay with ${paymentMethod}` : `Pagar con ${paymentMethod}`)}
              </button>
            ) : (
              <button type="button" onClick={loginWithGoogle} className={`${BTN} min-h-14! sm:min-w-64`}>
                {isEn ? 'Sign in to continue' : 'Inicia sesión para continuar'}
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
            {isEn ? (
              <>
                You will pay on {paymentMethod}’s secure site. By continuing you agree to our{' '}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className={legalLink}>Terms &amp; No-Refund Policy</a>{' '}
                (15-day free trial included prior to purchase) and{' '}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className={legalLink}>Privacy Policy</a>.
              </>
            ) : (
              <>
                Pagas en el sitio seguro de {paymentMethod}. Al continuar aceptas los{' '}
                <a href="/terminos" target="_blank" rel="noopener noreferrer" className={legalLink}>Términos y política de no reembolso</a>{' '}
                (15 días de prueba gratuita previa) y la{' '}
                <a href="/privacidad" target="_blank" rel="noopener noreferrer" className={legalLink}>Política de Privacidad</a>.
              </>
            )}
          </p>
        </>
      }
    >
      {trialDaysRemaining > 0 && (
        <p className="rounded-2xl bg-[#fff1d6] dark:bg-[#33270f] px-4 py-3 text-sm leading-relaxed text-[#5c3a05] dark:text-[#f6dca6]">
          {isEn
            ? `You still have ${trialDaysRemaining} free ${trialDaysRemaining === 1 ? 'day' : 'days'}. If you pay now, the paid period starts when the purchase is confirmed.`
            : `Aún tienes ${trialDaysRemaining} ${trialDaysRemaining === 1 ? 'día' : 'días'} gratis. Si pagas ahora, el periodo pagado empieza al confirmarse la compra.`}
        </p>
      )}

      <div className="relief grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="min-w-0 space-y-6">
          <section>
            <h3 className={`${H2} mb-3 sm:text-xl!`}>{isEn ? 'For how long?' : '¿Por cuánto tiempo?'}</h3>
            <div className="grid grid-cols-2 gap-3">
              {plans.map(plan => (
                <button key={plan.id} type="button" aria-pressed={selectedPlan === plan.id} onClick={() => setSelectedPlan(plan.id)} className={option(selectedPlan === plan.id)}>
                  <span className="block min-h-5 text-xs font-bold text-[#1f7a4d] dark:text-[#7fd3a6]">{plan.badge}</span>
                  <span className="block font-heading text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100">{plan.title}</span>
                  <span className="block text-sm font-bold text-stone-800 dark:text-stone-200">{plan.gift}</span>
                  <span className="block text-sm text-stone-600 dark:text-stone-400">{plan.total}</span>
                  <span className="mt-3 block text-lg font-extrabold leading-tight text-stone-900 dark:text-stone-100">{plan.price}</span>
                </button>
              ))}
            </div>
          </section>

          {!isEn && (
            <section>
              <h3 className={`${H2} mb-3 sm:text-xl!`}>¿Desde dónde pagas?</h3>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" aria-pressed={pesos} onClick={() => setCurrency('COP')} className={option(pesos)}>
                  <CountryFlag code="CO" className="mb-2 h-5 w-7" />
                  <span className="block text-base font-extrabold leading-tight text-stone-900 dark:text-stone-100">Colombia</span>
                  <span className="mt-1 block text-sm leading-snug text-stone-600 dark:text-stone-400">Wompi: Nequi, PSE o tarjeta</span>
                </button>
                <button type="button" aria-pressed={!pesos} onClick={() => setCurrency('USD')} className={option(!pesos)}>
                  <Globe className="mb-1.5 h-6 w-6 text-stone-800 dark:text-stone-200" aria-hidden="true" />
                  <span className="block text-base font-extrabold leading-tight text-stone-900 dark:text-stone-100">Otro país</span>
                  <span className="mt-1 block text-sm leading-snug text-stone-600 dark:text-stone-400">PayPal, en dólares</span>
                </button>
              </div>
            </section>
          )}
        </div>
        {includedList}
      </div>
    </Dialog>
  );
};

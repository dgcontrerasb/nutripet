import type { Firestore } from 'firebase-admin/firestore';

type StoredSubscription = Record<string, any>;

/**
 * Fin de vigencia en milisegundos. El panel guarda solo la fecha (YYYY-MM-DD):
 * vale hasta el final de ese día en Colombia.
 */
export function getValidUntilMs(validUntil: unknown): number {
  if (typeof validUntil !== 'string') return NaN;
  const value = validUntil.trim();
  return Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T23:59:59.999-05:00` : value);
}

/** Mismo formato de ID que usa el panel de administrador para correos que aún no tienen cuenta. */
export function getManualDocId(email: string): string {
  return `manual_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

/**
 * Pro otorgado a mano desde el panel. Es confiable porque firestore.rules solo permite
 * escribir `subscription` al administrador (o al servidor).
 */
export function isActiveManualSubscription(
  subscription: StoredSubscription | undefined,
  now: number = Date.now()
): boolean {
  return subscription?.isManual === true &&
    (subscription.tier === 'pro_monthly' || subscription.tier === 'pro_annual') &&
    subscription.status === 'active' &&
    getValidUntilMs(subscription.validUntil) > now;
}

/**
 * Si el Pro se otorgó a un correo antes de que la persona creara su cuenta, lo pasa a la cuenta real
 * y borra el registro provisional, para que después pueda retirarse desde el panel.
 */
export async function claimManualSubscription(
  firestore: Firestore,
  uid: string,
  verifiedEmail: string | null
): Promise<StoredSubscription | null> {
  if (!verifiedEmail) return null;
  const email = verifiedEmail.trim().toLowerCase();
  const manualRef = firestore.collection('users').doc(getManualDocId(email));
  const userRef = firestore.collection('users').doc(uid);

  return firestore.runTransaction(async (transaction) => {
    const manualSnap = await transaction.get(manualRef);
    const manual = manualSnap.data();
    if (
      !manual ||
      String(manual.email || '').trim().toLowerCase() !== email ||
      !isActiveManualSubscription(manual.subscription)
    ) {
      return null;
    }

    transaction.set(userRef, {
      uid,
      email,
      isPro: true,
      subscription: manual.subscription,
      updatedAt: Date.now()
    }, { merge: true });
    transaction.delete(manualRef);
    return manual.subscription as StoredSubscription;
  });
}

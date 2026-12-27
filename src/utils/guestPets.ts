import type { BathLog, MedicalRecord, PetProfile, Reminder, WeightLog } from '../types';

/** IDs de mascotas creadas en este dispositivo sin haber iniciado sesión. */
export const GUEST_PET_IDS_KEY = 'nutripet_guest_pet_ids_v1';
/** Copia pendiente de subir a la cuenta; se borra al terminar la subida. */
const guestClaimKey = (uid: string) => `nutripet_guest_claim_v1_${uid}`;

export interface GuestClaim {
  uid: string;
  pets: PetProfile[];
  medicalRecords: MedicalRecord[];
  reminders: Reminder[];
  weightLogs: WeightLog[];
  bathLogs: BathLog[];
}

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
};

const readList = <T,>(key: string): T[] => {
  const value = readJson<unknown>(key, []);
  return Array.isArray(value) ? (value as T[]) : [];
};

/** Solo cuentan como "sin cuenta" las que no traen `userId`: las de la nube siempre lo tienen. */
export function rememberGuestPets(pets: PetProfile[]): void {
  try {
    const ids = pets.filter(p => !p.userId).map(p => p.id);
    if (ids.length > 0) localStorage.setItem(GUEST_PET_IDS_KEY, JSON.stringify(ids));
    else localStorage.removeItem(GUEST_PET_IDS_KEY);
  } catch (err) {
    console.warn('No se pudieron marcar las mascotas creadas sin cuenta:', err);
  }
}

/**
 * Al iniciar sesión, aparta las mascotas creadas sin cuenta antes de que la nube reemplace la caché local.
 * Si una subida anterior quedó a medias, devuelve esa misma copia.
 */
export function takeGuestClaim(uid: string): GuestClaim | null {
  const pending = readJson<GuestClaim | null>(guestClaimKey(uid), null);
  const ids = new Set(readList<string>(GUEST_PET_IDS_KEY));
  if (ids.size === 0) return pending;

  const own = <T extends { petId: string }>(key: string) => readList<T>(key).filter(item => ids.has(item.petId));
  const claim: GuestClaim = {
    uid,
    pets: [...(pending?.pets || []), ...readList<PetProfile>('nutripet_local_pets_v2').filter(p => ids.has(p.id))],
    medicalRecords: [...(pending?.medicalRecords || []), ...own<MedicalRecord>('nutripet_local_records_v2')],
    reminders: [...(pending?.reminders || []), ...own<Reminder>('nutripet_local_reminders_v2')],
    weightLogs: [...(pending?.weightLogs || []), ...own<WeightLog>('nutripet_local_weights_v2')],
    bathLogs: [...(pending?.bathLogs || []), ...own<BathLog>('nutripet_local_baths_v2')]
  };
  saveGuestClaim(claim);
  localStorage.removeItem(GUEST_PET_IDS_KEY);
  return claim.pets.length > 0 ? claim : null;
}

/** Guarda lo que falte por subir, o borra la copia si ya no queda nada. */
export function saveGuestClaim(claim: GuestClaim): void {
  if (claim.pets.length > 0) localStorage.setItem(guestClaimKey(claim.uid), JSON.stringify(claim));
  else clearGuestData(claim.uid, false);
}

/** Al borrar la cuenta se elimina también cualquier copia pendiente. */
export function clearGuestData(uid: string, includeIds = true): void {
  localStorage.removeItem(guestClaimKey(uid));
  if (includeIds) localStorage.removeItem(GUEST_PET_IDS_KEY);
}

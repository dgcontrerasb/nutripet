import React, { useState, useEffect, useRef } from 'react';
import { Download, Loader2, RefreshCw, Search, Star, X } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { usePets } from '../context/PetContext';
import { UserSubscription, SubscriptionTier } from '../types';
import { BTN, BTN_LINE, CARD, Dialog, Field, H2, INPUT, LINK, LIST, Segmented } from './salud/ui';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const USERS_PER_PAGE = 10;
const USER_COLUMNS = 'lg:grid lg:grid-cols-[minmax(0,1fr)_10.5rem_10.5rem_9.5rem_7rem_8.5rem] lg:items-center lg:gap-x-4';

interface UserSummary {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  trialStartDate?: string;
  trialStartedAt?: number | string;
  subscription?: UserSubscription;
  createdAt?: string | number;
  updatedAt?: string | number;
}

const ADMIN_EMAIL = 'dgcontrerasb@gmail.com';
const DAY_MS = 24 * 60 * 60 * 1000;
const TRIAL_DURATION_MS = 15 * DAY_MS;

type UserCategory = 'pro' | 'trial' | 'free';
type ProKind = 'paid' | 'manual' | 'owner';
type FreeReason = 'basic' | 'trial_expired' | 'pro_expired';

interface UserClassification {
  category: UserCategory;
  proKind: ProKind | null;
  freeReason: FreeReason | null;
  isManual: boolean;
  isOwner: boolean;
  trialStartMs: number | null;
  validUntilMs: number | null;
  daysRemaining: number | null;
  statusLabel: string;
  planLabel: string;
  validityLabel: string;
}

function toTimestampMs(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
      ? `${trimmed}T23:59:59.999`
      : trimmed;
    const parsed = Date.parse(normalized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }
  if (typeof value === 'object' && value !== null && 'toMillis' in value) {
    const toMillis = (value as { toMillis?: () => number }).toMillis;
    if (typeof toMillis === 'function') {
      const parsed = toMillis.call(value);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    }
  }
  return null;
}

function formatShortDate(ms: number | null): string {
  if (!ms) return 'N/A';
  return new Date(ms).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function classifyUser(user: UserSummary, nowMs: number = Date.now()): UserClassification {
  const sub = user.subscription;
  const emailLower = (user.email || '').toLowerCase().trim();
  const isOwner = emailLower === ADMIN_EMAIL || Boolean(sub?.planName?.toLowerCase().includes('propietario'));
  const isManual = !isOwner && Boolean(
    sub?.isManual ||
    sub?.planName?.toLowerCase().includes('manual') ||
    user.uid.startsWith('manual_')
  );

  const trialStartMs =
    toTimestampMs(user.trialStartedAt) ??
    toTimestampMs(user.trialStartDate) ??
    toTimestampMs(sub?.trialStartedAt) ??
    toTimestampMs(sub?.trialStartDate);

  const rawValidUntilMs = toTimestampMs(sub?.validUntil);
  const isProTier = sub?.tier === 'pro_monthly' || sub?.tier === 'pro_annual';
  const isProActive = Boolean(
    sub &&
    isProTier &&
    sub.status === 'active' &&
    (isOwner || rawValidUntilMs === null || rawValidUntilMs > nowMs)
  );

  if (isProActive && sub) {
    const proKind: ProKind = isOwner ? 'owner' : isManual ? 'manual' : 'paid';
    const daysRemaining = rawValidUntilMs !== null
      ? Math.max(0, Math.ceil((rawValidUntilMs - nowMs) / DAY_MS))
      : null;

    const basePlanName = sub.tier === 'pro_annual' ? 'Plan Pro Anual' : 'Plan Pro Mensual';
    const planLabel =
      proKind === 'owner'
        ? `${basePlanName} (Propietario)`
        : proKind === 'manual'
        ? `${basePlanName} (Manual)`
        : basePlanName;

    return {
      category: 'pro',
      proKind,
      freeReason: null,
      isManual,
      isOwner,
      trialStartMs,
      validUntilMs: rawValidUntilMs,
      daysRemaining,
      statusLabel:
        proKind === 'owner'
          ? 'Propietario'
          : proKind === 'manual'
          ? 'Plan Pro · Manual'
          : 'Plan Pro',
      planLabel,
      validityLabel: rawValidUntilMs ? `Vence ${formatShortDate(rawValidUntilMs)}` : 'Activa',
    };
  }

  const trialEndMs =
    sub?.tier === 'trial' && rawValidUntilMs !== null
      ? rawValidUntilMs
      : trialStartMs !== null
      ? trialStartMs + TRIAL_DURATION_MS
      : null;

  const isTrialCandidate =
    sub?.tier === 'trial' ||
    ((!sub || sub.tier === 'free') && trialStartMs !== null);

  if (isTrialCandidate && trialEndMs !== null && trialEndMs > nowMs) {
    const daysRemaining = Math.max(1, Math.ceil((trialEndMs - nowMs) / DAY_MS));
    return {
      category: 'trial',
      proKind: null,
      freeReason: null,
      isManual,
      isOwner,
      trialStartMs,
      validUntilMs: trialEndMs,
      daysRemaining,
      statusLabel: `Prueba gratuita (${daysRemaining}d)`,
      planLabel: 'Prueba gratuita (15 días)',
      validityLabel: `Vence ${formatShortDate(trialEndMs)}`,
    };
  }

  const freeReason: FreeReason = isProTier
    ? 'pro_expired'
    : trialEndMs !== null
    ? 'trial_expired'
    : 'basic';

  const expiredAtMs = freeReason === 'pro_expired' ? rawValidUntilMs : trialEndMs;

  return {
    category: 'free',
    proKind: null,
    freeReason,
    isManual,
    isOwner,
    trialStartMs,
    validUntilMs: expiredAtMs,
    daysRemaining: 0,
    statusLabel:
      freeReason === 'trial_expired'
        ? 'Prueba vencida'
        : freeReason === 'pro_expired'
        ? 'Pro vencido'
        : 'Gratuito',
    planLabel:
      freeReason === 'trial_expired'
        ? 'Prueba gratuita (15 días)'
        : freeReason === 'pro_expired'
        ? (sub?.tier === 'pro_annual' ? 'Plan Pro Anual' : 'Plan Pro Mensual')
        : 'Plan Gratuito',
    validityLabel: expiredAtMs ? `Venció ${formatShortDate(expiredAtMs)}` : 'Sin fecha registrada',
  };
}

interface FeedbackItem {
  id: string;
  userName?: string;
  userEmail?: string;
  rating: number;
  category?: string;
  comment: string;
  device?: string;
  createdAt?: any;
}

const DANGER = 'inline-flex min-h-11 items-center text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac] underline underline-offset-4 cursor-pointer disabled:opacity-50';

const FEEDBACK_TOPICS: Record<string, string> = {
  general: 'Opinión general',
  feature: 'Una idea',
  recipe: 'Porciones',
  bug: 'Algo falla'
};

/** Estado de la cuenta: punto de color y texto, para no depender solo del color. */
const Status: React.FC<{ info: UserClassification }> = ({ info }) => (
  <span className="inline-flex items-center gap-2 text-sm font-bold text-stone-900 dark:text-stone-100">
    <span
      aria-hidden="true"
      className={`h-2.5 w-2.5 shrink-0 rounded-full ${info.category === 'pro' ? 'bg-[#1f7a4d]' : info.category === 'trial' ? 'bg-[#e0a21b]' : 'bg-stone-400'}`}
    />
    {info.statusLabel}
  </span>
);

interface EditSubscriptionModalProps {
  user: UserSummary;
  onClose: () => void;
  onSave: (newSub: UserSubscription) => Promise<void>;
}

const EditSubscriptionModal: React.FC<EditSubscriptionModalProps> = ({ user, onClose, onSave }) => {
  const [plan, setPlan] = useState<SubscriptionTier>(user.subscription?.tier || 'pro_monthly');
  const [days, setDays] = useState<number>(user.subscription?.tier === 'pro_annual' ? 420 : 60);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    const validUntilDate = new Date();
    validUntilDate.setDate(validUntilDate.getDate() + days);
    
    const newSub: UserSubscription = {
      tier: plan,
      status: 'active',
      planName: plan === 'pro_annual' ? 'NutriPet Pro Anual' : 'NutriPet Pro Mensual',
      startDate: new Date().toISOString(),
      validUntil: validUntilDate.toISOString().split('T')[0],
      autoRenew: false,
      isManual: true,
      includeInRevenue: user.subscription?.includeInRevenue || false
    };

    await onSave(newSub);
    setIsSaving(false);
    onClose();
  };

  return (
    <Dialog
      title="Editar plan"
      subtitle={user.email}
      onClose={onClose}
      isEn={false}
      footer={
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className={`${BTN_LINE} min-h-12!`}>Cancelar</button>
          <button type="button" onClick={handleSave} disabled={isSaving} className={BTN}>{isSaving ? 'Guardando…' : 'Guardar'}</button>
        </div>
      }
    >
      <Field label="Plan">
        <select
          value={plan}
          onChange={(e) => {
            const val = e.target.value as SubscriptionTier;
            setPlan(val);
            setDays(val === 'pro_annual' ? 420 : 60);
          }}
          className={INPUT}
        >
          <option value="pro_monthly">Mensual (60 días)</option>
          <option value="pro_annual">Anual (420 días)</option>
        </select>
      </Field>
      <Field label="Días desde hoy" hint={`Vence el ${formatShortDate(Date.now() + days * DAY_MS)}`}>
        <input type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} className={INPUT} />
      </Field>
    </Dialog>
  );
};

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({ isOpen, onClose }) => {
  const { user } = usePets();
  
  const isEmailAdmin = user?.email?.toLowerCase() === ADMIN_EMAIL;

  const [activeAdminTab, setActiveAdminTab] = useState<'users' | 'feedback' | 'manual'>('users');
  const [usersList, setUsersList] = useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterType, setFilterType] = useState<'all' | 'paying' | 'trial' | 'free'>('all');

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState<boolean>(false);
  const [deletingFeedbackId, setDeletingFeedbackId] = useState<string | null>(null);

  const [manualEmail, setManualEmail] = useState<string>('');
  const [manualPlan, setManualPlan] = useState<SubscriptionTier>('pro_monthly');
  const [manualDays, setManualDays] = useState<number>(60);
  const [manualSuccessMsg, setManualSuccessMsg] = useState<string | null>(null);
  const [isActivatingManual, setIsActivatingManual] = useState<boolean>(false);
  const [manualIncludeInRevenue, setManualIncludeInRevenue] = useState<boolean>(false);
  const [deletingUid, setDeletingUid] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const listRef = useRef<HTMLDivElement>(null);
  const [editingUser, setEditingUser] = useState<UserSummary | null>(null);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const [lastFeedbackFetchTime, setLastFeedbackFetchTime] = useState<number>(0);

  // Consulta controlada para costo cero: solo lee cuando es necesario o el admin lo pide explícitamente
  const fetchUsers = async (forceRefresh = false) => {
    if (!forceRefresh && usersList.length > 0 && Date.now() - lastFetchTime < 10 * 60 * 1000) {
      return;
    }

    if (!user) {
      setLoadError('Debes iniciar sesión con tu cuenta de Google para acceder al panel.');
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    try {
      const usersColRef = collection(db, 'users');
      const snapshot = await getDocs(usersColRef);
      
      const rawUsers: UserSummary[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        let docEmail = data.email;
        if (!docEmail && docSnap.id.startsWith('manual_')) {
          docEmail = docSnap.id.replace('manual_', '').replace(/_/g, '.').replace(/\.com$/, '@gmail.com');
        }
        if (docEmail) {
          const isThisAdmin = docEmail.toLowerCase().trim() === ADMIN_EMAIL;
          const isDocManual = Boolean(docSnap.id.startsWith('manual_') || data.subscription?.isManual);
          
          rawUsers.push({
            uid: docSnap.id,
            email: docEmail,
            displayName: isThisAdmin
              ? (data.displayName || 'Geovanny Contreras (Propietario)')
              : (data.displayName || (isDocManual ? 'Cliente Activado Manual' : 'Usuario NutriPet')),
            photoURL: data.photoURL,
            trialStartDate: isThisAdmin ? undefined : data.trialStartDate,
            trialStartedAt: isThisAdmin ? undefined : (data.trialStartedAt ?? data.subscription?.trialStartedAt),
            subscription: isThisAdmin ? {
              tier: 'pro_annual',
              status: 'active',
              planName: 'NutriPet Pro Anual (Propietario)',
              validUntil: '2030-12-31'
            } : data.subscription,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          });

          if (isThisAdmin && (!data.subscription || data.subscription.tier !== 'pro_annual' || data.subscription.validUntil !== '2030-12-31')) {
            setDoc(doc(db, 'users', docSnap.id), {
              subscription: {
                tier: 'pro_annual',
                status: 'active',
                planName: 'NutriPet Pro Anual (Propietario)',
                validUntil: '2030-12-31'
              },
              trialStartDate: null,
              trialEndsAt: null,
              updatedAt: new Date().toISOString()
            }, { merge: true }).catch(err => console.error('Error auto-reparando suscripción admin:', err));
          }
        }
      });

      const userMap = new Map<string, UserSummary>();

      for (const item of rawUsers) {
        const key = item.email.toLowerCase().trim();
        if (!userMap.has(key)) {
          userMap.set(key, item);
        } else {
          const existing = userMap.get(key)!;
          const isExistingManual = existing.uid.startsWith('manual_');
          const isItemManual = item.uid.startsWith('manual_');

          const existingClass = classifyUser(existing);
          const itemClass = classifyUser(item);
          const categoryPriority: Record<UserCategory, number> = { pro: 3, trial: 2, free: 1 };

          const chosenUid = (!isItemManual && isExistingManual) ? item.uid : existing.uid;
          const chosenDisplayName =
            item.displayName && item.displayName !== 'Usuario NutriPet' && item.displayName !== 'Cliente Activado Manual'
              ? item.displayName
              : existing.displayName;
          const chosenPhoto = item.photoURL || existing.photoURL;

          let chosenSub = existing.subscription;
          if (categoryPriority[itemClass.category] > categoryPriority[existingClass.category]) {
            chosenSub = item.subscription;
          } else if (item.subscription && !existing.subscription) {
            chosenSub = item.subscription;
          }

          const mergedUser: UserSummary = {
            uid: chosenUid,
            email: item.email,
            displayName: chosenDisplayName,
            photoURL: chosenPhoto,
            trialStartDate: existing.trialStartDate || item.trialStartDate,
            trialStartedAt: existing.trialStartedAt ?? item.trialStartedAt,
            subscription: chosenSub,
            createdAt: existing.createdAt || item.createdAt,
            updatedAt: item.updatedAt || existing.updatedAt
          };

          userMap.set(key, mergedUser);
        }
      }

      const loaded = Array.from(userMap.values());

      if (loaded.length === 0 && user) {
        loaded.push({
          uid: user.uid,
          email: user.email || ADMIN_EMAIL,
          displayName: user.displayName || 'Administrador',
          photoURL: user.photoURL || undefined,
          trialStartDate: new Date().toISOString(),
          subscription: {
            tier: 'pro_annual',
            status: 'active',
            planName: 'NutriPet Pro Anual (Propietario)',
            validUntil: '2030-12-31'
          }
        });
      }

      setUsersList(loaded);
      setLastFetchTime(Date.now());
    } catch (err: any) {
      console.error('Error cargando usuarios:', err);
      setLoadError('Error conectando a Firestore: ' + (err.message || 'Error desconocido'));
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFeedbacks = async (forceRefresh = false) => {
    if (!forceRefresh && feedbackList.length > 0 && Date.now() - lastFeedbackFetchTime < 3 * 60 * 1000) {
      return;
    }

    setLoadingFeedback(true);
    try {
      const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      const items: FeedbackItem[] = [];
      snap.forEach((d) => {
        items.push({ id: d.id, ...d.data() } as FeedbackItem);
      });
      setFeedbackList(items);
      setLastFeedbackFetchTime(Date.now());
    } catch (e) {
      console.error('Error cargando feedbacks:', e);
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleDeleteFeedback = async (id: string) => {
    if (!window.confirm('¿Deseas eliminar permanentemente este comentario de la base de datos?')) {
      return;
    }

    setDeletingFeedbackId(id);
    try {
      await deleteDoc(doc(db, 'feedbacks', id));
      setFeedbackList((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Error al eliminar feedback:', err);
      alert('Error al intentar eliminar el comentario.');
    } finally {
      setDeletingFeedbackId(null);
    }
  };

  useEffect(() => {
    if (isOpen && user && isEmailAdmin) {
      if (activeAdminTab === 'users' || activeAdminTab === 'manual') {
        fetchUsers(false);
      } else {
        fetchFeedbacks(false);
      }
    }
  }, [isOpen, user, isEmailAdmin, activeAdminTab]);

  // La página de atrás no se mueve mientras el panel está abierto
  useEffect(() => {
    if (!isOpen || !isEmailAdmin) return;
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
    };
  }, [isOpen, isEmailAdmin]);

  if (!isOpen) return null;

  if (!isEmailAdmin) {
    return (
      <Dialog title="Solo para el administrador" onClose={onClose} isEn={false} footer={<button type="button" onClick={onClose} className={`${BTN} w-full`}>Cerrar</button>}>
        <p className="text-base leading-snug text-stone-700 dark:text-stone-300">Esta cuenta no tiene acceso a este panel.</p>
      </Dialog>
    );
  }

  // Exportar a CSV (Excel compatible)
  const exportToCSV = () => {
    const headers = ['Email', 'Nombre', 'Estado', 'Plan', 'Vigencia', 'Tipo', 'Última Actividad'];
    const nowMs = Date.now();
    const rows = usersList.map(u => {
      const info = classifyUser(u, nowMs);
      const updatedMs = toTimestampMs(u.updatedAt);

      return [
        u.email,
        u.displayName || '',
        info.statusLabel,
        info.planLabel,
        info.validityLabel,
        info.isOwner ? 'Propietario' : info.isManual ? 'Manual' : 'Orgánica',
        updatedMs ? formatShortDate(updatedMs) : ''
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `nutripet_usuarios_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleEditSubscription = async (newSub: UserSubscription) => {
    if (!editingUser) return;
    
    try {
      await updateDoc(doc(db, 'users', editingUser.uid), {
        subscription: newSub,
        updatedAt: new Date().toISOString()
      });
      
      await fetchUsers(true);
      setEditingUser(null);
      alert('Suscripción actualizada exitosamente');
    } catch (err: any) {
      console.error('Error al editar suscripción:', err);
      alert('Error: ' + err.message);
    }
  };

  // Clasificación única y consistente de todos los usuarios (Pro activo / Prueba 15d / Gratuito)
  const nowMs = Date.now();
  const classifiedUsers = usersList.map((u) => ({
    user: u,
    info: classifyUser(u, nowMs),
  }));

  const proUsers = classifiedUsers.filter(({ info }) => info.category === 'pro');
  const trialUsers = classifiedUsers.filter(({ info }) => info.category === 'trial');
  const freeUsers = classifiedUsers.filter(({ info }) => info.category === 'free');

  const paidProCount = proUsers.filter(({ info }) => info.proKind === 'paid').length;
  const manualProCount = proUsers.filter(({ info }) => info.proKind === 'manual').length;
  const ownerProCount = proUsers.filter(({ info }) => info.proKind === 'owner').length;

  const eligiblePayingSubscribers = proUsers
    .filter(({ user: u, info }) => {
      const sub = u.subscription;
      if (!sub || info.isOwner) return false;
      if (info.isManual && !sub.includeInRevenue) return false;
      return true;
    })
    .map(({ user: u }) => u);

  const isUsdTransaction = (sub: UserSubscription) => {
    const gateway = (
      (sub as any).paymentProvider ||
      (sub as any).gateway ||
      (sub as any).paymentGateway ||
      ''
    ).toLowerCase();
    const currency = ((sub as any).currency || '').toUpperCase();
    const planName = (sub.planName || '').toLowerCase();
    return gateway === 'paypal' || currency === 'USD' || planName.includes('paypal') || planName.includes('usd');
  };

  const copMonthlySubscribers = eligiblePayingSubscribers.filter(u => u.subscription?.tier === 'pro_monthly' && !isUsdTransaction(u.subscription!));
  const copAnnualSubscribers = eligiblePayingSubscribers.filter(u => u.subscription?.tier === 'pro_annual' && !isUsdTransaction(u.subscription!));

  const usdMonthlySubscribers = eligiblePayingSubscribers.filter(u => u.subscription?.tier === 'pro_monthly' && isUsdTransaction(u.subscription!));
  const usdAnnualSubscribers = eligiblePayingSubscribers.filter(u => u.subscription?.tier === 'pro_annual' && isUsdTransaction(u.subscription!));

  const totalRevenueCop = (copMonthlySubscribers.length * 9900) + (copAnnualSubscribers.length * 69900);
  const totalRevenueUsd = (usdMonthlySubscribers.length * 2.99) + (usdAnnualSubscribers.length * 19.99);

  const proBreakdownParts: string[] = [`${paidProCount} pago`];
  if (manualProCount > 0) proBreakdownParts.push(`${manualProCount} manual`);
  if (ownerProCount > 0) proBreakdownParts.push(`${ownerProCount} propietario`);

  // Filtros reactivos en memoria (0 consultas a Firestore)
  const filteredUsers = classifiedUsers.filter(({ user: u, info }) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.displayName && u.displayName.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === 'paying') return info.category === 'pro';
    if (filterType === 'trial') return info.category === 'trial';
    if (filterType === 'free') return info.category === 'free';
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filteredUsers.length / USERS_PER_PAGE));
  const currentPage = Math.min(page, pageCount);
  const firstOnPage = (currentPage - 1) * USERS_PER_PAGE;
  const usersOnPage = filteredUsers.slice(firstOnPage, firstOnPage + USERS_PER_PAGE);
  const goToPage = (next: number) => {
    setPage(next);
    listRef.current?.scrollIntoView({ block: 'start' });
  };

  const handleManualActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualEmail.trim()) return;

    setIsActivatingManual(true);
    setManualSuccessMsg(null);

    try {
      const emailLower = manualEmail.trim().toLowerCase();
      const targetUser = usersList.find(u => u.email.toLowerCase() === emailLower);

      const validUntilDate = new Date();
      validUntilDate.setDate(validUntilDate.getDate() + manualDays);
      const validUntilStr = validUntilDate.toISOString().split('T')[0];

      const newSub: UserSubscription = {
        tier: manualPlan,
        status: 'active',
        planName: manualPlan === 'pro_annual' ? 'NutriPet Pro Anual (Activación Manual)' : 'NutriPet Pro Mensual (Activación Manual)',
        startDate: new Date().toISOString(),
        validUntil: validUntilStr,
        autoRenew: false,
        isManual: true,
        includeInRevenue: manualIncludeInRevenue,
      };

      if (targetUser) {
        const userRef = doc(db, 'users', targetUser.uid);
        await updateDoc(userRef, {
          subscription: newSub,
          updatedAt: new Date().toISOString()
        });
      } else {
        const customId = `manual_${emailLower.replace(/[^a-z0-9]/g, '_')}`;
        const userRef = doc(db, 'users', customId);
        await setDoc(userRef, {
          uid: customId,
          email: emailLower,
          displayName: 'Cliente Activado Manual',
          subscription: newSub,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }

      setManualSuccessMsg(`¡Suscripción Pro otorgada exitosamente a ${emailLower} hasta el ${validUntilStr}!`);
      setManualEmail('');
      setManualIncludeInRevenue(false);
      await fetchUsers(true);
      setTimeout(() => setManualSuccessMsg(null), 5000);
    } catch (err: any) {
      console.error('Error al activar usuario manual:', err);
      alert('Error activando usuario: ' + (err.message || 'Error desconocido'));
    } finally {
      setIsActivatingManual(false);
    }
  };

  const handleDeleteManualUser = async (targetUser: UserSummary) => {
    const sub = targetUser.subscription;
    const isManual = Boolean(sub?.isManual || sub?.planName?.toLowerCase().includes('manual') || targetUser.uid.startsWith('manual_'));

    if (!isManual) {
      alert('Restricción de Seguridad: Solo puedes eliminar usuarios cuya suscripción fue creada o activada manualmente.');
      return;
    }

    if (!confirm(`¿Estás seguro de eliminar permanentemente la activación manual de "${targetUser.email}"?`)) {
      return;
    }

    setDeletingUid(targetUser.uid);
    try {
      if (targetUser.uid.startsWith('manual_')) {
        await deleteDoc(doc(db, 'users', targetUser.uid));
      } else {
        // Cuenta real: solo se retira el Pro manual, sin borrar el perfil de la persona
        await updateDoc(doc(db, 'users', targetUser.uid), {
          isPro: false,
          subscription: { tier: 'free', status: 'active', planName: 'Plan Gratuito' },
          updatedAt: new Date().toISOString()
        });
      }
      await fetchUsers(true);
      alert(`El registro manual de ${targetUser.email} ha sido eliminado correctamente.`);
    } catch (err: any) {
      console.error('Error al eliminar usuario manual:', err);
      alert('Error al eliminar usuario: ' + (err.message || 'Error de conexión'));
    } finally {
      setDeletingUid(null);
    }
  };

  const manualCount = usersList.filter(u => u.uid.startsWith('manual_')).length;
  const kpis: Array<[string, React.ReactNode, string]> = [
    ['Usuarios', usersList.length, `${usersList.length - manualCount} normales · ${manualCount} a mano`],
    ['Con plan Pro', proUsers.length, proBreakdownParts.join(' · ')],
    ['En prueba gratis', trialUsers.length, `${usersList.length > 0 ? Math.round((trialUsers.length / usersList.length) * 100) : 0} % del total · ${freeUsers.length} sin Pro`],
    ['Ingresos', `$${totalRevenueCop.toLocaleString('es-CO')}`, `COP por Wompi · más $${totalRevenueUsd.toFixed(2)} USD por PayPal`]
  ];
  const isBusy = activeAdminTab === 'feedback' ? loadingFeedback : isLoading;
  const loadingRow = (
    <p role="status" className="flex items-center gap-3 py-8 text-base text-stone-700 dark:text-stone-300">
      <Loader2 className="h-5 w-5 animate-spin" />
      Cargando…
    </p>
  );

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="admin-title" className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#f4efe6] dark:bg-[#1c241f] no-print">
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-10 pt-4 sm:px-8 sm:pt-8">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 id="admin-title" className="font-heading text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100 sm:text-4xl">Panel de administrador</h1>
            <p className="mt-1 text-sm text-stone-600 dark:text-stone-400 sm:text-base">Usuarios, planes y opiniones</p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => (activeAdminTab === 'feedback' ? fetchFeedbacks(true) : fetchUsers(true))}
              disabled={isBusy}
              aria-label="Actualizar"
              className={`${BTN_LINE} disabled:opacity-50`}
            >
              <RefreshCw className={`h-4 w-4 ${isBusy ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="flex h-11 w-11 items-center justify-center rounded-full text-stone-800 dark:text-stone-200 cursor-pointer hover:bg-stone-900/5 dark:hover:bg-white/10">
              <X className="h-6 w-6" />
            </button>
          </div>
        </header>

        {loadError && <p role="alert" className="text-sm font-bold text-[#c0281f] dark:text-[#ffb4ac]">{loadError}</p>}

        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map(([label, value, detail]) => (
            <div key={label} className={`${CARD} min-w-0 p-4 sm:p-5`}>
              <dt className="text-sm font-bold text-stone-700 dark:text-stone-300">{label}</dt>
              <dd className="mt-1 font-heading text-2xl font-extrabold leading-tight text-stone-900 dark:text-stone-100 break-words sm:text-3xl">{value}</dd>
              <dd className="mt-1 text-sm leading-snug text-stone-600 dark:text-stone-400">{detail}</dd>
            </div>
          ))}
        </dl>

        <Segmented<'users' | 'manual' | 'feedback'>
          value={activeAdminTab}
          onChange={setActiveAdminTab}
          label="Secciones"
          options={[['users', 'Usuarios'], ['manual', 'Activar Pro'], ['feedback', 'Opiniones']]}
        />

        {activeAdminTab === 'users' && (
          <section className="space-y-4">
            <div className="flex gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">Buscar por correo o nombre</span>
                <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-500" aria-hidden="true" />
                <input type="search" placeholder="Correo o nombre" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} className={`${INPUT} pl-11!`} />
              </label>
              <button type="button" onClick={exportToCSV} aria-label="Descargar lista para Excel" className={`${BTN_LINE} min-h-12! shrink-0`}>
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Descargar para Excel</span>
              </button>
            </div>

            <div role="group" aria-label="Filtrar por plan" className="flex flex-wrap gap-2">
              {([
                ['all', 'Todos', usersList.length],
                ['paying', 'Pro', proUsers.length],
                ['trial', 'En prueba', trialUsers.length],
                ['free', 'Sin Pro', freeUsers.length]
              ] as const).map(([id, label, count]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filterType === id}
                  onClick={() => { setFilterType(id); setPage(1); }}
                  className={`min-h-11 rounded-full border px-4 text-sm font-bold cursor-pointer ${
                    filterType === id
                      ? 'border-stone-900 bg-stone-900 text-white dark:border-stone-100 dark:bg-stone-100 dark:text-stone-900'
                      : 'border-stone-400/70 text-stone-800 hover:border-stone-900 dark:border-stone-600 dark:text-stone-200 dark:hover:border-stone-200'
                  }`}
                >
                  {label} {count}
                </button>
              ))}
            </div>

            {isLoading ? loadingRow : filteredUsers.length === 0 ? (
              <p className="py-8 text-base text-stone-700 dark:text-stone-300">No hay usuarios con esa búsqueda.</p>
            ) : (
              <div ref={listRef} className="scroll-mt-4 space-y-3">
                <div className={`${CARD} px-4 sm:px-6`}>
                  <div aria-hidden="true" className={`hidden border-b border-stone-300 py-3 text-sm font-bold text-stone-600 dark:border-stone-700 dark:text-stone-400 ${USER_COLUMNS}`}>
                    <span>Usuario</span><span>Estado</span><span>Plan</span><span>Vigencia</span><span>Registro</span><span />
                  </div>
                  <ul className={LIST}>
                    {usersOnPage.map(({ user: u, info }) => {
                      const registered = toTimestampMs(u.createdAt) ?? toTimestampMs(u.updatedAt);
                      return (
                        <li key={u.uid} className={`flex flex-wrap items-center gap-x-4 gap-y-1 py-3 ${USER_COLUMNS}`}>
                          <div className="min-w-0 basis-full">
                            <p className="text-base font-bold leading-snug text-stone-900 dark:text-stone-100 break-words">{u.displayName || 'Usuario NutriPet'}</p>
                            <p className="text-sm text-stone-600 dark:text-stone-400 [overflow-wrap:anywhere]">{u.email}</p>
                          </div>
                          <Status info={info} />
                          <p className="text-sm text-stone-700 dark:text-stone-300">
                            {info.planLabel}{u.subscription?.autoRenew ? ' · se renueva' : ''}
                          </p>
                          <p className="text-sm text-stone-700 dark:text-stone-300">{info.validityLabel}</p>
                          <p className="text-sm text-stone-700 dark:text-stone-300">
                            <span className="lg:sr-only">Registro: </span>{registered ? formatShortDate(registered) : 'Sin fecha'}
                          </p>
                          <div className="flex items-center gap-x-4 lg:justify-end">
                            {info.isManual && (
                              <>
                                <button type="button" onClick={() => setEditingUser(u)} className={LINK}>Editar</button>
                                <button type="button" onClick={() => handleDeleteManualUser(u)} disabled={deletingUid === u.uid} className={DANGER}>Quitar Pro</button>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <nav aria-label="Páginas de usuarios" className="flex flex-wrap items-center justify-between gap-3">
                  <p role="status" className="text-sm text-stone-700 dark:text-stone-300">
                    {firstOnPage + 1} a {firstOnPage + usersOnPage.length} de {filteredUsers.length}
                  </p>
                  {pageCount > 1 && (
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1} className={`${BTN_LINE} disabled:opacity-40`}>Anterior</button>
                      <span className="text-sm font-bold text-stone-900 dark:text-stone-100">{currentPage} / {pageCount}</span>
                      <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === pageCount} className={`${BTN_LINE} disabled:opacity-40`}>Siguiente</button>
                    </div>
                  )}
                </nav>
              </div>
            )}
          </section>
        )}

        {activeAdminTab === 'manual' && (
          <form onSubmit={handleManualActivation} className={`${CARD} max-w-2xl space-y-5 p-4 sm:p-6`}>
            <div>
              <h2 className={H2}>Activar Pro a mano</h2>
              <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">Para quien te pagó por otro medio o para un regalo.</p>
            </div>
            <Field label="Correo de la persona">
              <input type="email" required placeholder="ejemplo@correo.com" value={manualEmail} onChange={(e) => setManualEmail(e.target.value)} className={INPUT} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Plan">
                <select
                  value={manualPlan}
                  onChange={(e) => {
                    const val = e.target.value as SubscriptionTier;
                    setManualPlan(val);
                    setManualDays(val === 'pro_annual' ? 420 : 60);
                  }}
                  className={INPUT}
                >
                  <option value="pro_monthly">Mensual (60 días)</option>
                  <option value="pro_annual">Anual (420 días)</option>
                </select>
              </Field>
              <Field label="Días desde hoy" hint={`Vence el ${formatShortDate(Date.now() + manualDays * DAY_MS)}`}>
                <input type="number" value={manualDays} onChange={(e) => setManualDays(Number(e.target.value))} className={INPUT} />
              </Field>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-bold leading-snug text-stone-800 dark:text-stone-200">
              <input type="checkbox" checked={manualIncludeInRevenue} onChange={(e) => setManualIncludeInRevenue(e.target.checked)} className="h-6 w-6 shrink-0 accent-[#1f7a4d]" />
              Me pagó: súmalo a los ingresos
            </label>
            {manualSuccessMsg && <p role="status" className="text-sm font-bold text-[#1f7a4d] dark:text-[#7fd3a6]">{manualSuccessMsg}</p>}
            <button type="submit" disabled={isActivatingManual} className={`${BTN} w-full min-h-14! sm:w-auto sm:min-w-52`}>
              {isActivatingManual ? 'Activando…' : 'Activar Pro'}
            </button>
          </form>
        )}

        {activeAdminTab === 'feedback' && (
          loadingFeedback ? loadingRow : feedbackList.length === 0 ? (
            <p className="py-8 text-base text-stone-700 dark:text-stone-300">Aún no hay opiniones.</p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {feedbackList.map((fb) => (
                <li key={fb.id} className={`${CARD} flex min-w-0 flex-col p-4 sm:p-5`}>
                  <div className="flex items-center justify-between gap-3">
                    <span role="img" aria-label={`${fb.rating} de 5 estrellas`} className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`h-5 w-5 ${star <= fb.rating ? 'fill-[#f2b632] text-[#d9981a]' : 'text-stone-400 dark:text-stone-600'}`} strokeWidth={1.5} />
                      ))}
                    </span>
                    {fb.category && <span className="text-sm font-bold text-stone-700 dark:text-stone-300">{FEEDBACK_TOPICS[fb.category] ?? fb.category}</span>}
                  </div>
                  <p className="mt-3 flex-1 text-base leading-snug text-stone-900 dark:text-stone-100 break-words">{fb.comment}</p>
                  <div className="mt-3 flex items-end justify-between gap-3 border-t border-stone-900/10 pt-2 dark:border-white/10">
                    <div className="min-w-0 text-sm text-stone-600 dark:text-stone-400">
                      <p className="font-bold text-stone-800 dark:text-stone-200 break-words">{fb.userName || 'Sin nombre'}</p>
                      <p className="[overflow-wrap:anywhere]">{fb.userEmail || 'Sin correo'}</p>
                      {toTimestampMs(fb.createdAt) && <p>{formatShortDate(toTimestampMs(fb.createdAt))}</p>}
                    </div>
                    <button type="button" onClick={() => handleDeleteFeedback(fb.id)} disabled={deletingFeedbackId === fb.id} className={`${DANGER} shrink-0`}>Borrar</button>
                  </div>
                </li>
              ))}
            </ul>
          )
        )}

        {editingUser && (
          <EditSubscriptionModal user={editingUser} onClose={() => setEditingUser(null)} onSave={handleEditSubscription} />
        )}
      </div>
    </div>
  );
};

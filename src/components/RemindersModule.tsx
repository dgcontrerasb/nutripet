import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
  Pill,
  AlertTriangle,
  LayoutList,
  CalendarDays,
  Droplets,
  Info,
  ShieldCheck,
  MessageCircle
} from 'lucide-react';
import { Reminder, BathLog } from '../types';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { RemindersCalendar } from './RemindersCalendar';
import {
  addDaysToDate,
  BathFormState,
  CompletingReminderState,
  computeShieldPillars,
  getLocalDateString,
  getLocalizedDemoReminders,
  getPetAgeInfo,
  getReminderThemeBadge,
  getUrgency,
  inferIntervalDays,
  QuickBathState,
  QuickTemplateState,
  ReminderFormState
} from './reminders/reminderUtils';
import { BiologicalShieldRadar } from './reminders/BiologicalShieldRadar';
import { BathTabSection } from './reminders/BathTabSection';
import { PreventiveProtocolGuide } from './reminders/PreventiveProtocolGuide';
import { ReminderModals } from './reminders/ReminderModals';

export const RemindersModule: React.FC = () => {
  const {
    activePet,
    reminders,
    addReminder,
    toggleReminder,
    deleteReminder,
    clearAllReminders,
    bathLogs,
    addBathLog,
    deleteBathLog
  } = usePets();

  const { lang, isEn } = useLanguage();
  const pet = activePet || DEMO_PET_PROFILE;
  const isDemo = !activePet;
  const effectiveReminders = useMemo(() => {
    if (!isDemo) return reminders;
    return getLocalizedDemoReminders(isEn, lang);
  }, [isDemo, isEn, lang, reminders]);

  const formatDisplayDate = useCallback(
    (dateStr: string) => {
      const [y, m, d] = dateStr.split('-').map(Number);
      if (!y || !m || !d) return dateStr;
      return new Date(y, m - 1, d).toLocaleDateString(isEn ? 'en-US' : 'es-ES', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    },
    [isEn]
  );

  const [activeTab, setActiveTab] = useState<'vaccines' | 'bath' | 'calendar'>('vaccines');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showBathModal, setShowBathModal] = useState<boolean>(false);
  const [showClearAllModal, setShowClearAllModal] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showSyncInfo, setShowSyncInfo] = useState(false);

  const todayStr = useMemo(() => getLocalDateString(), []);

  const [completingReminderState, setCompletingReminderState] = useState<CompletingReminderState | null>(null);
  const [bathForm, setBathForm] = useState<BathFormState>({
    date: getLocalDateString(),
    type: 'routine',
    shampooUsed: '',
    nextBathDays: 21,
    notes: ''
  });
  const [confirmQuickTemplate, setConfirmQuickTemplate] = useState<QuickTemplateState | null>(null);
  const [confirmQuickBath, setConfirmQuickBath] = useState<QuickBathState | null>(null);
  const [form, setForm] = useState<ReminderFormState>({
    type: 'vaccine',
    name: '',
    dueDate: addDaysToDate(getLocalDateString(), 14),
    dosage: '',
    notes: ''
  });

  const isAnyModalOpen = Boolean(
    showAddModal ||
    showBathModal ||
    showClearAllModal ||
    confirmQuickTemplate ||
    confirmQuickBath ||
    completingReminderState
  );

  useEffect(() => {
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isAnyModalOpen]);

  const sortedBathLogs = useMemo(() => {
    return [...bathLogs].sort((a, b) => b.date.localeCompare(a.date));
  }, [bathLogs]);

  const lastBath = sortedBathLogs[0] || null;

  const daysSinceLastBath = useMemo(() => {
    if (!lastBath) return null;
    const [ly, lm, ld] = lastBath.date.split('-').map(Number);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const lastDate = new Date(ly, lm - 1, ld).getTime();
    const curDate = new Date(ty, tm - 1, td).getTime();
    return Math.max(0, Math.floor((curDate - lastDate) / (1000 * 60 * 60 * 24)));
  }, [lastBath, todayStr]);

  const nextBathReminder = useMemo(() => {
    return effectiveReminders.find(r => r.type === 'bath' && !r.completed);
  }, [effectiveReminders]);

  const pendingThresholdStr = useMemo(() => {
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const d = new Date(ty, tm - 1, td + 2);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, [todayStr]);

  const isDueSoonOrOverdue = useCallback(
    (rem: Reminder) => !rem.completed && rem.dueDate <= pendingThresholdStr,
    [pendingThresholdStr]
  );

  const healthReminders = useMemo(() => {
    return effectiveReminders.filter(r => r.type !== 'bath');
  }, [effectiveReminders]);

  const pendingHealthCount = useMemo(() => {
    return healthReminders.filter(isDueSoonOrOverdue).length;
  }, [healthReminders, isDueSoonOrOverdue]);

  const filteredHealthReminders = useMemo(() => {
    return healthReminders.filter(r => {
      if (filter === 'pending') return isDueSoonOrOverdue(r);
      if (filter === 'completed') return r.completed;
      return true;
    });
  }, [healthReminders, filter, isDueSoonOrOverdue]);

  const bathRemindersList = useMemo(() => {
    return effectiveReminders.filter(r => r.type === 'bath');
  }, [effectiveReminders]);

  const filteredBathReminders = useMemo(() => {
    return bathRemindersList.filter(r => {
      if (filter === 'pending') return isDueSoonOrOverdue(r);
      if (filter === 'completed') return r.completed;
      return true;
    });
  }, [bathRemindersList, filter, isDueSoonOrOverdue]);

  const totalOverdue = useMemo(() => {
    return effectiveReminders.filter(r => !r.completed && r.dueDate < todayStr).length;
  }, [effectiveReminders, todayStr]);

  const shieldPillars = useMemo(
    () => computeShieldPillars(effectiveReminders, todayStr),
    [effectiveReminders, todayStr]
  );

  const petAgeInfo = getPetAgeInfo(pet, isEn);

  const handleOpenAddModalWithDate = (dateStr: string) => {
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    setForm(prev => ({ ...prev, dueDate: dateStr }));
    setShowAddModal(true);
  };

  /**
   * CORRECCIÓN MANDATORIA DEL MENSAJE DE WHATSAPP (CERO CUADROS NEGROS)
   * Encapsulado 100% en encodeURIComponent con endpoint directo api.whatsapp.com/send
   */
  const handleSendWhatsAppReminder = (reminder: Reminder) => {
    const message = isEn
      ? `🐾 *NUTRIPET CLINICAL CARE • HEALTH REMINDER*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🩺 *Patient:* ${pet.name} (${pet.type === 'dog' ? 'Canine' : 'Feline'})
💉 *Treatment:* ${reminder.name}
🗓️ *Scheduled Date:* ${formatDisplayDate(reminder.dueDate)}
⚖️ *Dosage / Schedule:* ${reminder.dosage || reminder.notes || '1 booster dose'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛡️ *Care Guidelines:*
• Keep ${pet.name} resting and avoid intense exercise throughout the day.
• For vaccinations, avoid bathing for the next 48 hours.

📲 _Managed via the NutriPet Digital Record_`
      : `🐾 *NUTRIPET CLINICAL CARE • RECORDATORIO DE SALUD*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🩺 *Paciente:* ${pet.name} (${pet.type === 'dog' ? 'Canino' : 'Felino'})
💉 *Tratamiento:* ${reminder.name}
🗓️ *Fecha Programada:* ${formatDisplayDate(reminder.dueDate)}
⚖️ *Dosis / Pauta:* ${reminder.dosage || reminder.notes || '1 aplicación de refuerzo'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛡️ *Pautas de Cuidado:*
• Mantén a ${pet.name} en reposo y evita ejercicio intenso durante el día.
• En caso de vacunas, evitar baños las siguientes 48 horas.

📲 _Gestionado desde el Expediente Digital NutriPet_`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const exportToCalendar = (rem: Reminder) => {
    const title = `[NutriPet] ${rem.name} - ${pet.name}`;
    const details = isEn
      ? `Reminder for ${pet.name}. Dosage: ${rem.dosage || 'N/A'}. ${rem.notes || ''}`.trim()
      : `Recordatorio para ${pet.name}. Dosis: ${rem.dosage || 'N/A'}. ${rem.notes || ''}`.trim();
    const startFormatted = rem.dueDate.replace(/-/g, '');
    const endFormatted = addDaysToDate(rem.dueDate, 1).replace(/-/g, '');

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title,
      dates: `${startFormatted}/${endFormatted}`,
      details,
    });

    window.open(`https://calendar.google.com/calendar/render?${params.toString()}`, '_blank', 'noopener,noreferrer');
  };

  const exportAllToCalendar = () => {
    const pendingReminders = effectiveReminders.filter(r => !r.completed);
    if (pendingReminders.length === 0) return;

    const events = pendingReminders.map(rem => {
      const title = `[NutriPet] ${rem.name} - ${pet.name}`;
      const details = isEn
        ? `Health reminder for ${pet.name}. Dosage: ${rem.dosage || 'N/A'}. ${rem.notes || ''}`
        : `Recordatorio de salud para ${pet.name}. Dosis: ${rem.dosage || 'N/A'}. ${rem.notes || ''}`;
      const dateFormatted = rem.dueDate.replace(/-/g, '');
      return `BEGIN:VEVENT\nSUMMARY:${title}\nDESCRIPTION:${details}\nDTSTART;VALUE=DATE:${dateFormatted}\nDTEND;VALUE=DATE:${dateFormatted}\nEND:VEVENT`;
    }).join('\n');

    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//NutriPet//${isEn ? 'EN' : 'ES'}\n${events}\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `nutripet_${isEn ? 'calendar' : 'calendario'}_${pet.name.toLowerCase().replace(/\s+/g, '_')}.ics`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    await addReminder({
      type: form.type,
      name: form.name.trim(),
      dueDate: form.dueDate,
      dosage: form.dosage.trim() || undefined,
      notes: form.notes.trim() || undefined,
      completed: false
    });

    setShowAddModal(false);
    setForm({
      type: 'vaccine',
      name: '',
      dueDate: addDaysToDate(getLocalDateString(), 14),
      dosage: '',
      notes: ''
    });
  };

  const handleAttemptToggle = (rem: Reminder) => {
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }

    if (rem.completed) {
      toggleReminder(rem.id, true);
      return;
    }

    const defaultDays = inferIntervalDays(rem);
    const isBath = rem.type === 'bath';

    setCompletingReminderState({
      reminder: rem,
      completionDate: todayStr,
      recurringDays: defaultDays,
      autoReschedule: true,
      logBathHistory: isBath,
      shampooUsed: rem.dosage ? rem.dosage.replace(/Shampoo:\s*/i, '') : ''
    });
  };

  const confirmCompleteReminder = async () => {
    if (!completingReminderState) return;

    const { reminder, completionDate, recurringDays, autoReschedule, logBathHistory, shampooUsed } = completingReminderState;

    await toggleReminder(reminder.id, false);

    if (autoReschedule && recurringDays > 0) {
      const nextDueDate = addDaysToDate(completionDate, recurringDays);

      let nextNotes = reminder.notes;
      if (
        !nextNotes ||
        (!nextNotes.includes('Programado automáticamente') && !nextNotes.includes('Automatically scheduled'))
      ) {
        nextNotes = isEn
          ? `Automatically scheduled after completing on ${completionDate}.`
          : `Programado automáticamente tras completar el ${completionDate}.`;
      }

      await addReminder({
        type: reminder.type,
        name: reminder.name,
        dueDate: nextDueDate,
        dosage: reminder.dosage,
        notes: nextNotes,
        recurringDays: recurringDays,
        completed: false
      });
    }

    if (reminder.type === 'bath' && logBathHistory) {
      const nameLower = reminder.name.toLowerCase();
      const bathType: BathLog['type'] =
        nameLower.includes('medicado') || nameLower.includes('medicated') ? 'medicated' :
        nameLower.includes('corte') || nameLower.includes('peluquer') || nameLower.includes('grooming') || nameLower.includes('trim') ? 'grooming' :
        nameLower.includes('seco') || nameLower.includes('dry') ? 'dry_wash' : 'routine';

      await addBathLog({
        date: completionDate,
        type: bathType,
        shampooUsed: shampooUsed.trim() || undefined,
        notes: isEn
          ? `Completed from reminders (${reminder.name})`
          : `Completado desde recordatorios (${reminder.name})`
      });
    }

    setCompletingReminderState(null);
  };

  const addQuickTemplate = (name: string, type: Reminder['type'], defaultDays: number, dosage?: string) => {
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }

    const targetDate = addDaysToDate(todayStr, defaultDays);

    setConfirmQuickTemplate({
      name,
      type,
      days: defaultDays,
      dosage,
      calculatedDate: targetDate,
      editableDate: targetDate
    });
  };

  const confirmQuickTemplateCreate = async () => {
    if (!confirmQuickTemplate) return;

    await addReminder({
      type: confirmQuickTemplate.type,
      name: confirmQuickTemplate.name,
      dueDate: confirmQuickTemplate.editableDate,
      dosage: confirmQuickTemplate.dosage,
      completed: false
    });

    setConfirmQuickTemplate(null);
  };

  const addQuickBathTemplate = (name: string, bathType: BathLog['type'], daysToNext: number, shampooUsed: string) => {
    if (isDemo) {
      window.dispatchEvent(new Event('nutripet_open_add_pet'));
      return;
    }
    setConfirmQuickBath({
      name,
      bathType,
      daysToNext,
      shampooUsed,
      bathDate: todayStr
    });
  };

  const confirmQuickBathCreate = async () => {
    if (!confirmQuickBath) return;

    await addBathLog({
      date: confirmQuickBath.bathDate,
      type: confirmQuickBath.bathType,
      shampooUsed: confirmQuickBath.shampooUsed,
      notes: isEn
        ? `Logged via quick template (${confirmQuickBath.name})`
        : `Registrado vía plantilla rápida (${confirmQuickBath.name})`
    });

    const nextDate = addDaysToDate(confirmQuickBath.bathDate, confirmQuickBath.daysToNext);

    await addReminder({
      type: 'bath',
      name: isEn ? `Next Bath: ${confirmQuickBath.name}` : `Próximo Baño: ${confirmQuickBath.name}`,
      dueDate: nextDate,
      dosage: confirmQuickBath.shampooUsed ? `Shampoo: ${confirmQuickBath.shampooUsed}` : undefined,
      notes: isEn
        ? `Automatically scheduled after the bath on ${confirmQuickBath.bathDate}.`
        : `Programado automáticamente tras el baño del ${confirmQuickBath.bathDate}.`,
      completed: false
    });

    setConfirmQuickBath(null);
  };

  const handleSaveBathLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bathForm.date) return;

    await addBathLog({
      date: bathForm.date,
      type: bathForm.type,
      shampooUsed: bathForm.shampooUsed.trim() || undefined,
      notes: bathForm.notes.trim() || undefined,
    });

    const nextDate = addDaysToDate(bathForm.date, bathForm.nextBathDays);

    const bathTypeLabel =
      bathForm.type === 'routine'
        ? (isEn ? 'Routine Bath' : 'Baño Rutinario')
        : bathForm.type === 'medicated'
        ? (isEn ? 'Medicated Bath' : 'Baño Medicado')
        : bathForm.type === 'dry_wash'
        ? (isEn ? 'Dry Bath' : 'Baño en Seco')
        : (isEn ? 'Full Grooming' : 'Peluquería Completa');

    await addReminder({
      type: 'bath',
      name: isEn ? `Next Bath: ${bathTypeLabel}` : `Próximo Baño: ${bathTypeLabel}`,
      dueDate: nextDate,
      dosage: bathForm.shampooUsed ? `Shampoo: ${bathForm.shampooUsed}` : undefined,
      notes: isEn
        ? `Automatically scheduled after the bath on ${bathForm.date}.`
        : `Programado automáticamente tras el baño del ${bathForm.date}.`,
      completed: false
    });

    setShowBathModal(false);
    setBathForm({
      date: todayStr,
      type: 'routine',
      shampooUsed: '',
      nextBathDays: 21,
      notes: ''
    });
  };

  return (
    <div className="space-y-5 pb-28 sm:pb-8">
      {/* CABECERA COMPACTA + PESTAÑAS + ACCIONES */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#1a231d] border border-stone-900/10 dark:border-white/10 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-heading font-extrabold text-base sm:text-lg text-stone-900 dark:text-stone-100 truncate">
                {isEn ? 'Vaccines & Reminders' : 'Vacunas & Notificaciones'}
              </h3>
              {isDemo && (
                <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60">
                  {isEn ? 'Sample preview' : 'Vista de ejemplo'}
                </span>
              )}
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800">
                {pendingHealthCount === 0
                  ? (isEn ? 'All caught up' : 'Al día')
                  : isEn
                  ? `${pendingHealthCount} due soon`
                  : `${pendingHealthCount} pendiente${pendingHealthCount === 1 ? '' : 's'}`}
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">
              {isEn
                ? 'Vaccines, deworming, and grooming schedule.'
                : 'Control preventivo de vacunas, desparasitación e higiene.'}
            </p>
          </div>
        </div>

        {/* Centro: Selector de subpestañas integrado */}
        <div className="order-last w-full grid grid-cols-3 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('vaccines')}
            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer min-w-0 ${
              activeTab === 'vaccines'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            <LayoutList className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              <span className="sm:hidden">{isEn ? 'Vaccines' : 'Vacunas'}</span>
              <span className="hidden sm:inline">{isEn ? 'Vaccines & Health' : 'Vacunas & Salud'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bath')}
            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer min-w-0 ${
              activeTab === 'bath'
                ? 'bg-white dark:bg-stone-900 text-teal-900 dark:text-teal-300 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
            <span className="truncate">
              <span className="sm:hidden">{isEn ? 'Hygiene' : 'Higiene'}</span>
              <span className="hidden sm:inline">{isEn ? 'Bath & Grooming' : 'Baño & Grooming'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer min-w-0 ${
              activeTab === 'calendar'
                ? 'bg-white dark:bg-stone-900 text-blue-900 dark:text-blue-300 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
            <span className="truncate">{isEn ? 'Calendar' : 'Calendario'}</span>
          </button>
        </div>

        {/* Derecha: Botón unificado 'Crear Recordatorio' y 'Sincronizar Calendario' (.ics en bloque + ayuda) */}
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center shrink-0">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={exportAllToCalendar}
              className="flex-1 sm:flex-initial justify-center bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 text-xs font-semibold px-2.5 sm:px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 min-w-0"
              title={isEn ? 'Download all reminders (.ics) for Google, Apple or Outlook' : 'Descargar todos los recordatorios (.ics) para Google, Apple u Outlook'}
            >
              <Calendar className="w-3.5 h-3.5 text-stone-600 dark:text-stone-400 shrink-0" />
              <span className="truncate">
                <span className="sm:hidden">{isEn ? 'Sync all' : 'Todos (.ics)'}</span>
                <span className="hidden sm:inline">{isEn ? 'Sync all (.ics)' : 'Sincronizar todos (.ics)'}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowSyncInfo(prev => !prev)}
              aria-expanded={showSyncInfo}
              aria-label={isEn ? 'How calendar sync works' : 'Cómo funciona la sincronización con el calendario'}
              title={isEn ? 'How calendar sync works' : 'Cómo funciona la sincronización con el calendario'}
              className={`shrink-0 w-8 h-8 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                showSyncInfo
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : 'bg-stone-100/80 dark:bg-stone-800/80 border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => isDemo ? window.dispatchEvent(new Event('nutripet_open_add_pet')) : setShowAddModal(true)}
            className="w-full sm:w-auto justify-center bg-[#143826] hover:bg-[#1a4a32] text-white px-2.5 sm:px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer min-w-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span className="truncate">
              <span className="sm:hidden">{isEn ? '+ Reminder' : '+ Recordatorio'}</span>
              <span className="hidden sm:inline">
                {isDemo
                  ? (isEn ? '+ Add my pet' : '+ Registrar mi mascota')
                  : (isEn ? 'New Reminder' : 'Crear Recordatorio')}
              </span>
            </span>
          </button>
        </div>
      </div>

      {/* Aviso desplegable de ayuda sobre cómo sincronizar el calendario */}
      {showSyncInfo && (
        <div className="border-l-2 border-emerald-600/60 dark:border-emerald-400/60 bg-emerald-50/50 dark:bg-emerald-950/25 px-3.5 py-2.5 rounded-r-xl flex items-start justify-between gap-3 text-xs text-stone-700 dark:text-stone-300 leading-relaxed animate-fade-in">
          <div className="space-y-1">
            <p className="font-semibold text-stone-900 dark:text-stone-100">
              {isEn ? 'How calendar sync works' : '¿Cómo funciona la sincronización con tu calendario?'}
            </p>
            <p>
              {isEn
                ? '• Sync all (.ics): downloads a single calendar file with all upcoming reminders. Just open the downloaded file and confirm in your calendar app (Google, Apple, or Outlook) to add them all at once.'
                : '• Sincronizar todos (.ics): descarga un archivo con todos tus recordatorios juntos. Solo ábrelo en tu celular o PC y confírmalo en tu app de calendario (Google, Apple u Outlook) para agregarlos de una sola vez.'}
            </p>
            <p>
              {isEn
                ? '• One by one (no download): tap "Google Calendar" inside any individual reminder to open it directly in Google Calendar and hit Save.'
                : '• Uno por uno (sin descargar nada): toca el botón "Google Calendar" dentro de cada recordatorio para abrirlo directo en Google Calendar y darle Guardar.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSyncInfo(false)}
            className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 font-bold text-xs px-1.5 py-0.5 rounded cursor-pointer shrink-0"
            aria-label={isEn ? 'Close help' : 'Cerrar ayuda'}
          >
            ✕
          </button>
        </div>
      )}

      {/* RADAR DE SALUD Y PROTECCIÓN PREVENTIVA */}
      {activeTab === 'vaccines' && (
        <BiologicalShieldRadar
          shieldPillars={shieldPillars}
          petAgeLabel={petAgeInfo.label}
          isEn={isEn}
          formatDisplayDate={formatDisplayDate}
        />
      )}

      <div id="reminders-printable-container" className="space-y-5">
        {/* PESTAÑA CALENDARIO MENSUAL */}
        {activeTab === 'calendar' && (
          <RemindersCalendar
            onOpenAddModalWithDate={handleOpenAddModalWithDate}
            onToggleReminder={handleAttemptToggle}
            onSendWhatsApp={handleSendWhatsAppReminder}
            onDeleteReminder={deleteReminder}
            onQuickTemplate={addQuickTemplate}
          />
        )}

        {/* PESTAÑA BAÑO & GROOMING */}
        {activeTab === 'bath' && (
          <BathTabSection
            pet={pet}
            isDemo={isDemo}
            isEn={isEn}
            todayStr={todayStr}
            lastBath={lastBath}
            daysSinceLastBath={daysSinceLastBath}
            nextBathReminder={nextBathReminder}
            filteredBathReminders={filteredBathReminders}
            sortedBathLogs={sortedBathLogs}
            confirmDeleteId={confirmDeleteId}
            setConfirmDeleteId={setConfirmDeleteId}
            formatDisplayDate={formatDisplayDate}
            onOpenBathModal={() => setShowBathModal(true)}
            onAddQuickBathTemplate={addQuickBathTemplate}
            onAttemptToggle={handleAttemptToggle}
            onShareWhatsApp={handleSendWhatsAppReminder}
            onDeleteReminder={deleteReminder}
            onDeleteBathLog={deleteBathLog}
          />
        )}

        {/* PESTAÑA PRINCIPAL: VACUNAS & SALUD (1 COLUMNA LIMPIA SIN CALENDARIO DUPLICADO) */}
        {activeTab === 'vaccines' && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-[#161e19] border border-stone-900/10 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-4">
              {/* Barra unificada: título + alerta de vencidos + filtros + acceso a Calendario */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3.5 border-b border-stone-900/8 dark:border-white/10">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-sm sm:text-base">
                    {isEn ? 'Upcoming Boosters & Milestones' : 'Próximos Refuerzos & Hitos'}
                  </h4>
                  {totalOverdue > 0 && (
                    <button
                      type="button"
                      onClick={() => setFilter('pending')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200/80 dark:border-red-900/70 hover:bg-red-100 dark:hover:bg-red-950 transition-colors cursor-pointer"
                    >
                      <AlertTriangle className="w-3 h-3 shrink-0" />
                      <span>
                        {isEn
                          ? `${totalOverdue} overdue · Filter`
                          : `${totalOverdue} vencido${totalOverdue === 1 ? '' : 's'} · Ver`}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setFilter('all')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        filter === 'all'
                          ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                          : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                      }`}
                    >
                      {isEn ? `All (${healthReminders.length})` : `Todos (${healthReminders.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter('pending')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        filter === 'pending'
                          ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                          : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                      }`}
                    >
                      {isEn
                        ? `Pending (${pendingHealthCount})`
                        : `Pendientes (${pendingHealthCount})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilter('completed')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        filter === 'completed'
                          ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs'
                          : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                      }`}
                    >
                      {isEn
                        ? `Done (${healthReminders.filter(r => r.completed).length})`
                        : `Listos (${healthReminders.filter(r => r.completed).length})`}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('calendar')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline px-1.5 py-1 cursor-pointer"
                  >
                    <CalendarDays className="w-3.5 h-3.5" />
                    <span>{isEn ? 'View calendar' : 'Ver calendario'}</span>
                  </button>
                </div>
              </div>

              {filteredHealthReminders.length === 0 ? (
                <div className="py-8 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-heading font-extrabold text-stone-800 dark:text-stone-200 text-sm">
                    {filter === 'all'
                      ? (isEn ? 'No vaccines or boosters scheduled' : 'Sin vacunas ni refuerzos programados')
                      : filter === 'pending'
                      ? (isEn ? 'All caught up!' : '¡Todo al día!')
                      : (isEn ? 'No completed records yet' : 'Aún no hay registros completados')}
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
                    {filter === 'pending'
                      ? (isEn
                          ? 'Only overdue reminders or those due within 2 days appear here. Future dates stay under "All" and in Calendar.'
                          : 'Aquí solo aparecen los recordatorios vencidos o a 2 días de cumplirse. Las fechas lejanas siguen en "Todos" y en el Calendario.')
                      : (isEn
                          ? 'Use "+ New Reminder" or the suggested preventive plan below to schedule in 1 click.'
                          : 'Usa "+ Crear Recordatorio" o el esquema preventivo sugerido abajo para agendar en 1 clic.')}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-stone-900/8 dark:divide-white/10">
                  {filteredHealthReminders.map(rem => {
                    const urgency = getUrgency(rem.dueDate, rem.completed, todayStr, isEn);
                    const themeBadge = getReminderThemeBadge(rem, isEn);
                    const isConfirming = confirmDeleteId === rem.id;

                    return (
                      <div
                        key={rem.id}
                        className={`py-3.5 first:pt-1 last:pb-1 transition-opacity space-y-2.5 ${
                          rem.completed ? 'opacity-60' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <button
                              type="button"
                              onClick={() => handleAttemptToggle(rem)}
                              className="mt-0.5 text-stone-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer transition-colors shrink-0"
                              title={
                                rem.completed
                                  ? (isEn ? 'Mark as pending' : 'Marcar como pendiente')
                                  : (isEn ? 'Mark as completed' : 'Marcar como completado')
                              }
                            >
                              {rem.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>

                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${themeBadge.cls}`}>
                                  {themeBadge.label}
                                </span>
                                <h4 className={`font-heading font-bold text-stone-900 dark:text-stone-100 text-sm leading-tight ${rem.completed ? 'line-through text-stone-400 dark:text-stone-500' : ''}`}>
                                  {rem.name}
                                </h4>
                              </div>

                              {(rem.dosage || rem.notes) && (
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                                  {rem.dosage && (
                                    <span className="flex items-center gap-1 text-stone-700 dark:text-stone-300 font-medium">
                                      <Pill className="w-3.5 h-3.5 text-stone-400" /> {rem.dosage}
                                    </span>
                                  )}
                                  {rem.notes && (
                                    <span className="text-stone-500 dark:text-stone-400 italic text-[11px]">
                                      • {rem.notes}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border shrink-0 ${urgency.color}`}>
                            {urgency.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pl-8">
                          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-stone-500 dark:text-stone-400 font-tabular">
                            <Calendar className="w-3.5 h-3.5 text-stone-400" />
                            {formatDisplayDate(rem.dueDate)}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSendWhatsAppReminder(rem)}
                              className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                              title={isEn ? 'Send clinical reminder via WhatsApp' : 'Enviar recordatorio clínico por WhatsApp'}
                            >
                              <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>WhatsApp</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => exportToCalendar(rem)}
                              className="px-2.5 py-1 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                              title={isEn ? 'Open directly in Google Calendar (no file download)' : 'Abrir directo en Google Calendar (sin descargar archivo)'}
                            >
                              <Calendar className="w-3.5 h-3.5 text-stone-500" />
                              <span className="hidden sm:inline">Google Calendar</span>
                            </button>

                            {isConfirming ? (
                              <div className="flex items-center gap-1 bg-red-50 dark:bg-red-950/60 px-2 py-1 rounded-lg border border-red-200 dark:border-red-900">
                                <span className="text-[10px] font-bold text-red-700 dark:text-red-300">{isEn ? 'Delete?' : '¿Borrar?'}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteReminder(rem.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded-md text-[10px] font-bold cursor-pointer"
                                >
                                  {isEn ? 'Yes' : 'Sí'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-0.5 bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-200 rounded-md text-[10px] font-bold cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rem.id)}
                                className="text-stone-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                title={isEn ? 'Delete this reminder' : 'Eliminar este recordatorio'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {healthReminders.length > 0 && (
                <div className="pt-2 border-t border-stone-900/8 dark:border-white/10 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowClearAllModal(true)}
                    className="text-[11px] font-bold text-stone-400 hover:text-red-600 transition-colors flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{isEn ? 'Clear reminder list' : 'Vaciar lista de recordatorios'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* ESQUEMA PREVENTIVO SUGERIDO (revelación progresiva: colapsado si ya hay recordatorios) */}
            <PreventiveProtocolGuide
              petType={pet.type}
              petAgeLabel={petAgeInfo.label}
              isEn={isEn}
              defaultOpen={healthReminders.length === 0}
              onAddQuickTemplate={addQuickTemplate}
            />
          </div>
        )}
      </div>

      {/* AVISO COMPACTO DE SEGURIDAD MÉDICA */}
      <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-red-200/90 dark:border-red-900/50 shadow-2xs flex items-start gap-3 no-print">
        <div className="p-2 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
          <strong className="font-bold text-stone-900 dark:text-stone-100">
            {isEn ? 'Preventive Clinical Note:' : 'Nota Clínica Preventiva:'}
          </strong>{' '}
          {isEn
            ? `This schedule is a companion guide. Never medicate or vaccinate ${pet.name} without a prescription from a licensed veterinarian.`
            : `Este cronograma es una guía de acompañamiento. Nunca mediques ni vacunes a ${pet.name} sin prescripción de un médico veterinario colegiado.`}
        </div>
      </div>

      <ReminderModals
        petName={pet.name}
        isEn={isEn}
        todayStr={todayStr}
        formatDisplayDate={formatDisplayDate}
        showClearAllModal={showClearAllModal}
        setShowClearAllModal={setShowClearAllModal}
        onClearAllReminders={clearAllReminders}
        confirmQuickTemplate={confirmQuickTemplate}
        setConfirmQuickTemplate={setConfirmQuickTemplate}
        onConfirmQuickTemplate={confirmQuickTemplateCreate}
        showAddModal={showAddModal}
        setShowAddModal={setShowAddModal}
        form={form}
        setForm={setForm}
        onCreateReminder={handleCreate}
        showBathModal={showBathModal}
        setShowBathModal={setShowBathModal}
        bathForm={bathForm}
        setBathForm={setBathForm}
        onSaveBathLog={handleSaveBathLog}
        confirmQuickBath={confirmQuickBath}
        setConfirmQuickBath={setConfirmQuickBath}
        onConfirmQuickBath={confirmQuickBathCreate}
        completingReminderState={completingReminderState}
        setCompletingReminderState={setCompletingReminderState}
        onConfirmCompleteReminder={confirmCompleteReminder}
      />
    </div>
  );
};

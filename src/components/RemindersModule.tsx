import React, { useState, useMemo, useCallback } from 'react';
import { usePets } from '../context/PetContext';
import { useLanguage } from '../context/LanguageContext';
import { Reminder, BathLog } from '../types';
import { DEMO_PET_PROFILE } from '../data/demoPet';
import { PageSheet } from './PageSheet';
import { RemindersCalendar } from './RemindersCalendar';
import {
  addDaysToDate,
  BathFormState,
  buildCalendarFile,
  CompletingReminderState,
  computeShieldPillars,
  getBathLogName,
  getBathTypeLabel,
  getGroomingPicture,
  getLocalDateString,
  getLocalizedDemoReminders,
  getPetAgeInfo,
  inferIntervalDays,
  isRealBath,
  QuickBathState,
  QuickTemplateState,
  ReminderFormState
} from './reminders/reminderUtils';
import { HealthPillars } from './reminders/HealthPillars';
import { BathTabSection } from './reminders/BathTabSection';
import { getPreventiveTemplates, PreventiveProtocolGuide } from './reminders/PreventiveProtocolGuide';
import { ReminderModals } from './reminders/ReminderModals';
import { ReminderActions, ReminderRow } from './salud/ReminderRow';
import { Download } from 'lucide-react';
import { askForPet, BTN, CARD, H2, LINK, Segmented } from './salud/ui';
import { useHistory } from './salud/useHistory';

const byDate = (a: Reminder, b: Reminder) => a.dueDate.localeCompare(b.dueDate);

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
  const [openId, setOpenId] = useState<string | null>(null);
  const [showDone, setShowDone] = useState(false);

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

  const sortedBathLogs = useMemo(() => {
    return [...bathLogs].sort((a, b) => b.date.localeCompare(a.date));
  }, [bathLogs]);

  const lastBath = sortedBathLogs.find(log => isRealBath(getBathLogName(log, isEn))) || null;

  const daysSinceLastBath = useMemo(() => {
    if (!lastBath) return null;
    const [ly, lm, ld] = lastBath.date.split('-').map(Number);
    const [ty, tm, td] = todayStr.split('-').map(Number);
    const lastDate = new Date(ly, lm - 1, ld).getTime();
    const curDate = new Date(ty, tm - 1, td).getTime();
    return Math.max(0, Math.floor((curDate - lastDate) / (1000 * 60 * 60 * 24)));
  }, [lastBath, todayStr]);

  const nextBathReminder = useMemo(() => {
    return effectiveReminders.filter(r => r.type === 'bath' && !r.completed && isRealBath(r.name)).sort(byDate)[0] as Reminder | undefined;
  }, [effectiveReminders]);

  const health = useMemo(() => {
    const list = effectiveReminders.filter(r => r.type !== 'bath');
    const pending = list.filter(r => !r.completed).sort(byDate);
    return {
      total: list.length,
      late: pending.filter(r => r.dueDate < todayStr),
      next: pending.filter(r => r.dueDate >= todayStr),
      done: list.filter(r => r.completed).sort((a, b) => byDate(b, a))
    };
  }, [effectiveReminders, todayStr]);

  const doneHistory = useHistory({ items: health.done, dateOf: rem => rem.dueDate, first: 5, isEn });
  const bathReminders = useMemo(
    () => effectiveReminders.filter(r => r.type === 'bath' && !r.completed).sort(byDate),
    [effectiveReminders]
  );

  const shieldPillars = useMemo(
    () => computeShieldPillars(effectiveReminders, todayStr),
    [effectiveReminders, todayStr]
  );

  const petAgeInfo = getPetAgeInfo(pet, isEn);

  const handleOpenAddModalWithDate = (dateStr: string) => {
    if (isDemo) {
      askForPet();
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

    const icsContent = buildCalendarFile(pendingReminders, pet.name, isEn);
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
      askForPet();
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
      // La nota propia (indicaciones, clínica) se conserva; la automática se renueva con la fecha nueva
      if (!nextNotes || /Programado automáticamente|Automatically scheduled/.test(nextNotes)) {
        nextNotes = isEn
          ? `Automatically scheduled after ${formatDisplayDate(completionDate)}.`
          : `Programado automáticamente tras el ${formatDisplayDate(completionDate)}.`;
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
      const picture = getGroomingPicture(reminder.name);
      const bathType: BathLog['type'] =
        picture === 'champu_medicado' ? 'medicated' :
        picture === 'tijeras' ? 'grooming' :
        picture === 'cepillo' || nameLower.includes('seco') || nameLower.includes('dry') ? 'dry_wash' : 'routine';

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
      askForPet();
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
      recurringDays: confirmQuickTemplate.days,
      completed: false
    });

    setConfirmQuickTemplate(null);
  };

  const addQuickBathTemplate = (name: string, bathType: BathLog['type'], daysToNext: number, shampooUsed: string) => {
    if (isDemo) {
      askForPet();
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
      name: confirmQuickBath.name,
      dueDate: nextDate,
      recurringDays: confirmQuickBath.daysToNext,
      dosage: confirmQuickBath.shampooUsed ? `Shampoo: ${confirmQuickBath.shampooUsed}` : undefined,
      notes: isEn
        ? `Automatically scheduled after ${formatDisplayDate(confirmQuickBath.bathDate)}.`
        : `Programado automáticamente tras el ${formatDisplayDate(confirmQuickBath.bathDate)}.`,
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

    const bathTypeLabel = getBathTypeLabel(bathForm.type, isEn);

    await addReminder({
      type: 'bath',
      name: bathTypeLabel,
      dueDate: nextDate,
      recurringDays: bathForm.nextBathDays,
      dosage: bathForm.shampooUsed ? `Shampoo: ${bathForm.shampooUsed}` : undefined,
      notes: isEn
        ? `Automatically scheduled after ${formatDisplayDate(bathForm.date)}.`
        : `Programado automáticamente tras el ${formatDisplayDate(bathForm.date)}.`,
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

  const actions: ReminderActions = {
    onToggle: handleAttemptToggle,
    onWhatsApp: handleSendWhatsAppReminder,
    onGoogleCalendar: exportToCalendar,
    onDelete: deleteReminder
  };

  const openReminder = (rem: Reminder) => {
    setOpenId(rem.id);
    requestAnimationFrame(() => document.getElementById(`rec-${rem.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  };

  const openAdd = (type: Reminder['type']) => {
    if (isDemo) {
      askForPet();
      return;
    }
    setForm(prev => ({ ...prev, type, dueDate: addDaysToDate(todayStr, 14) }));
    setShowAddModal(true);
  };

  const addPillar = (pillar: 'vaccine' | 'flea' | 'deworm') => {
    if (pillar === 'vaccine') {
      openAdd('vaccine');
      return;
    }
    const item = getPreventiveTemplates(pet.type, isEn)[pillar];
    addQuickTemplate(item.name, item.type, item.days, item.dosage);
  };

  const group = (title: string, list: Reminder[], late = false) =>
    list.length > 0 && (
      <section>
        <h2 className={`${H2} ${late ? 'text-[#c0281f]! dark:text-[#ffb4ac]!' : ''}`}>{title}</h2>
        <ul className="mt-3 space-y-3">
          {list.map(rem => (
            <ReminderRow key={rem.id} rem={rem} isEn={isEn} isDemo={isDemo} todayStr={todayStr} formatDate={formatDisplayDate} open={openId === rem.id} onOpen={setOpenId} {...actions} />
          ))}
        </ul>
      </section>
    );

  const subtitle = isDemo
    ? (isEn ? 'Example with a sample pet' : 'Ejemplo con una mascota de muestra')
    : activeTab === 'bath'
    ? (isEn ? 'Baths, nails, brushing and haircuts' : 'Baños, uñas, cepillado y peluquería')
    : activeTab === 'calendar'
    ? (isEn ? 'All the dates together' : 'Todas sus fechas juntas')
    : health.late.length > 0
    ? (isEn ? `${health.late.length} overdue` : `${health.late.length} ${health.late.length === 1 ? 'fecha vencida' : 'fechas vencidas'}`)
    : health.next[0]
    ? (isEn ? `Next: ${formatDisplayDate(health.next[0].dueDate)}` : `Lo próximo: ${formatDisplayDate(health.next[0].dueDate)}`)
    : (isEn ? 'No dates saved yet' : 'Todavía no hay fechas guardadas');

  const title = {
    vaccines: isEn ? `${pet.name}’s vaccines` : `Vacunas de ${pet.name}`,
    bath: isEn ? `${pet.name}’s grooming` : `Higiene de ${pet.name}`,
    calendar: isEn ? `${pet.name}’s calendar` : `Calendario de ${pet.name}`
  }[activeTab];

  return (
    <>
      <PageSheet
        raised
        title={title}
        subtitle={subtitle}
        band={
          <Segmented
            value={activeTab}
            onChange={tab => { setActiveTab(tab); setOpenId(null); }}
            label={isEn ? 'Sections' : 'Secciones'}
            options={[
              ['vaccines', isEn ? 'Vaccines' : 'Vacunas'],
              ['bath', isEn ? 'Grooming' : 'Higiene'],
              ['calendar', isEn ? 'Calendar' : 'Calendario']
            ]}
          />
        }
      >
        {activeTab === 'vaccines' && (
          <div className="space-y-8">
            <HealthPillars pillars={shieldPillars} isEn={isEn} formatDate={formatDisplayDate} onOpen={openReminder} onAdd={addPillar} />
            <div className="grid gap-9 lg:grid-cols-2 lg:gap-12">
              <div className="space-y-8">
                <button type="button" onClick={() => openAdd('vaccine')} className={`${BTN} min-h-14! w-full`}>
                  {isDemo ? (isEn ? 'Add my pet' : 'Registrar mi mascota') : (isEn ? 'Add a date' : 'Agregar fecha')}
                </button>
                {group(isEn ? 'Overdue' : 'Vencido', health.late, true)}
                {group(isEn ? 'Coming up' : 'Próximo', health.next)}
                {health.late.length + health.next.length === 0 && (
                  <p className="text-base leading-relaxed text-stone-600 dark:text-stone-400">
                    {isEn ? 'There is nothing pending. Add a date yourself or start from the usual list.' : 'No hay nada pendiente. Agrega una fecha o empieza por la lista de lo habitual.'}
                  </p>
                )}
                {health.done.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between gap-3">
                    <button type="button" onClick={() => setShowDone(v => !v)} aria-expanded={showDone} className={LINK}>
                      {showDone ? (isEn ? 'Hide what is done' : 'Ocultar lo ya hecho') : (isEn ? `See what is done (${health.done.length})` : `Ver lo ya hecho (${health.done.length})`)}
                    </button>
                    {showDone && doneHistory.yearFilter}
                    </div>
                    {showDone && (
                      <>
                        {group(isEn ? 'Done' : 'Ya hecho', doneHistory.shown)}
                        {doneHistory.more}
                      </>
                    )}
                  </div>
                )}
              </div>
              <PreventiveProtocolGuide petType={pet.type} petAgeLabel={petAgeInfo.label} isEn={isEn} onAddQuickTemplate={addQuickTemplate} />
            </div>
          </div>
        )}

        {activeTab === 'bath' && (
          <BathTabSection
            pet={pet}
            isDemo={isDemo}
            isEn={isEn}
            todayStr={todayStr}
            lastBath={lastBath}
            daysSinceLastBath={daysSinceLastBath}
            nextBathReminder={nextBathReminder}
            bathReminders={bathReminders}
            bathLogs={sortedBathLogs}
            openId={openId}
            setOpenId={setOpenId}
            actions={actions}
            formatDisplayDate={formatDisplayDate}
            onOpenBathModal={() => (isDemo ? askForPet() : setShowBathModal(true))}
            onAddQuickBathTemplate={addQuickBathTemplate}
            onDeleteBathLog={deleteBathLog}
          />
        )}

        {activeTab === 'calendar' && (
          <RemindersCalendar
            reminders={effectiveReminders}
            isEn={isEn}
            isDemo={isDemo}
            todayStr={todayStr}
            formatDate={formatDisplayDate}
            openId={openId}
            setOpenId={setOpenId}
            actions={actions}
            onAddOnDate={handleOpenAddModalWithDate}
          />
        )}

        {effectiveReminders.some(r => !r.completed) && (
          <section className={`${CARD} mt-8 p-4 sm:flex sm:items-center sm:gap-8 sm:p-6 no-print`}>
            <div className="min-w-0 flex-1">
              <h2 className={H2}>{isEn ? 'Take every date to your calendar' : 'Lleva todas las fechas a tu calendario'}</h2>
              <ul className="mt-2 space-y-1.5 text-base leading-relaxed text-stone-700 dark:text-stone-300">
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">{isEn ? 'iPhone, Mac or Outlook:' : 'iPhone, Mac u Outlook:'}</strong>{' '}
                  {isEn ? 'download the file, open it and confirm.' : 'descarga el archivo, ábrelo y confirma.'}
                </li>
                <li>
                  <strong className="text-stone-900 dark:text-stone-100">Google Calendar:</strong>{' '}
                  {isEn
                    ? 'tap its logo on each date. To add them all, import the file from a computer.'
                    : 'toca su logo en cada fecha. Para pasarlas todas, importa el archivo desde una computadora.'}
                </li>
              </ul>
            </div>
            <button type="button" onClick={exportAllToCalendar} className={`${BTN} mt-4 w-full sm:mt-0 sm:w-auto sm:shrink-0`}>
              <Download className="h-5 w-5 shrink-0" aria-hidden="true" />
              {isEn ? 'Download dates' : 'Descargar fechas'}
            </button>
          </section>
        )}
        {effectiveReminders.length > 0 && !isDemo && (
          <button type="button" onClick={() => setShowClearAllModal(true)} className={`${LINK} mt-4 no-print`}>{isEn ? 'Clear the list' : 'Vaciar la lista'}</button>
        )}

        <p className="mt-6 border-l-2 border-[#c0281f] dark:border-[#ffb4ac] pl-4 text-base leading-relaxed text-stone-700 dark:text-stone-300">
          <strong className="text-stone-900 dark:text-stone-100">{isEn ? 'Preventive Clinical Note:' : 'Nota Clínica Preventiva:'}</strong>{' '}
          {isEn
            ? `This schedule is a companion guide. Never medicate or vaccinate ${pet.name} without a prescription from a licensed veterinarian.`
            : `Este cronograma es una guía de acompañamiento. Nunca mediques ni vacunes a ${pet.name} sin prescripción de un médico veterinario colegiado.`}
        </p>
      </PageSheet>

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
    </>
  );
};

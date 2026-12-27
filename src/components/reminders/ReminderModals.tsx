import React from 'react';
import { BathLog, Reminder } from '../../types';
import { BTN, BTN_LINE, Dialog, Field, INPUT } from '../salud/ui';
import {
  addDaysToDate,
  BathFormState,
  CompletingReminderState,
  QuickBathState,
  QuickTemplateState,
  ReminderFormState
} from './reminderUtils';

interface ReminderModalsProps {
  petName: string;
  isEn: boolean;
  todayStr: string;
  formatDisplayDate: (dateStr: string) => string;

  showClearAllModal: boolean;
  setShowClearAllModal: (open: boolean) => void;
  onClearAllReminders: () => Promise<void>;

  confirmQuickTemplate: QuickTemplateState | null;
  setConfirmQuickTemplate: React.Dispatch<React.SetStateAction<QuickTemplateState | null>>;
  onConfirmQuickTemplate: () => Promise<void>;

  showAddModal: boolean;
  setShowAddModal: (open: boolean) => void;
  form: ReminderFormState;
  setForm: React.Dispatch<React.SetStateAction<ReminderFormState>>;
  onCreateReminder: (e: React.FormEvent) => Promise<void>;

  showBathModal: boolean;
  setShowBathModal: (open: boolean) => void;
  bathForm: BathFormState;
  setBathForm: React.Dispatch<React.SetStateAction<BathFormState>>;
  onSaveBathLog: (e: React.FormEvent) => Promise<void>;

  confirmQuickBath: QuickBathState | null;
  setConfirmQuickBath: React.Dispatch<React.SetStateAction<QuickBathState | null>>;
  onConfirmQuickBath: () => Promise<void>;

  completingReminderState: CompletingReminderState | null;
  setCompletingReminderState: React.Dispatch<React.SetStateAction<CompletingReminderState | null>>;
  onConfirmCompleteReminder: () => Promise<void>;
}

const CHECK = 'flex min-h-11 items-center gap-3 text-base font-bold text-stone-900 dark:text-stone-100 cursor-pointer';
const BOX = 'h-6 w-6 shrink-0 cursor-pointer accent-[#1f7a4d]';

export const ReminderModals: React.FC<ReminderModalsProps> = ({
  petName,
  isEn,
  todayStr,
  formatDisplayDate,
  showClearAllModal,
  setShowClearAllModal,
  onClearAllReminders,
  confirmQuickTemplate,
  setConfirmQuickTemplate,
  onConfirmQuickTemplate,
  showAddModal,
  setShowAddModal,
  form,
  setForm,
  onCreateReminder,
  showBathModal,
  setShowBathModal,
  bathForm,
  setBathForm,
  onSaveBathLog,
  confirmQuickBath,
  setConfirmQuickBath,
  onConfirmQuickBath,
  completingReminderState,
  setCompletingReminderState,
  onConfirmCompleteReminder
}) => {
  const done = completingReminderState;
  const submit = (action: () => Promise<void>) => (e: React.FormEvent) => {
    e.preventDefault();
    void action();
  };

  return (
    <>
      {showClearAllModal && (
        <Dialog
          title={isEn ? 'Clear the whole list?' : '¿Vaciar toda la lista?'}
          onClose={() => setShowClearAllModal(false)}
          isEn={isEn}
          footer={
            <>
              <button
                type="button"
                onClick={async () => {
                  await onClearAllReminders();
                  setShowClearAllModal(false);
                }}
                className="min-h-12 rounded-2xl bg-[#c0281f] px-5 text-base font-bold text-white cursor-pointer"
              >
                {isEn ? 'Yes, clear it' : 'Sí, vaciar todo'}
              </button>
              <button type="button" onClick={() => setShowClearAllModal(false)} className={BTN_LINE}>{isEn ? 'Cancel' : 'Cancelar'}</button>
            </>
          }
        >
          <p className="text-base leading-relaxed text-stone-700 dark:text-stone-300">
            {isEn
              ? `This deletes every vaccine, treatment and grooming date saved for ${petName}, including the ones already done. It cannot be undone.`
              : `Se borran todas las fechas guardadas de ${petName}: vacunas, tratamientos e higiene, también las que ya se hicieron. No se puede deshacer.`}
          </p>
        </Dialog>
      )}

      {confirmQuickTemplate && (
        <Dialog
          title={confirmQuickTemplate.name}
          subtitle={confirmQuickTemplate.dosage}
          onClose={() => setConfirmQuickTemplate(null)}
          isEn={isEn}
          onSubmit={submit(onConfirmQuickTemplate)}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save date' : 'Guardar fecha'}</button>}
        >
          <Field
            label={isEn ? 'When is the next one?' : '¿Cuándo toca la próxima?'}
            hint={
              isEn
                ? `We suggest ${formatDisplayDate(confirmQuickTemplate.calculatedDate)}, ${confirmQuickTemplate.days} days from today. Change it if your vet gave you another date.`
                : `Sugerimos el ${formatDisplayDate(confirmQuickTemplate.calculatedDate)}, ${confirmQuickTemplate.days} días desde hoy. Cámbiala si tu veterinario te dio otra.`
            }
          >
            <input
              type="date"
              required
              value={confirmQuickTemplate.editableDate}
              onChange={e => setConfirmQuickTemplate({ ...confirmQuickTemplate, editableDate: e.target.value })}
              className={INPUT}
            />
          </Field>
        </Dialog>
      )}

      {showAddModal && (
        <Dialog
          title={isEn ? 'Add a date' : 'Agregar fecha'}
          subtitle={isEn ? `For ${petName}` : `Para ${petName}`}
          onClose={() => setShowAddModal(false)}
          isEn={isEn}
          onSubmit={onCreateReminder}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
        >
          <Field label={isEn ? 'What is it?' : '¿Qué es?'}>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Reminder['type'] })} className={INPUT}>
              <option value="vaccine">{isEn ? 'Vaccine' : 'Vacuna'}</option>
              <option value="deworming">{isEn ? 'Fleas or deworming' : 'Antipulgas o desparasitante'}</option>
              <option value="medication">{isEn ? 'Medicine' : 'Medicamento'}</option>
              <option value="checkup">{isEn ? 'Vet checkup' : 'Control veterinario'}</option>
              <option value="bath">{isEn ? 'Bath or grooming' : 'Baño o peluquería'}</option>
            </select>
          </Field>
          <Field label={isEn ? 'Name' : 'Nombre'}>
            <input
              type="text"
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder={isEn ? 'e.g. Rabies vaccine' : 'Ej. Vacuna antirrábica'}
              className={INPUT}
            />
          </Field>
          <Field label={isEn ? 'Date' : 'Fecha'}>
            <input type="date" required value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Dose (optional)' : 'Dosis (opcional)'}>
            <input
              type="text"
              value={form.dosage}
              onChange={e => setForm({ ...form, dosage: e.target.value })}
              placeholder={isEn ? 'e.g. 1 chewable tablet' : 'Ej. 1 tableta masticable'}
              className={INPUT}
            />
          </Field>
          <Field label={isEn ? 'Notes (optional)' : 'Notas (opcional)'}>
            <input
              type="text"
              value={form.notes}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder={isEn ? 'Instructions or clinic' : 'Indicaciones o clínica'}
              className={INPUT}
            />
          </Field>
        </Dialog>
      )}

      {showBathModal && (
        <Dialog
          title={isEn ? 'Log a bath' : 'Anotar un baño'}
          subtitle={isEn ? `For ${petName}` : `Para ${petName}`}
          onClose={() => setShowBathModal(false)}
          isEn={isEn}
          onSubmit={onSaveBathLog}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
        >
          <Field label={isEn ? 'What day was it?' : '¿Qué día fue?'}>
            <input type="date" required max={todayStr} value={bathForm.date} onChange={e => setBathForm({ ...bathForm, date: e.target.value })} className={INPUT} />
          </Field>
          <Field label={isEn ? 'Type' : 'Tipo'}>
            <select value={bathForm.type} onChange={e => setBathForm({ ...bathForm, type: e.target.value as BathLog['type'] })} className={INPUT}>
              <option value="routine">{isEn ? 'Routine, water and shampoo' : 'Rutinario, con agua y champú'}</option>
              <option value="medicated">{isEn ? 'Medicated' : 'Medicado'}</option>
              <option value="dry_wash">{isEn ? 'Dry bath or foam' : 'En seco o espuma'}</option>
              <option value="grooming">{isEn ? 'Grooming and haircut' : 'Peluquería y corte'}</option>
            </select>
          </Field>
          <Field label={isEn ? 'Product used (optional)' : 'Producto usado (opcional)'}>
            <input
              type="text"
              value={bathForm.shampooUsed}
              onChange={e => setBathForm({ ...bathForm, shampooUsed: e.target.value })}
              placeholder={isEn ? 'e.g. Oatmeal shampoo' : 'Ej. Champú de avena'}
              className={INPUT}
            />
          </Field>
          <Field
            label={isEn ? 'When is the next one?' : '¿Cuándo toca el próximo?'}
            hint={bathForm.date ? formatDisplayDate(addDaysToDate(bathForm.date, bathForm.nextBathDays)) : undefined}
          >
            <select value={bathForm.nextBathDays} onChange={e => setBathForm({ ...bathForm, nextBathDays: Number(e.target.value) })} className={INPUT}>
              <option value={7}>{isEn ? 'In 7 days (medicated)' : 'En 7 días (medicado)'}</option>
              <option value={15}>{isEn ? 'In 15 days (long coat)' : 'En 15 días (pelo largo)'}</option>
              <option value={21}>{isEn ? 'In 21 days (most dogs)' : 'En 21 días (la mayoría de perros)'}</option>
              <option value={30}>{isEn ? 'In 30 days (short coat)' : 'En 30 días (pelo corto)'}</option>
              <option value={45}>{isEn ? 'In 45 days (grooming, cats)' : 'En 45 días (peluquería, gatos)'}</option>
              <option value={60}>{isEn ? 'In 60 days (cats, dry bath)' : 'En 60 días (gatos, baño en seco)'}</option>
            </select>
          </Field>
          <Field label={isEn ? 'Notes (optional)' : 'Notas (opcional)'}>
            <input
              type="text"
              value={bathForm.notes}
              onChange={e => setBathForm({ ...bathForm, notes: e.target.value })}
              placeholder={isEn ? 'e.g. Calm with the dryer' : 'Ej. Tranquilo con el secador'}
              className={INPUT}
            />
          </Field>
        </Dialog>
      )}

      {confirmQuickBath && (
        <Dialog
          title={confirmQuickBath.name}
          onClose={() => setConfirmQuickBath(null)}
          isEn={isEn}
          onSubmit={submit(onConfirmQuickBath)}
          footer={<button type="submit" className={BTN}>{isEn ? 'Save' : 'Guardar'}</button>}
        >
          <Field label={isEn ? 'What day was it done?' : '¿Qué día se hizo?'}>
            <input
              type="date"
              required
              max={todayStr}
              value={confirmQuickBath.bathDate}
              onChange={e => setConfirmQuickBath({ ...confirmQuickBath, bathDate: e.target.value })}
              className={INPUT}
            />
          </Field>
          <Field label={isEn ? 'Product used' : 'Producto usado'}>
            <input type="text" value={confirmQuickBath.shampooUsed} onChange={e => setConfirmQuickBath({ ...confirmQuickBath, shampooUsed: e.target.value })} className={INPUT} />
          </Field>
          {confirmQuickBath.bathDate && (
            <p className="text-base text-stone-700 dark:text-stone-300">
              {isEn ? 'Next one: ' : 'La próxima queda para el '}
              <strong className="text-stone-900 dark:text-stone-100">{formatDisplayDate(addDaysToDate(confirmQuickBath.bathDate, confirmQuickBath.daysToNext))}</strong>
              {isEn ? `, in ${confirmQuickBath.daysToNext} days.` : `, a los ${confirmQuickBath.daysToNext} días.`}
            </p>
          )}
        </Dialog>
      )}

      {done && (
        <Dialog
          title={done.reminder.name}
          subtitle={petName}
          onClose={() => setCompletingReminderState(null)}
          isEn={isEn}
          onSubmit={submit(onConfirmCompleteReminder)}
          footer={<button type="submit" className={BTN}>{isEn ? 'Mark as done' : 'Marcar como hecho'}</button>}
        >
          <div>
            <Field label={isEn ? 'What day was it done?' : '¿Qué día se hizo?'}>
              <input
                type="date"
                required
                value={done.completionDate}
                onChange={e => setCompletingReminderState({ ...done, completionDate: e.target.value })}
                className={INPUT}
              />
            </Field>
            {done.reminder.dueDate !== todayStr && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([[todayStr, isEn ? 'Today' : 'Hoy'], [done.reminder.dueDate, formatDisplayDate(done.reminder.dueDate)]] as const).map(([date, label]) => (
                  <button
                    key={date}
                    type="button"
                    aria-pressed={done.completionDate === date}
                    onClick={() => setCompletingReminderState({ ...done, completionDate: date })}
                    className={`min-h-11 rounded-xl border px-3 text-sm font-bold cursor-pointer ${
                      done.completionDate === date
                        ? 'border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                        : 'border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-stone-900/10 dark:border-white/10 pt-4">
            <label className={CHECK}>
              <input type="checkbox" checked={done.autoReschedule} onChange={e => setCompletingReminderState({ ...done, autoReschedule: e.target.checked })} className={BOX} />
              {isEn ? 'Schedule the next one' : 'Programar la próxima'}
            </label>
            {done.autoReschedule && (
              <div className="mt-2 pl-9">
                <span className="flex items-center gap-2 text-base text-stone-800 dark:text-stone-200">
                  {isEn ? 'Every' : 'Cada'}
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="730"
                    aria-label={isEn ? 'Days until the next one' : 'Días hasta la próxima'}
                    value={done.recurringDays || ''}
                    onChange={e => setCompletingReminderState({ ...done, recurringDays: Math.min(730, Math.max(0, parseInt(e.target.value, 10) || 0)) })}
                    className={`${INPUT} w-24! text-center font-bold`}
                    required
                  />
                  {isEn ? 'days' : 'días'}
                </span>
                {done.completionDate && done.recurringDays > 0 && (
                  <p className="mt-2 text-base text-stone-700 dark:text-stone-300">
                    {isEn ? 'Next one: ' : 'La próxima: '}
                    <strong className="text-stone-900 dark:text-stone-100">{formatDisplayDate(addDaysToDate(done.completionDate, done.recurringDays))}</strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {done.reminder.type === 'bath' && (
            <div className="border-t border-stone-900/10 dark:border-white/10 pt-4">
              <label className={CHECK}>
                <input type="checkbox" checked={done.logBathHistory} onChange={e => setCompletingReminderState({ ...done, logBathHistory: e.target.checked })} className={BOX} />
                {isEn ? 'Save it in the history' : 'Guardarlo en el historial'}
              </label>
              {done.logBathHistory && (
                <div className="mt-2 pl-9">
                  <Field label={isEn ? 'Product used (optional)' : 'Producto usado (opcional)'}>
                    <input type="text" value={done.shampooUsed} onChange={e => setCompletingReminderState({ ...done, shampooUsed: e.target.value })} className={INPUT} />
                  </Field>
                </div>
              )}
            </div>
          )}
        </Dialog>
      )}
    </>
  );
};

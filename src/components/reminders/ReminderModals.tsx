import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  X
} from 'lucide-react';
import { BathLog, Reminder } from '../../types';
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
  return (
    <>
      {/* MODAL: VACIAR TODOS LOS RECORDATORIOS */}
      {showClearAllModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-sm w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <div className="flex items-center gap-3 text-red-600">
                <div className="w-9 h-9 rounded-2xl bg-red-50 dark:bg-red-950/60 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                    {isEn ? 'Clear all reminders?' : '¿Vaciar todos los recordatorios?'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {isEn
                      ? `All current reminders for ${petName} will be deleted.`
                      : `Se eliminarán todos los recordatorios actuales de ${petName}.`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm flex-1">
              <p className="text-xs text-stone-600 dark:text-stone-300 bg-stone-50 dark:bg-stone-900/40 p-3 rounded-xl border border-stone-100 dark:border-stone-800 leading-relaxed">
                {isEn
                  ? 'This action will remove your pet’s logged vaccines and dates so you can start with a blank list.'
                  : 'Esta acción borrará las vacunas y fechas registradas de tu mascota para que puedas comenzar con una lista en blanco.'}
              </p>
            </div>

            <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowClearAllModal(false)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onClearAllReminders();
                  setShowClearAllModal(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                {isEn ? 'Yes, clear all' : 'Sí, vaciar todo'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR PLANTILLA RÁPIDA */}
      {confirmQuickTemplate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-md w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                {isEn ? 'Confirm Reminder' : 'Confirmar Recordatorio'}
              </h3>
              <button
                type="button"
                onClick={() => setConfirmQuickTemplate(null)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm flex-1">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
                <p className="text-xs text-stone-600 dark:text-stone-400 mb-1">
                  {isEn ? '📌 Treatment:' : '📌 Tratamiento:'}
                </p>
                <p className="font-bold text-stone-900 dark:text-stone-100 text-sm">{confirmQuickTemplate.name}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? '📅 Scheduled date:' : '📅 Fecha programada:'}
                </label>
                <input
                  type="date"
                  value={confirmQuickTemplate.editableDate}
                  onChange={e => setConfirmQuickTemplate({
                    ...confirmQuickTemplate,
                    editableDate: e.target.value
                  })}
                  className="w-full px-3 py-2.5 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden text-sm font-bold"
                />
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                  {isEn
                    ? `Suggested: ${formatDisplayDate(confirmQuickTemplate.calculatedDate)} (+${confirmQuickTemplate.days} days)`
                    : `Sugerido: ${formatDisplayDate(confirmQuickTemplate.calculatedDate)} (+${confirmQuickTemplate.days} días)`}
                </p>
              </div>

              {confirmQuickTemplate.dosage && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800">
                  <p className="text-xs text-stone-600 dark:text-stone-400 mb-1">
                    {isEn ? '💊 Dosage / Schedule:' : '💊 Dosis / Pauta:'}
                  </p>
                  <p className="font-bold text-amber-900 dark:text-amber-300 text-sm">{confirmQuickTemplate.dosage}</p>
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmQuickTemplate(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={onConfirmQuickTemplate}
                className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                {isEn ? 'Confirm & Schedule' : 'Confirmar y Agendar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NUEVO RECORDATORIO MANUAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-md w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                {isEn ? 'New Health Reminder' : 'Nuevo Recordatorio de Salud'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={onCreateReminder} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                      {isEn ? 'Category *' : 'Categoría *'}
                    </label>
                    <select
                      value={form.type}
                      onChange={e => setForm({ ...form, type: e.target.value as Reminder['type'] })}
                      className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-bold"
                    >
                      <option value="vaccine">{isEn ? '💉 Vaccine' : '💉 Vacuna'}</option>
                      <option value="deworming">{isEn ? '🧴 Flea & Tick / Dewormer' : '🧴 Antipulgas / Desparasitante'}</option>
                      <option value="medication">{isEn ? '💊 Medication' : '💊 Medicamento'}</option>
                      <option value="checkup">{isEn ? '🩺 Vet Checkup' : '🩺 Control Veterinario'}</option>
                      <option value="bath">{isEn ? '🛁 Bath & Grooming' : '🛁 Baño & Grooming'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                      {isEn ? 'Scheduled Date *' : 'Fecha Programada *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={form.dueDate}
                      onChange={e => setForm({ ...form, dueDate: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Vaccine or treatment name *' : 'Nombre de la vacuna o tratamiento *'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={isEn ? 'e.g. DHPP Booster, Monthly Flea Spot-On...' : 'Ej. Vacuna Séxtuple, Pipeta Mensual...'}
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Dosage / Schedule' : 'Dosis / Pauta'}
                  </label>
                  <input
                    type="text"
                    placeholder={isEn ? 'e.g. 1 chewable tablet, 1 ml...' : 'Ej. 1 tableta masticable, 1 ml...'}
                    value={form.dosage}
                    onChange={e => setForm({ ...form, dosage: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Additional notes (optional)' : 'Notas adicionales (opcional)'}
                  </label>
                  <input
                    type="text"
                    placeholder={isEn ? 'Instructions or veterinary clinic' : 'Indicaciones o clínica veterinaria'}
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
                >
                  {isEn ? 'Save Reminder' : 'Guardar Recordatorio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REGISTRAR BAÑO */}
      {showBathModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-md w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 rounded-xl">
                  <Droplets className="w-5 h-5" />
                </span>
                <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                  {isEn ? `Log Bath for ${petName}` : `Registrar Baño de ${petName}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBathModal(false)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={onSaveBathLog} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                      {isEn ? 'Bath Date *' : 'Fecha del Baño *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={bathForm.date}
                      onChange={e => setBathForm({ ...bathForm, date: e.target.value })}
                      className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                      {isEn ? 'Bath Type *' : 'Tipo de Baño *'}
                    </label>
                    <select
                      value={bathForm.type}
                      onChange={e => setBathForm({ ...bathForm, type: e.target.value as BathLog['type'] })}
                      className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold"
                    >
                      <option value="routine">{isEn ? '🧼 Routine (Water + Shampoo)' : '🧼 Rutinario (Agua + Shampoo)'}</option>
                      <option value="medicated">{isEn ? '🧴 Medicated / Dermatological' : '🧴 Medicado / Dermatológico'}</option>
                      <option value="dry_wash">{isEn ? '🧽 Dry Bath / Foam' : '🧽 En Seco / Espuma'}</option>
                      <option value="grooming">{isEn ? '✂️ Grooming & Trim' : '✂️ Peluquería & Corte'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Shampoo / Product Used' : 'Shampoo / Producto Usado'}
                  </label>
                  <input
                    type="text"
                    placeholder={isEn ? 'e.g. Hypoallergenic Oatmeal, Chlorhexidine' : 'Ej. Hipoalergénico Avena, Clorhexidina'}
                    value={bathForm.shampooUsed}
                    onChange={e => setBathForm({ ...bathForm, shampooUsed: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Schedule Next Bath In *' : 'Programar Próximo Baño En *'}
                  </label>
                  <select
                    value={bathForm.nextBathDays}
                    onChange={e => setBathForm({ ...bathForm, nextBathDays: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold text-teal-800 dark:text-teal-300 bg-teal-50/50 dark:bg-teal-950/40"
                  >
                    <option value={7}>{isEn ? 'In 7 days (Recommended for Medicated Bath)' : 'En 7 días (Recomendado Baño Medicado)'}</option>
                    <option value={15}>{isEn ? 'In 15 days (Recommended for Long Coat)' : 'En 15 días (Recomendado Pelo Largo)'}</option>
                    <option value={21}>{isEn ? 'In 21 days (Standard Canine Frequency)' : 'En 21 días (Frecuencia Estándar Canina)'}</option>
                    <option value={30}>{isEn ? 'In 30 days (Short Coat Frequency)' : 'En 30 días (Frecuencia Pelo Corto)'}</option>
                    <option value={45}>{isEn ? 'In 45 days (Grooming & Cats)' : 'En 45 días (Peluquería & Felinos)'}</option>
                    <option value={60}>{isEn ? 'In 60 days (Cats / Dry Bath)' : 'En 60 días (Felinos / Baño Seco)'}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                    {isEn ? 'Notes (optional)' : 'Notas (opcional)'}
                  </label>
                  <input
                    type="text"
                    placeholder={isEn ? 'e.g. Calm with dryer, clean ears' : 'Ej. Secador tranquilo, oídos limpios'}
                    value={bathForm.notes}
                    onChange={e => setBathForm({ ...bathForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowBathModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
                >
                  {isEn ? 'Cancel' : 'Cancelar'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
                >
                  {isEn ? 'Save & Schedule Next' : 'Guardar y Programar Siguiente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR PLANTILLA RÁPIDA DE BAÑO */}
      {confirmQuickBath && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-md w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <div className="flex items-center gap-2">
                <span className="p-2 bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 rounded-xl">
                  <Droplets className="w-5 h-5" />
                </span>
                <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                  {isEn ? 'Log Bath & Schedule Next' : 'Registrar Baño & Programar Siguiente'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmQuickBath(null)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm flex-1">
              <div className="p-3 bg-teal-50 dark:bg-teal-950/40 rounded-2xl border border-teal-200 dark:border-teal-800 text-teal-950 dark:text-teal-200 font-bold flex items-center justify-between">
                <span>{isEn ? 'Service:' : 'Servicio:'}</span>
                <span className="text-teal-700 dark:text-teal-300 font-extrabold">{confirmQuickBath.name}</span>
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? '📅 Date completed *' : '📅 Fecha realizada *'}
                </label>
                <input
                  type="date"
                  required
                  value={confirmQuickBath.bathDate}
                  onChange={e => setConfirmQuickBath({ ...confirmQuickBath, bathDate: e.target.value })}
                  className="w-full px-3 py-2.5 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 dark:text-stone-300 mb-1">
                  {isEn ? '🧴 Shampoo / Product:' : '🧴 Shampoo / Producto:'}
                </label>
                <input
                  type="text"
                  value={confirmQuickBath.shampooUsed}
                  onChange={e => setConfirmQuickBath({ ...confirmQuickBath, shampooUsed: e.target.value })}
                  className="w-full px-3 py-2.5 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl focus:ring-2 focus:ring-teal-500 font-bold"
                />
              </div>

              <div className="p-3 bg-stone-50 dark:bg-stone-900/40 rounded-2xl border border-stone-200 dark:border-stone-800 space-y-1">
                <span className="text-stone-500 dark:text-stone-400 block text-[11px]">
                  {isEn ? '⏰ Next Automatic Reminder:' : '⏰ Próximo Recordatorio Automático:'}
                </span>
                <p className="font-bold text-teal-800 dark:text-teal-300">
                  {isEn
                    ? `In ${confirmQuickBath.daysToNext} days (${formatDisplayDate(addDaysToDate(confirmQuickBath.bathDate, confirmQuickBath.daysToNext))})`
                    : `En ${confirmQuickBath.daysToNext} días (${formatDisplayDate(addDaysToDate(confirmQuickBath.bathDate, confirmQuickBath.daysToNext))})`}
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmQuickBath(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={onConfirmQuickBath}
                className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-bold text-xs cursor-pointer shadow-xs transition-colors"
              >
                {isEn ? 'Save & Schedule' : 'Guardar y Programar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: COMPLETAR RECORDATORIO Y RE-PROGRAMAR CICLO */}
      {completingReminderState && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto animate-in fade-in">
          <div className="bg-white dark:bg-[#1a231d] rounded-3xl max-w-lg w-full shadow-2xl border border-stone-100 dark:border-stone-800 flex flex-col max-h-[90dvh] my-auto overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-100 dark:border-stone-800 flex items-center justify-between shrink-0 bg-white dark:bg-[#1a231d]">
              <div className="flex items-center gap-2.5">
                <div className={`p-2.5 rounded-2xl ${
                  completingReminderState.reminder.dueDate < todayStr
                    ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                    : completingReminderState.reminder.dueDate > todayStr
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                    : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                }`}>
                  {completingReminderState.reminder.dueDate < todayStr ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : completingReminderState.reminder.dueDate > todayStr ? (
                    <Clock className="w-5 h-5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-base text-stone-900 dark:text-stone-100">
                    {isEn ? 'Confirm Treatment Completion' : 'Confirmar Realización de Tratamiento'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {petName} • {completingReminderState.reminder.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCompletingReminderState(null)}
                className="p-1.5 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 cursor-pointer transition-colors"
                aria-label={isEn ? 'Close' : 'Cerrar'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs sm:text-sm flex-1">
              <div className="space-y-2">
                <label className="block font-extrabold text-stone-800 dark:text-stone-200">
                  {isEn ? '📅 On what date was it completed? *' : '📅 ¿En qué fecha se aplicó? *'}
                </label>

                <input
                  type="date"
                  required
                  value={completingReminderState.completionDate}
                  onChange={e => setCompletingReminderState({
                    ...completingReminderState,
                    completionDate: e.target.value
                  })}
                  className="w-full px-3.5 py-2.5 border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 rounded-xl font-bold text-sm focus:ring-2 focus:ring-emerald-500"
                />

                <div className="flex gap-2 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={() => setCompletingReminderState({
                      ...completingReminderState,
                      completionDate: todayStr
                    })}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      completingReminderState.completionDate === todayStr
                        ? 'bg-[#143826] text-white border-[#143826] shadow-2xs'
                        : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                    }`}
                  >
                    {isEn ? `Completed TODAY (${formatDisplayDate(todayStr)})` : `Realizado HOY (${formatDisplayDate(todayStr)})`}
                  </button>

                  {completingReminderState.reminder.dueDate !== todayStr && (
                    <button
                      type="button"
                      onClick={() => setCompletingReminderState({
                        ...completingReminderState,
                        completionDate: completingReminderState.reminder.dueDate
                      })}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        completingReminderState.completionDate === completingReminderState.reminder.dueDate
                          ? 'bg-[#143826] text-white border-[#143826] shadow-2xs'
                          : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {isEn
                        ? `On scheduled date (${formatDisplayDate(completingReminderState.reminder.dueDate)})`
                        : `En fecha programada (${formatDisplayDate(completingReminderState.reminder.dueDate)})`}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200/80 dark:border-emerald-900/40 space-y-3">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-emerald-950 dark:text-emerald-200">
                  <input
                    type="checkbox"
                    checked={completingReminderState.autoReschedule}
                    onChange={e => setCompletingReminderState({
                      ...completingReminderState,
                      autoReschedule: e.target.checked
                    })}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
                  />
                  <span>
                    {isEn ? '🔁 Automatically schedule next booster' : '🔁 Programar automáticamente el próximo refuerzo'}
                  </span>
                </label>

                {completingReminderState.autoReschedule && (
                  <div className="space-y-2.5 pl-6 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-stone-700 dark:text-stone-300 font-medium">
                        {isEn ? 'Repeat cycle every:' : 'Repetir ciclo cada:'}
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="730"
                        value={completingReminderState.recurringDays}
                        onChange={e => setCompletingReminderState({
                          ...completingReminderState,
                          recurringDays: Math.max(1, parseInt(e.target.value) || 1)
                        })}
                        className="w-20 px-2.5 py-1.5 bg-white dark:bg-stone-900 border border-emerald-300 dark:border-emerald-700 rounded-lg text-center font-extrabold text-stone-900 dark:text-stone-100"
                      />
                      <span className="text-stone-700 dark:text-stone-300 font-medium">
                        {isEn ? 'days' : 'días'}
                      </span>
                    </div>

                    <div className="p-2.5 bg-white dark:bg-stone-900 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-300 font-bold">
                      {isEn ? '🗓️ Next calculated date: ' : '🗓️ Próxima fecha calculada: '}
                      <span className="text-emerald-700 dark:text-emerald-400 font-black">
                        {formatDisplayDate(addDaysToDate(completingReminderState.completionDate, completingReminderState.recurringDays))}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {completingReminderState.reminder.type === 'bath' && (
                <div className="p-4 bg-teal-50/70 dark:bg-teal-950/30 rounded-2xl border border-teal-200/80 dark:border-teal-900/40 space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-teal-950 dark:text-teal-200">
                    <input
                      type="checkbox"
                      checked={completingReminderState.logBathHistory}
                      onChange={e => setCompletingReminderState({
                        ...completingReminderState,
                        logBathHistory: e.target.checked
                      })}
                      className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 accent-teal-600 cursor-pointer"
                    />
                    <span>
                      {isEn ? '🛁 Also save to Completed Bath History' : '🛁 Guardar también en Historial de Baños Realizados'}
                    </span>
                  </label>

                  {completingReminderState.logBathHistory && (
                    <div className="pl-6 pt-1 space-y-1">
                      <label className="block text-[11px] font-bold text-teal-900 dark:text-teal-300">
                        {isEn ? 'Shampoo / Product Used:' : 'Shampoo / Producto Usado:'}
                      </label>
                      <input
                        type="text"
                        placeholder={isEn ? 'e.g. Hypoallergenic shampoo...' : 'Ej. Shampoo hipoalergénico...'}
                        value={completingReminderState.shampooUsed}
                        onChange={e => setCompletingReminderState({
                          ...completingReminderState,
                          shampooUsed: e.target.value
                        })}
                        className="w-full px-3 py-1.5 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-teal-300 dark:border-teal-700 rounded-xl font-medium"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 sm:p-5 border-t border-stone-100 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-900/90 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setCompletingReminderState(null)}
                className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 font-bold text-xs cursor-pointer text-stone-700 dark:text-stone-300"
              >
                {isEn ? 'Cancel' : 'Cancelar'}
              </button>
              <button
                type="button"
                onClick={onConfirmCompleteReminder}
                className="px-5 py-2.5 rounded-xl bg-[#143826] hover:bg-[#1a4a32] text-white font-extrabold text-xs cursor-pointer shadow-xs transition-all"
              >
                {isEn ? 'Confirm & Complete' : 'Confirmar y Completar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

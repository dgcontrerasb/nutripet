import React from 'react';
import {
  Droplets,
  CheckCircle2,
  Circle,
  Calendar,
  MessageCircle,
  Trash2
} from 'lucide-react';
import { BathLog, PetProfile, Reminder } from '../../types';
import { getUrgency } from './reminderUtils';

interface BathTabSectionProps {
  pet: PetProfile;
  isDemo: boolean;
  isEn: boolean;
  todayStr: string;
  lastBath: BathLog | null;
  daysSinceLastBath: number | null;
  nextBathReminder: Reminder | undefined;
  filteredBathReminders: Reminder[];
  sortedBathLogs: BathLog[];
  confirmDeleteId: string | null;
  setConfirmDeleteId: (id: string | null) => void;
  formatDisplayDate: (dateStr: string) => string;
  onOpenBathModal: () => void;
  onAddQuickBathTemplate: (
    name: string,
    bathType: BathLog['type'],
    daysToNext: number,
    shampooUsed: string
  ) => void;
  onAttemptToggle: (rem: Reminder) => void;
  onShareWhatsApp: (rem: Reminder) => void;
  onDeleteReminder: (id: string) => void;
  onDeleteBathLog: (id: string) => void;
}

export const BathTabSection: React.FC<BathTabSectionProps> = ({
  pet,
  isDemo,
  isEn,
  todayStr,
  lastBath,
  daysSinceLastBath,
  nextBathReminder,
  filteredBathReminders,
  sortedBathLogs,
  confirmDeleteId,
  setConfirmDeleteId,
  formatDisplayDate,
  onOpenBathModal,
  onAddQuickBathTemplate,
  onAttemptToggle,
  onShareWhatsApp,
  onDeleteReminder,
  onDeleteBathLog
}) => {
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-[#143826] via-[#1a4a32] to-[#123020] rounded-3xl p-5 sm:p-6 text-white shadow-xs border border-[#2a5940] relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="p-2.5 bg-emerald-950/60 border border-emerald-500/30 rounded-2xl">
                <Droplets className="w-5 h-5 text-emerald-300" />
              </span>
              <div>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300/90 block">
                  {isEn ? 'DERMATOLOGY & COAT' : 'DERMATOLOGÍA & MANTO'}
                </span>
                <h4 className="font-heading font-extrabold text-base sm:text-lg text-white">
                  {isEn ? `${pet.name}'s Bath & Hygiene Control` : `Control de Baño e Higiene de ${pet.name}`}
                </h4>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <div className="bg-emerald-950/50 rounded-xl px-3 py-1.5 border border-emerald-500/20 text-xs">
                <span className="text-emerald-200/80 block text-[10px] font-mono uppercase font-bold">
                  {isEn ? 'Last Bath' : 'Último Baño'}
                </span>
                <strong className="text-white font-extrabold text-xs">
                  {lastBath
                    ? `${formatDisplayDate(lastBath.date)} (${
                        daysSinceLastBath === 0
                          ? (isEn ? 'Today' : 'Hoy')
                          : (isEn ? `${daysSinceLastBath}d ago` : `hace ${daysSinceLastBath}d`)
                      })`
                    : (isEn ? 'No records' : 'Sin registros')}
                </strong>
              </div>

              <div className="bg-emerald-950/50 rounded-xl px-3 py-1.5 border border-emerald-500/20 text-xs">
                <span className="text-emerald-200/80 block text-[10px] font-mono uppercase font-bold">
                  {isEn ? 'Next Bath' : 'Próximo Baño'}
                </span>
                <strong className="text-amber-300 font-extrabold text-xs">
                  {nextBathReminder ? formatDisplayDate(nextBathReminder.dueDate) : (isEn ? 'Not scheduled' : 'Por programar')}
                </strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => isDemo ? window.dispatchEvent(new Event('nutripet_open_add_pet')) : onOpenBathModal()}
            className="px-4 py-2.5 bg-white text-[#143826] hover:bg-emerald-50 font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2 shrink-0"
          >
            <Droplets className="w-4 h-4 text-emerald-700" />
            <span>
              {isDemo
                ? (isEn ? '+ Add my pet' : '+ Registrar mi mascota')
                : (isEn ? 'Log Bath Done Today' : 'Registrar Baño Realizado Hoy')}
            </span>
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/90 dark:border-stone-800 shadow-2xs space-y-3">
        <div>
          <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 uppercase block">
            {isEn ? 'QUICK GROOMING SCHEDULE' : 'AGENDA RÁPIDA DE PELUQUERÍA'}
          </span>
          <h5 className="text-xs font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
            {isEn ? 'Quick Hygiene & Grooming Templates' : 'Plantillas Rápidas de Higiene & Grooming'}
          </h5>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onAddQuickBathTemplate(
                isEn ? 'Routine Water & Shampoo Bath' : 'Baño Rutinario con Agua y Shampoo',
                'routine',
                21,
                isEn ? 'Neutral pet shampoo' : 'Shampoo neutro canino'
              )
            }
            className="px-3 py-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-800 dark:text-stone-200 transition-all cursor-pointer"
          >
            {isEn ? '🧼 + Routine Bath (21d)' : '🧼 + Baño Rutinario (21d)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onAddQuickBathTemplate(
                isEn ? 'Medicated / Dermatological Bath' : 'Baño Medicado / Dermatológico',
                'medicated',
                7,
                isEn ? 'Chlorhexidine or hypoallergenic shampoo' : 'Shampoo clorhexidina o hipoalergénico'
              )
            }
            className="px-3 py-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-800 dark:text-stone-200 transition-all cursor-pointer"
          >
            {isEn ? '🧴 + Medicated Bath (7d)' : '🧴 + Baño Medicado (7d)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onAddQuickBathTemplate(
                isEn ? 'Full Grooming & Haircut' : 'Peluquería y Corte de Pelo',
                'grooming',
                45,
                isEn ? 'Full grooming service' : 'Servicio completo de peluquería'
              )
            }
            className="px-3 py-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-800 dark:text-stone-200 transition-all cursor-pointer"
          >
            {isEn ? '✂️ + Grooming & Trim (45d)' : '✂️ + Peluquería & Corte (45d)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onAddQuickBathTemplate(
                isEn ? 'Nail Trim & Ear Cleaning' : 'Corte de Uñas e Higiene de Oídos',
                'routine',
                15,
                isEn ? 'Nail clippers + ear cleansing solution' : 'Cortaúñas + solución auricular'
              )
            }
            className="px-3 py-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-800 dark:text-stone-200 transition-all cursor-pointer"
          >
            {isEn ? '💅 + Nails & Ears (15d)' : '💅 + Uñas & Oídos (15d)'}
          </button>
          <button
            type="button"
            onClick={() =>
              onAddQuickBathTemplate(
                isEn ? 'Deep Coat Brushing' : 'Cepillado Profundo de Pelaje',
                'dry_wash',
                3,
                isEn ? 'Deshedding comb or slicker brush' : 'Peine o cepillo deslanador'
              )
            }
            className="px-3 py-1.5 bg-stone-50 dark:bg-stone-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-stone-200 dark:border-stone-700 rounded-xl text-xs font-bold text-stone-800 dark:text-stone-200 transition-all cursor-pointer"
          >
            {isEn ? '🪮 + Brushing (3d)' : '🪮 + Cepillado (3d)'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Recordatorios Programados de Baño */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/90 dark:border-stone-800 p-4 sm:p-5 space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 uppercase block">
                {isEn ? 'UPCOMING SCHEDULE' : 'AGENDA PRÓXIMA'}
              </span>
              <h5 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                {isEn ? 'Scheduled Bath Reminders' : 'Recordatorios de Baño Programados'}
              </h5>
            </div>
            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
              {filteredBathReminders.length}
            </span>
          </div>

          {filteredBathReminders.length === 0 ? (
            <p className="text-xs text-stone-500 dark:text-stone-400 text-center py-6">
              {isEn
                ? 'No upcoming bath reminders scheduled.'
                : 'No hay próximos recordatorios de baño programados.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredBathReminders.map(rem => {
                const urgency = getUrgency(rem.dueDate, rem.completed, todayStr, isEn);
                const isConfirming = confirmDeleteId === rem.id;

                return (
                  <div
                    key={rem.id}
                    className="bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 rounded-2xl p-4 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => onAttemptToggle(rem)}
                          className="mt-0.5 text-stone-400 hover:text-emerald-600 cursor-pointer"
                        >
                          {rem.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5" />
                          )}
                        </button>
                        <div>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border bg-blue-50 text-blue-800 border-blue-200/90">
                            {isEn ? '🛁 Bath' : '🛁 Baño'}
                          </span>
                          <h4 className={`font-heading font-black text-stone-900 dark:text-stone-100 text-sm mt-1 ${rem.completed ? 'line-through text-stone-400' : ''}`}>
                            {rem.name}
                          </h4>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${urgency.color}`}>
                        {urgency.label}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800 pl-7">
                      <span className="text-xs font-mono text-stone-500 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" /> {formatDisplayDate(rem.dueDate)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onShareWhatsApp(rem)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-3xs cursor-pointer active:scale-95"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>WhatsApp</span>
                        </button>

                        {isConfirming ? (
                          <div className="flex items-center gap-1 bg-red-50 px-2 py-1 rounded-xl border border-red-200">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteReminder(rem.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-0.5 bg-red-600 text-white rounded-md text-[10px] font-bold cursor-pointer"
                            >
                              {isEn ? 'Yes' : 'Sí'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-0.5 bg-stone-200 text-stone-700 rounded-md text-[10px] font-bold cursor-pointer"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rem.id)}
                            className="text-stone-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            title={isEn ? 'Delete reminder' : 'Eliminar recordatorio'}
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
        </div>

        {/* Historial de Baños Realizados */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/90 dark:border-stone-800 p-4 sm:p-5 space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
            <div>
              <span className="text-[10px] font-mono font-bold tracking-wider text-stone-400 uppercase block">
                {isEn ? 'DERMATOLOGY LOG' : 'BITÁCORA DERMATOLÓGICA'}
              </span>
              <h5 className="font-heading font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                {isEn ? `${pet.name}'s Bath History` : `Historial de Baños de ${pet.name}`}
              </h5>
            </div>
            <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-800">
              {sortedBathLogs.length} {isEn ? 'logged' : 'realizados'}
            </span>
          </div>

          {sortedBathLogs.length === 0 ? (
            <div className="text-center py-6 space-y-1.5">
              <Droplets className="w-8 h-8 text-teal-400 mx-auto opacity-60" />
              <p className="text-xs font-bold text-stone-700 dark:text-stone-300">
                {isEn ? 'No baths logged yet' : 'Sin baños registrados aún'}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {sortedBathLogs.map(log => {
                const typeName =
                  log.type === 'routine'
                    ? (isEn ? 'Routine Bath' : 'Baño Rutinario')
                    : log.type === 'medicated'
                    ? (isEn ? 'Medicated Bath' : 'Baño Medicado')
                    : log.type === 'dry_wash'
                    ? (isEn ? 'Dry Bath' : 'Baño en Seco')
                    : (isEn ? 'Full Grooming' : 'Peluquería Completa');

                return (
                  <div key={log.id} className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200/80 uppercase">
                          {typeName}
                        </span>
                        <span className="text-xs font-mono font-bold text-stone-900 dark:text-stone-100">{formatDisplayDate(log.date)}</span>
                      </div>
                      {log.shampooUsed && (
                        <p className="text-xs text-stone-600 dark:text-stone-300">
                          🧴 {log.shampooUsed}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteBathLog(log.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
                      title={isEn ? 'Delete from history' : 'Eliminar del historial'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
